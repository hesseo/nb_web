"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import type { GalleryEntry } from "@/types/gallery";

type Props = {
  entries: GalleryEntry[];
  entryIndex: number;
  onClose: () => void;
  onNavigateEntry: (index: number) => void;
};

export default function DetailModal({
  entries,
  entryIndex,
  onClose,
  onNavigateEntry,
}: Props) {
  const entry = entries[entryIndex];
  const hasPrevEntry = entryIndex > 0;
  const hasNextEntry = entryIndex < entries.length - 1;

  const [subState, setSubState] = useState({ entryIndex: -1, subIndex: 0 });
  const subIndex = subState.entryIndex === entryIndex ? subState.subIndex : 0;

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft" && hasPrevEntry) onNavigateEntry(entryIndex - 1);
      if (e.key === "ArrowRight" && hasNextEntry) onNavigateEntry(entryIndex + 1);
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [entryIndex, hasPrevEntry, hasNextEntry, onClose, onNavigateEntry]);

  if (!entry) return null;

  const image = entry.images[subIndex] ?? entry.images[0];
  const hasMultiple = entry.images.length > 1;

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

        {hasPrevEntry && (
          <button
            type="button"
            onClick={() => onNavigateEntry(entryIndex - 1)}
            className="absolute left-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white transition-colors hover:bg-black/70 sm:-left-16 sm:h-14 sm:w-14"
            aria-label="이전 이미지"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <path d="m15 18-6-6 6-6" />
            </svg>
          </button>
        )}
        {hasNextEntry && (
          <button
            type="button"
            onClick={() => onNavigateEntry(entryIndex + 1)}
            className="absolute right-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white transition-colors hover:bg-black/70 sm:-right-16 sm:h-14 sm:w-14"
            aria-label="다음 이미지"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
        )}

        <Image
          src={image.imageUrl}
          alt={entry.title}
          width={image.width}
          height={image.height}
          sizes="(max-width: 768px) 100vw, 768px"
          className="max-h-[75vh] w-auto rounded-md object-contain"
        />

        {hasMultiple && (
          <div className="mt-3 flex w-full items-center justify-center gap-3">
            <button
              type="button"
              onClick={() =>
                setSubState({ entryIndex, subIndex: Math.max(0, subIndex - 1) })
              }
              disabled={subIndex === 0}
              className="shrink-0 text-sm text-white disabled:opacity-30"
              aria-label="이전 페이지"
            >
              ◀
            </button>
            <div className="flex max-w-full gap-2 overflow-x-auto">
              {entry.images.map((img, i) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setSubState({ entryIndex, subIndex: i })}
                  className={`h-10 w-10 shrink-0 overflow-hidden rounded border-2 ${
                    i === subIndex
                      ? "border-white"
                      : "border-transparent opacity-60"
                  }`}
                  aria-label={`${i + 1}번째 이미지`}
                >
                  <Image
                    src={img.imageUrl}
                    alt=""
                    width={40}
                    height={40}
                    unoptimized
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() =>
                setSubState({
                  entryIndex,
                  subIndex: Math.min(entry.images.length - 1, subIndex + 1),
                })
              }
              disabled={subIndex === entry.images.length - 1}
              className="shrink-0 text-sm text-white disabled:opacity-30"
              aria-label="다음 페이지"
            >
              ▶
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
