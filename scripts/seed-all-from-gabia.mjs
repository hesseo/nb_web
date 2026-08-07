import "dotenv/config";
import { config as loadEnvLocal } from "dotenv";
loadEnvLocal({ path: ".env.local" });

import { Client } from "basic-ftp";
import { imageSize } from "image-size";
import { writeFile } from "node:fs/promises";

const ROOT = "/design_portfolio"; // ASCII 안전 경로 — 여기서부터 서버가 알려주는 이름으로만 재귀 탐색
const LIMIT = process.env.SEED_LIMIT ? Number(process.env.SEED_LIMIT) : null;
const IMAGE_EXTENSIONS = new Set(["jpg", "jpeg", "png", "gif", "webp"]);
const OUTPUT_SQL = "scripts/output/all-seed.sql";

// 가비아 폴더명(NFC 기준) -> Supabase category 값(탭 이름, tabs.ts와 일치해야 함)
const FOLDER_TO_TAB = {
  DA: "DA",
  상페페이지: "상세페이지",
  "SNS 콘텐츠": "SNS 콘텐츠",
  인쇄물: "인쇄물",
  AI활용: "AI 활용",
};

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

function parseEntry(relSegmentsAfterTab) {
  // relSegmentsAfterTab: 탭 폴더 다음부터의 경로 조각들
  const subcategory = relSegmentsAfterTab[0];
  const rest = relSegmentsAfterTab.slice(1);
  const filename = rest[rest.length - 1];
  let subType;
  let groupName = null;

  if (rest.length === 1) {
    subType = "기타";
  } else if (rest.length === 2) {
    subType = rest[0];
  } else {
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
    files = await listAllFiles(client, ROOT);
  } finally {
    client.close();
  }

  if (LIMIT) files = files.slice(0, LIMIT);

  const skipped = [];
  const rows = [];
  const perTabCategory = {};

  let done = 0;
  for (const file of files) {
    done++;
    const relFromRoot = file.path
      .slice(ROOT.length)
      .replace(/^\/+/, "")
      .normalize("NFC");
    const segments = relFromRoot.split("/");
    const name = segments[segments.length - 1];
    const ext = extOf(name);

    if (name.startsWith(".")) {
      skipped.push({ path: file.path, reason: "dotfile" });
      continue;
    }
    if (!IMAGE_EXTENSIONS.has(ext)) {
      skipped.push({ path: file.path, reason: `unsupported ext .${ext}` });
      continue;
    }

    const tabFolder = segments[0];
    const tabCategory = FOLDER_TO_TAB[tabFolder];
    if (!tabCategory) {
      skipped.push({ path: file.path, reason: `unknown tab folder "${tabFolder}"` });
      continue;
    }

    const restAfterTab = segments.slice(1);
    if (restAfterTab.length < 2) {
      skipped.push({ path: file.path, reason: "no subcategory folder" });
      continue;
    }

    const { subcategory, subType, title, groupName } = parseEntry(restAfterTab);
    const url = buildPublicUrl(file.path);

    process.stdout.write(
      `[${done}/${files.length}] ${tabCategory} / ${subcategory} / ${subType}${
        groupName ? ` / [${groupName}]` : ""
      } — ${name}\n`
    );

    try {
      const { width, height } = await fetchDimensions(url);
      rows.push({
        title,
        tabCategory,
        subcategory,
        subType,
        groupName,
        url,
        width,
        height,
      });
      const key = `${tabCategory} > ${subcategory}`;
      perTabCategory[key] = (perTabCategory[key] ?? 0) + 1;
    } catch (err) {
      skipped.push({ path: file.path, reason: err.message });
    }
  }

  const sqlLines = rows.map((r) => {
    const groupValue = r.groupName ? `'${sqlEscape(r.groupName)}'` : "null";
    return `('${sqlEscape(r.title)}', '${sqlEscape(r.tabCategory)}', '${sqlEscape(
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
  console.log("\n탭/1차카테고리별 개수:", perTabCategory);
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
