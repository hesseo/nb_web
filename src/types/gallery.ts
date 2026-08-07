export type Tab = {
  slug: string;
  name: string;
  nameEn: string;
};

export type Category = {
  id: string;
  name: string;
  parentId: string | null;
  tabSlug: string;
};

export type GalleryImage = {
  id: string;
  title: string;
  imageUrl: string;
  width: number;
  height: number;
  categoryId: string;
  createdAt: string; // "YYYY-MM-DD"
  groupName: string | null; // 2차 카테고리 안의 하위 폴더명 (있으면 같은 groupName끼리 한 항목으로 묶임)
};

// 그리드에서 카드 하나에 대응하는 단위. 이미지가 여러 장이면(묶음) 상세모달에서 슬라이드로 넘겨볼 수 있음
export type GalleryEntry = {
  id: string;
  title: string;
  categoryId: string;
  createdAt: string;
  images: GalleryImage[];
};
