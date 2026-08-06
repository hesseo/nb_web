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
};
