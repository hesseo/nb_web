"use client";

import Image from "next/image";
import type { GalleryEntry } from "@/types/gallery";

type Props = {
  entries: GalleryEntry[];
  onSelect: (index: number) => void;
};

function StackBadge({ count }: { count: number }) {
  return (
    <div className="pointer-events-none absolute right-2 top-2 flex items-center gap-1 rounded-full bg-black/60 px-2 py-1 text-xs text-white">
      <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
        <rect x="3" y="3" width="14" height="14" rx="2" opacity="0.6" />
        <rect x="7" y="7" width="14" height="14" rx="2" />
      </svg>
      {count}
    </div>
  );
}

export default function GalleryGrid({ entries, onSelect }: Props) {
  if (entries.length === 0) {
    return (
      <p className="py-20 text-center text-neutral-500">
        조건에 맞는 이미지가 없습니다.
      </p>
    );
  }

  return (
    <div className="columns-2 gap-4 sm:columns-3">
      {entries.map((entry, index) => {
        const cover = entry.images[0];
        return (
          <button
            key={entry.id}
            type="button"
            onClick={() => onSelect(index)}
            className="group relative mb-4 block w-full break-inside-avoid overflow-hidden rounded-lg bg-neutral-100 text-left"
          >
            <Image
              src={cover.imageUrl}
              alt={entry.title}
              width={cover.width}
              height={cover.height}
              sizes="(max-width: 640px) 50vw, 334px"
              className="w-full transition-transform duration-300 group-hover:scale-105"
            />
            <div className="pointer-events-none absolute inset-0 bg-black/0 transition-colors group-hover:bg-black/20" />
            {entry.images.length > 1 && <StackBadge count={entry.images.length} />}
          </button>
        );
      })}
    </div>
  );
}
