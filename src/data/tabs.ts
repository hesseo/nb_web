import type { Tab } from "@/types/gallery";

// tab.name은 Supabase images 테이블의 category 컬럼 값과 정확히 일치해야 함
export const tabs: Tab[] = [
  { slug: "media-banner", name: "DA", nameEn: "Display Ad" },
  { slug: "popup-banner", name: "상세페이지", nameEn: "Detail Page" },
  { slug: "smart-store", name: "SNS 콘텐츠", nameEn: "SNS Content" },
  { slug: "content", name: "AI 활용", nameEn: "AI Content" },
  { slug: "print", name: "인쇄물", nameEn: "Print" },
  { slug: "video", name: "영상", nameEn: "Video" },
];
