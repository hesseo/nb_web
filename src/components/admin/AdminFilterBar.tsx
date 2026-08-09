"use client";

import { useRouter } from "next/navigation";

type Props = {
  tab: string;
  subcategory: string;
  subType: string;
  keyword: string;
  subcategoryOptions: string[];
  subTypeOptions: string[];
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
      className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-neutral-500"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

export default function AdminFilterBar({
  tab,
  subcategory,
  subType,
  keyword,
  subcategoryOptions,
  subTypeOptions,
}: Props) {
  const router = useRouter();

  function handleSubcategoryChange(value: string) {
    const params = new URLSearchParams({ tab });
    if (value) params.set("subcategory", value);
    if (keyword) params.set("q", keyword);
    router.push(`/admin?${params.toString()}`);
  }

  function handleSubTypeChange(value: string) {
    const params = new URLSearchParams({ tab });
    if (subcategory) params.set("subcategory", subcategory);
    if (value) params.set("subType", value);
    if (keyword) params.set("q", keyword);
    router.push(`/admin?${params.toString()}`);
  }

  return (
    <div className="mb-4 flex flex-wrap gap-2">
      <div className="relative w-56">
        <select
          value={subcategory}
          onChange={(e) => handleSubcategoryChange(e.target.value)}
          className="w-full appearance-none truncate rounded-2xl border border-neutral-300 px-4 py-2 pr-10 text-sm outline-none focus:border-[#0458e7]"
        >
          <option value="">1차 분류 전체</option>
          {subcategoryOptions.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        <ChevronIcon />
      </div>

      <div className="relative w-56">
        <select
          value={subType}
          onChange={(e) => handleSubTypeChange(e.target.value)}
          disabled={!subcategory}
          className="w-full appearance-none truncate rounded-2xl border border-neutral-300 px-4 py-2 pr-10 text-sm outline-none focus:border-[#0458e7] disabled:opacity-50"
        >
          <option value="">2차 분류 전체</option>
          {subTypeOptions.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        <ChevronIcon />
      </div>
    </div>
  );
}
