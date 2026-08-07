"use client";

import Image from "next/image";
import type { GalleryImage } from "@/types/gallery";

type Props = {
  images: GalleryImage[];
  onSelect: (index: number) => void;
};

export default function GalleryGrid({ images, onSelect }: Props) {
  if (images.length === 0) {
    return (
      <p className="py-20 text-center text-neutral-500">
        조건에 맞는 이미지가 없습니다.
      </p>
    );
  }

  return (
    <div className="columns-2 gap-4 sm:columns-3">
      {images.map((image, index) => (
        <button
          key={image.id}
          type="button"
          onClick={() => onSelect(index)}
          className="group relative mb-4 block w-full break-inside-avoid overflow-hidden rounded-lg bg-neutral-100 text-left"
        >
          <Image
            src={image.imageUrl}
            alt={image.title}
            width={image.width}
            height={image.height}
            sizes="(max-width: 640px) 50vw, 334px"
            className="w-full transition-transform duration-300 group-hover:scale-105"
          />
          <div className="pointer-events-none absolute inset-0 bg-black/0 transition-colors group-hover:bg-black/20" />
        </button>
      ))}
    </div>
  );
}
