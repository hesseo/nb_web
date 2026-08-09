"use server";

import { Client } from "basic-ftp";
import { imageSize } from "image-size";
import { Readable } from "node:stream";
import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";

// 가비아 실제 폴더명은 탭 이름과 글자가 다른 경우가 있어(예: "상페페이지"),
// scripts/seed-all-from-gabia.mjs의 FOLDER_TO_TAB을 그대로 뒤집어서 씀 — 새로 올리는 파일도
// 기존 파일과 같은 실제 경로에 들어가야 나중에 FTP 재스캔해도 일관성이 유지됨
const TAB_TO_FOLDER: Record<string, string> = {
  DA: "DA",
  상세페이지: "상페페이지",
  "SNS 콘텐츠": "SNS 콘텐츠",
  인쇄물: "인쇄물",
  "AI 활용": "AI활용",
};

function buildPublicUrl(remotePath: string) {
  const base = process.env.GABIA_IMAGE_BASE_URL!.replace(/\/$/, "");
  const encoded = remotePath
    .split("/")
    .map((seg) => (seg ? encodeURIComponent(seg) : ""))
    .join("/");
  return `${base}${encoded}`;
}

export type UploadResult =
  | { success: true; count: number }
  | { success: false; error: string };

export async function uploadImages(formData: FormData): Promise<UploadResult> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { success: false, error: "인증이 필요합니다." };
  }

  const tab = String(formData.get("tab") ?? "");
  const subcategory = String(formData.get("subcategory") ?? "").trim().normalize("NFC");
  const subType = String(formData.get("subType") ?? "").trim().normalize("NFC");
  const groupName = String(formData.get("groupName") ?? "").trim().normalize("NFC");

  const folder = TAB_TO_FOLDER[tab];
  if (!folder) {
    return { success: false, error: "알 수 없는 탭입니다." };
  }
  if (!subcategory || !subType) {
    return { success: false, error: "1차/2차 분류를 입력해주세요." };
  }

  const files = formData
    .getAll("files")
    .filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length === 0) {
    return { success: false, error: "업로드할 파일을 선택해주세요." };
  }

  const remoteDirSegments = [
    "design_portfolio",
    folder,
    subcategory,
    subType,
    ...(groupName ? [groupName] : []),
  ];
  const remoteDir = "/" + remoteDirSegments.join("/");

  const client = new Client();
  let uploadedCount = 0;

  try {
    await client.access({
      host: process.env.GABIA_FTP_HOST,
      port: Number(process.env.GABIA_FTP_PORT) || 21,
      user: process.env.GABIA_FTP_USER,
      password: process.env.GABIA_FTP_PASSWORD,
    });
    await client.ensureDir(remoteDir);

    for (const file of files) {
      const fileName = file.name.normalize("NFC");
      const buffer = Buffer.from(await file.arrayBuffer());

      let width: number | undefined;
      let height: number | undefined;
      try {
        const dim = imageSize(buffer);
        width = dim.width;
        height = dim.height;
      } catch {
        return {
          success: false,
          error: `"${fileName}"의 이미지 크기를 읽을 수 없어요. 올바른 이미지 파일인지 확인해주세요.`,
        };
      }

      await client.uploadFrom(Readable.from(buffer), fileName);

      const title = fileName.replace(/\.[a-zA-Z0-9]+$/, "");
      const url = buildPublicUrl(`${remoteDir}/${fileName}`);

      const { error } = await supabase.from("images").insert({
        title,
        category: tab,
        subcategory,
        sub_type: subType,
        group_name: groupName || null,
        image_url: url,
        width,
        height,
      });
      if (error) {
        return { success: false, error: `DB 저장 실패: ${error.message}` };
      }
      uploadedCount++;
    }
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "업로드 중 오류가 발생했어요.",
    };
  } finally {
    client.close();
  }

  revalidatePath("/admin");
  return { success: true, count: uploadedCount };
}
