"use client";

import { useEffect } from "react";
import Image from "next/image";
import type { GalleryImage } from "@/types/gallery";

type Props = {
  images: GalleryImage[];
  index: number;
  onClose: () => void;
  onNavigate: (index: number) => void;
};

export default function DetailModal({ images, index, onClose, onNavigate }: Props) {
  const image = images[index];
  const hasPrev = index > 0;
  const hasNext = index < images.length - 1;

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft" && hasPrev) onNavigate(index - 1);
      if (e.key === "ArrowRight" && hasNext) onNavigate(index + 1);
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [index, hasPrev, hasNext, onClose, onNavigate]);

  if (!image) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-full max-w-3xl flex-col items-center"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute -top-10 right-0 text-2xl text-white"
          aria-label="닫기"
        >
          ✕
        </button>

        {hasPrev && (
          <button
            type="button"
            onClick={() => onNavigate(index - 1)}
            className="absolute left-[-3rem] top-1/2 hidden -translate-y-1/2 text-3xl text-white sm:block"
            aria-label="이전 이미지"
          >
            ‹
          </button>
        )}
        {hasNext && (
          <button
            type="button"
            onClick={() => onNavigate(index + 1)}
            className="absolute right-[-3rem] top-1/2 hidden -translate-y-1/2 text-3xl text-white sm:block"
            aria-label="다음 이미지"
          >
            ›
          </button>
        )}

        <Image
          src={image.imageUrl}
          alt={image.title}
          width={image.width}
          height={image.height}
          className="max-h-[75vh] w-auto rounded-md object-contain"
        />

        <div className="mt-3 text-sm text-white">{image.title}</div>
      </div>
    </div>
  );
}
