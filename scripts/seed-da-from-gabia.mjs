import "dotenv/config";
import { config as loadEnvLocal } from "dotenv";
loadEnvLocal({ path: ".env.local" });

import { Client } from "basic-ftp";
import { imageSize } from "image-size";
import { writeFile } from "node:fs/promises";

const DA_ROOT = "/design_portfolio/DA";
const WALK_ROOT = DA_ROOT; // 한글 경로는 argv로 직접 넘기면 유니코드 정규화 문제로 깨지므로 항상 DA_ROOT부터 서버가 알려주는 이름으로만 재귀 탐색
const LIMIT = process.env.SEED_LIMIT ? Number(process.env.SEED_LIMIT) : null;
const TAB_CATEGORY = "DA";
const IMAGE_EXTENSIONS = new Set(["jpg", "jpeg", "png", "gif", "webp"]);
const OUTPUT_SQL = "scripts/output/da-seed.sql";

function extOf(name) {
  const m = name.match(/\.([a-zA-Z0-9]+)$/);
  return m ? m[1].toLowerCase() : "";
}

async function listAllFiles(client, dir) {
  const results = [];
  const items = await client.list(dir);
  for (const item of items) {
    const fullPath = `${dir}/${item.name}`.replace(/\/+/g, "/");
    if (item.isDirectory) {
      results.push(...(await listAllFiles(client, fullPath)));
    } else {
      results.push({ path: fullPath, size: item.size });
    }
  }
  return results;
}

function buildPublicUrl(remotePath) {
  const base = process.env.GABIA_IMAGE_BASE_URL.replace(/\/$/, "");
  const encoded = remotePath
    .split("/")
    .map((seg) => (seg ? encodeURIComponent(seg) : ""))
    .join("/");
  return `${base}${encoded}`;
}

async function fetchDimensions(url) {
  const rangeSizes = [131072, 1048576, null]; // 128KB, 1MB, then full file
  for (const rangeEnd of rangeSizes) {
    const headers = rangeEnd ? { Range: `bytes=0-${rangeEnd - 1}` } : {};
    const res = await fetch(url, { headers });
    if (!res.ok && res.status !== 206) {
      throw new Error(`HTTP ${res.status} for ${url}`);
    }
    const buf = new Uint8Array(await res.arrayBuffer());
    try {
      const dim = imageSize(buf);
      return { width: dim.width, height: dim.height };
    } catch {
      // need more bytes, try next range
    }
  }
  throw new Error(`Could not determine dimensions for ${url}`);
}

function parseEntry(relSegments) {
  // relSegments: path segments after /design_portfolio/DA/
  const subcategory = relSegments[0];
  const rest = relSegments.slice(1);
  const filename = rest[rest.length - 1];
  let subType;
  let groupName = null;

  if (rest.length === 1) {
    // file directly under subcategory folder (2차 폴더 없음)
    subType = "기타";
  } else if (rest.length === 2) {
    subType = rest[0];
  } else {
    // 2차 폴더 안에 또 폴더가 있는 경우 — 그 폴더명을 그룹으로 묶어서 상세모달에서 슬라이드로 보여줌
    subType = rest[0];
    groupName = rest.slice(1, -1).join(" ");
  }

  const title = filename.replace(/\.[a-zA-Z0-9]+$/, "");

  return { subcategory, subType, title, groupName };
}

function sqlEscape(str) {
  return str.replace(/'/g, "''");
}

async function main() {
  const client = new Client();
  let files;
  try {
    await client.access({
      host: process.env.GABIA_FTP_HOST,
      port: Number(process.env.GABIA_FTP_PORT) || 21,
      user: process.env.GABIA_FTP_USER,
      password: process.env.GABIA_FTP_PASSWORD,
    });
    files = await listAllFiles(client, WALK_ROOT);
  } finally {
    client.close();
  }

  if (LIMIT) files = files.slice(0, LIMIT);

  const skipped = [];
  const rows = [];
  const perSubcategory = {};

  let done = 0;
  for (const file of files) {
    done++;
    const name = file.path.split("/").pop();
    const ext = extOf(name);

    if (name.startsWith(".")) {
      skipped.push({ path: file.path, reason: "dotfile" });
      continue;
    }
    if (!IMAGE_EXTENSIONS.has(ext)) {
      skipped.push({ path: file.path, reason: `unsupported ext .${ext}` });
      continue;
    }

    const relPath = file.path.slice(DA_ROOT.length).replace(/^\/+/, "");
    const segments = relPath.split("/");
    const { subcategory, subType, title, groupName } = parseEntry(segments);
    const url = buildPublicUrl(file.path);

    process.stdout.write(
      `[${done}/${files.length}] ${subcategory} / ${subType}${
        groupName ? ` / [${groupName}]` : ""
      } — ${name}\n`
    );

    try {
      const { width, height } = await fetchDimensions(url);
      rows.push({ title, subcategory, subType, groupName, url, width, height });
      perSubcategory[subcategory] = (perSubcategory[subcategory] ?? 0) + 1;
    } catch (err) {
      skipped.push({ path: file.path, reason: err.message });
    }
  }

  const sqlLines = rows.map((r) => {
    const groupValue = r.groupName ? `'${sqlEscape(r.groupName)}'` : "null";
    return `('${sqlEscape(r.title)}', '${TAB_CATEGORY}', '${sqlEscape(
      r.subcategory
    )}', '${sqlEscape(r.subType)}', ${groupValue}, '${sqlEscape(
      r.url
    )}', ${r.width}, ${r.height})`;
  });
  const sql =
    "insert into images (title, category, subcategory, sub_type, group_name, image_url, width, height) values\n" +
    sqlLines.join(",\n") +
    ";\n";

  await writeFile(OUTPUT_SQL, sql, "utf-8");

  console.log("\n=== 요약 ===");
  console.log("총 파일:", files.length);
  console.log("정상 처리:", rows.length);
  console.log("건너뜀:", skipped.length);
  console.log("\n1차 카테고리별 개수:", perSubcategory);
  if (skipped.length) {
    console.log("\n건너뛴 항목:");
    for (const s of skipped) console.log(" -", s.path, "//", s.reason);
  }
  console.log(`\nSQL 파일 저장됨: ${OUTPUT_SQL}`);
}

main().catch((err) => {
  console.error("FATAL:", err);
  process.exit(1);
});
