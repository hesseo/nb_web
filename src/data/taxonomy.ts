import type { Category } from "@/types/gallery";

// 탭(category)별 1차 카테고리(대분류) — 고정 메뉴, 이미지 유무와 상관없이 항상 표시됨.
// 2차 카테고리(회사/항목명)는 실제 Supabase 이미지 데이터에서 동적으로 뽑아냄 (page.tsx 참고).
const PARENT_CATEGORIES: Record<string, string[]> = {
  DA: [
    "식음료",
    "건기식",
    "패션·뷰티",
    "생활·가전",
    "교육",
    "여행·부동산",
    "반려동물",
    "기타 (법률, 서비스, 기타 용품)",
  ],
  상세페이지: ["상페/랜딩페이지", "블로그스킨"],
  "SNS 콘텐츠": ["식음료", "뷰티", "교육/서비스", "카드뉴스"],
  "AI 활용": ["제품 누끼컷", "광고 소재 활용"],
  인쇄물: ["pop, 리플렛", "x배너", "패키지 및 기타"],
};

export function categoryIdFor(subcategory: string, subType: string): string {
  // 가비아 FTP에서 온 한글 폴더명은 NFD로 정규화되어 있어 코드에 적은 NFC 문자열과
  // 겉보기엔 같아도 매칭이 안 될 수 있음 — 항상 NFC로 통일해서 비교
  return `${subcategory.normalize("NFC")}|||${subType.normalize("NFC")}`;
}

export function parseCategoryId(id: string): {
  subcategory: string;
  subType: string;
} {
  const [subcategory, subType] = id.split("|||");
  return { subcategory, subType };
}

export function getParentCategoriesForTab(tabName: string): Category[] {
  const parents = PARENT_CATEGORIES[tabName] ?? [];
  return parents.map((name) => ({
    id: name,
    name,
    parentId: null,
    tabSlug: tabName,
  }));
}
