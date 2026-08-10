import type { GalleryEntry, GalleryImage } from "@/types/gallery";

// 파일명 맨 끝의 숫자를 순서로 봄 (앞쪽에 날짜·코드 등 순서와 무관한 숫자가 있어도
// 그것 때문에 잘못 정렬되지 않도록, 맨 끝 숫자를 우선 기준으로 씀)
function trailingNumber(title: string): number | null {
  const match = title.match(/(\d+)(?!.*\d)/);
  return match ? parseInt(match[1], 10) : null;
}

function compareByTrailingNumber(a: string, b: string): number {
  const numA = trailingNumber(a);
  const numB = trailingNumber(b);
  if (numA !== null && numB !== null && numA !== numB) {
    return numA - numB;
  }
  return a.localeCompare(b, undefined, { numeric: true });
}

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

  // 그룹 안 이미지들은 파일명 맨 끝 숫자 기준으로 정렬 (1P, 2P, ..., 10P 순서가 되도록)
  for (const entry of entries) {
    if (entry.images.length > 1) {
      entry.images.sort((a, b) => compareByTrailingNumber(a.title, b.title));
    }
  }

  return entries.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
