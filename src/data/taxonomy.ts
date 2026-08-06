import type { Category } from "@/types/gallery";

// 탭(category)별 1차/2차 드롭다운 구조 — 고정 메뉴. 이미지 유무와 상관없이 항상 표시됨.
const TAXONOMY: Record<string, { parent: string; children: string[] }[]> = {
  DA: [
    {
      parent: "식음료",
      children: [
        "육식토끼",
        "삼진어묵",
        "웰빙식단",
        "고추명가",
        "반찬해결사",
        "오늘고",
        "정식품",
        "해통령",
        "할리스",
      ],
    },
    { parent: "건기식", children: ["마이프로틴", "락티브"] },
    {
      parent: "패션/뷰티",
      children: [
        "스파이더",
        "커버낫",
        "아토앤오투",
        "BNV",
        "GS리테일",
        "밀리암",
        "아이디성형외과",
        "제이엠솔루션",
        "트로이아르케",
        "포엘리에",
        "도엘",
        "픽셀퓨어",
      ],
    },
    {
      parent: "생활/가전",
      children: [
        "루쏜",
        "유닉스",
        "유니데일리",
        "프랑스비누",
        "헬로",
        "소녀폰",
        "에이글",
        "잭커리",
        "번실드",
      ],
    },
    { parent: "교육", children: ["에듀윌", "이투스", "나무컨설팅"] },
    {
      parent: "여행/부동산",
      children: ["행운스타리움", "고스트", "베나자", "용마터널"],
    },
    { parent: "반려동물", children: ["스페시픽", "내추럴발란스"] },
    {
      parent: "기타 (법률, 서비스, 기타 용품)",
      children: ["해피기버", "모이라비", "슈슈비", "법무법인북부", "창업상담"],
    },
  ],
  상세페이지: [
    {
      parent: "상페/랜딩페이지",
      children: ["식음료", "생활용품", "판매업", "반려동물 사료"],
    },
    { parent: "블로그스킨", children: ["블로그스킨"] },
  ],
  "SNS 콘텐츠": [
    {
      parent: "식음료",
      children: [
        "정식품",
        "사미헌",
        "해통령",
        "남산돈까스",
        "크라운호프",
        "할리스",
        "피자막다",
        "육식토끼",
      ],
    },
    { parent: "뷰티", children: ["BNV"] },
    { parent: "교육/서비스", children: ["스콜라스틱", "댐댐"] },
    { parent: "카드뉴스", children: ["폰통령", "KR모바일", "씨로드"] },
  ],
  "AI 활용": [
    { parent: "제품 누끼컷", children: ["유니데일리", "락티브"] },
    { parent: "광고 소재 활용", children: ["유니데일리", "기타"] },
  ],
};

export function categoryIdFor(subcategory: string, subType: string): string {
  return `${subcategory}|||${subType}`;
}

export function getCategoriesForTab(tabName: string): Category[] {
  const groups = TAXONOMY[tabName] ?? [];
  const categories: Category[] = [];

  for (const group of groups) {
    const parentId = group.parent;
    categories.push({
      id: parentId,
      name: group.parent,
      parentId: null,
      tabSlug: tabName,
    });
    for (const child of group.children) {
      categories.push({
        id: categoryIdFor(group.parent, child),
        name: child,
        parentId,
        tabSlug: tabName,
      });
    }
  }

  return categories;
}
