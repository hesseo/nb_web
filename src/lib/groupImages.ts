import type { GalleryEntry, GalleryImage } from "@/types/gallery";

export function groupImages(images: GalleryImage[]): GalleryEntry[] {
  const groups = new Map<string, GalleryEntry>();
  const entries: GalleryEntry[] = [];

  for (const image of images) {
    if (!image.groupName) {
      entries.push({
        id: image.id,
        title: image.title,
        categoryId: image.categoryId,
        createdAt: image.createdAt,
        images: [image],
      });
      continue;
    }

    const key = `${image.categoryId}|||${image.groupName}`;
    const existing = groups.get(key);
    if (existing) {
      existing.images.push(image);
    } else {
      const entry: GalleryEntry = {
        id: key,
        title: image.groupName,
        categoryId: image.categoryId,
        createdAt: image.createdAt,
        images: [image],
      };
      groups.set(key, entry);
      entries.push(entry);
    }
  }

  // 그룹 안 이미지들은 파일명 기준 자연정렬 (1P, 2P, ..., 10P 순서가 되도록 숫자를 인식해서 비교)
  for (const entry of entries) {
    if (entry.images.length > 1) {
      entry.images.sort((a, b) =>
        a.title.localeCompare(b.title, undefined, { numeric: true })
      );
    }
  }

  return entries.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
