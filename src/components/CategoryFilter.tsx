"use client";

import { useMemo, useState } from "react";
import type { Category, GalleryImage } from "@/types/gallery";

type Props = {
  categories: Category[];
  allImages: GalleryImage[];
  parentId: string;
  childId: string;
  onParentChange: (id: string) => void;
  onChildChange: (id: string) => void;
  onSearch: (keyword: string) => void;
  onReset: () => void;
};

function ChevronIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="pointer-events-none absolute right-5 top-1/2 -translate-y-1/2 text-neutral-500"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

export default function CategoryFilter({
  categories,
  allImages,
  parentId,
  childId,
  onParentChange,
  onChildChange,
  onSearch,
  onReset,
}: Props) {
  const [draftKeyword, setDraftKeyword] = useState("");

  const categoryMap = useMemo(() => {
    return new Map(categories.map((c) => [c.id, c]));
  }, [categories]);

  const parents = categories.filter((c) => c.parentId === null);
  const children = categories.filter((c) => c.parentId === parentId);

  const parentCount = (id: string) =>
    allImages.filter((img) => categoryMap.get(img.categoryId)?.parentId === id)
      .length;
  const childCount = (id: string) =>
    allImages.filter((img) => img.categoryId === id).length;

  function submitSearch() {
    onSearch(draftKeyword.trim());
  }

  function clearSearch() {
    setDraftKeyword("");
    onSearch("");
  }

  function resetAll() {
    setDraftKeyword("");
    onReset();
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative w-full min-w-0 sm:min-w-[200px] sm:flex-1">
          <select
            value={parentId}
            onChange={(e) => onParentChange(e.target.value)}
            className="w-full appearance-none rounded-2xl border border-neutral-300 px-6 py-3.5 pr-10 text-base focus:border-[#0458e7] focus:outline-none"
          >
            <option value="">전체 ({allImages.length})</option>
            {parents.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({parentCount(c.id)})
              </option>
            ))}
          </select>
          <ChevronIcon />
        </div>

        <div className="relative w-full min-w-0 sm:min-w-[160px] sm:flex-1">
          <select
            value={childId}
            onChange={(e) => onChildChange(e.target.value)}
            disabled={!parentId}
            className="w-full appearance-none rounded-2xl border border-neutral-300 px-6 py-3.5 pr-10 text-base focus:border-[#0458e7] focus:outline-none disabled:opacity-50"
          >
            <option value="">
              전체 ({parentId ? parentCount(parentId) : allImages.length})
            </option>
            {children.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({childCount(c.id)})
              </option>
            ))}
          </select>
          <ChevronIcon />
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex h-[54px] w-full flex-1 items-center gap-1 rounded-2xl border border-neutral-300 pl-5 pr-2 focus-within:border-[#0458e7]">
          <input
            type="text"
            value={draftKeyword}
            onChange={(e) => setDraftKeyword(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") submitSearch();
            }}
            placeholder="검색어 입력"
            className="h-full w-full min-w-0 flex-1 text-base outline-none"
          />
          {draftKeyword && (
            <button
              type="button"
              onClick={clearSearch}
              className="flex shrink-0 items-center justify-center rounded-full p-2 text-neutral-400 hover:text-neutral-600"
              aria-label="검색어 지우기"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          )}
          <button
            type="button"
            onClick={submitSearch}
            className="flex shrink-0 items-center justify-center rounded-full p-2.5 text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-[#0458e7]"
            aria-label="검색"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="10.5" cy="10.5" r="6.5" />
              <path d="m20 20-4.3-4.3" />
            </svg>
          </button>
        </div>

        <button
          type="button"
          onClick={resetAll}
          className="flex shrink-0 items-center justify-center gap-1.5 rounded-2xl border border-neutral-300 px-4 py-3.5 text-base text-neutral-600 hover:bg-neutral-50"
          aria-label="필터 초기화"
          title="필터 초기화"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 12a9 9 0 1 0 3-6.7" />
            <path d="M3 4v5h5" />
          </svg>
          초기화
        </button>
      </div>
    </div>
  );
}
