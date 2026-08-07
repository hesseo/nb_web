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

  return entries.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
