"use client";

import { useMemo, useRef, useState } from "react";
import type { Category, GalleryImage } from "@/types/gallery";

type Props = {
  categories: Category[];
  allImages: GalleryImage[];
  parentId: string;
  childId: string;
  dateFilter: string; // "" | "YYYY-MM"
  onParentChange: (id: string) => void;
  onChildChange: (id: string) => void;
  onDateChange: (value: string) => void;
  onSearch: (keyword: string) => void;
};

function formatMonthLabel(value: string) {
  const [year, month] = value.split("-");
  return `${year}년 ${Number(month)}월`;
}

function ChevronIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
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
  dateFilter,
  onParentChange,
  onChildChange,
  onDateChange,
  onSearch,
}: Props) {
  const [draftKeyword, setDraftKeyword] = useState("");
  const monthInputRef = useRef<HTMLInputElement>(null);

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

  function openDatePicker() {
    monthInputRef.current?.showPicker();
  }

  function submitSearch() {
    onSearch(draftKeyword.trim());
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative w-full min-w-0 sm:min-w-[220px] sm:flex-1">
          <select
            value={parentId}
            onChange={(e) => onParentChange(e.target.value)}
            className="w-full appearance-none rounded-full border border-neutral-300 px-6 py-3.5 pr-10 text-base focus:border-[#0458e7] focus:outline-none"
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

        <div className="relative w-full min-w-0 sm:min-w-[180px] sm:flex-1">
          <select
            value={childId}
            onChange={(e) => onChildChange(e.target.value)}
            disabled={!parentId}
            className="w-full appearance-none rounded-full border border-neutral-300 px-6 py-3.5 pr-10 text-base focus:border-[#0458e7] focus:outline-none disabled:opacity-50"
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

        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={() => onDateChange("")}
            className="rounded-full border border-neutral-300 px-6 py-3.5 text-base text-neutral-700 hover:bg-neutral-50"
            title="전체 기간으로 초기화"
          >
            {dateFilter ? formatMonthLabel(dateFilter) : "전 체"}
          </button>
          <button
            type="button"
            onClick={openDatePicker}
            className="flex items-center justify-center rounded-full border border-neutral-300 p-3.5 text-neutral-700 hover:bg-neutral-50"
            aria-label="월 선택"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <rect x="3" y="5" width="18" height="16" rx="2" />
              <path d="M3 10h18M8 3v4M16 3v4" />
            </svg>
          </button>
          <input
            ref={monthInputRef}
            type="month"
            value={dateFilter}
            onChange={(e) => onDateChange(e.target.value)}
            className="pointer-events-none absolute h-0 w-0 opacity-0"
            tabIndex={-1}
          />
        </div>
      </div>

      <div className="flex items-stretch overflow-hidden rounded-full border border-neutral-300">
        <input
          type="text"
          value={draftKeyword}
          onChange={(e) => setDraftKeyword(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") submitSearch();
          }}
          placeholder="찾고자 하시는 키워드를 입력해주시기 바랍니다. (ex. 배너, 이벤트, 할인 등)"
          className="w-full flex-1 px-6 py-3.5 text-base outline-none"
        />
        <button
          type="button"
          onClick={submitSearch}
          className="flex items-center justify-center bg-[#0458e7] px-6 text-white hover:bg-[#0347c0]"
          aria-label="검색"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
        </button>
      </div>
    </div>
  );
}
