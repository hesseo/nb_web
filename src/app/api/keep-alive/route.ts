import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

// Vercel Cron이 주기적으로 이 경로를 호출해서 Supabase에 요청을 보냄 —
// 무료 프로젝트가 "7일간 요청 없음"으로 잠자기 상태가 되는 걸 막기 위함
export async function GET() {
  const { error } = await supabase.from("images").select("id").limit(1);
  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true, checkedAt: new Date().toISOString() });
}
