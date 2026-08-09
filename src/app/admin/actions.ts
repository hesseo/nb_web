"use server";

import { Client } from "basic-ftp";
import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { remotePathFromGabiaUrl } from "@/lib/gabiaFtp";

export async function deleteImage(id: string, imageUrl: string) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("인증이 필요합니다.");
  }

  const client = new Client();
  try {
    await client.access({
      host: process.env.GABIA_FTP_HOST,
      port: Number(process.env.GABIA_FTP_PORT) || 21,
      user: process.env.GABIA_FTP_USER,
      password: process.env.GABIA_FTP_PASSWORD,
    });
    await client.remove(remotePathFromGabiaUrl(imageUrl));
  } catch {
    // 가비아에 파일이 이미 없거나 접속이 실패해도 DB 삭제는 계속 진행
  } finally {
    client.close();
  }

  const { error } = await supabase.from("images").delete().eq("id", id);
  if (error) throw error;

  revalidatePath("/admin");
}
