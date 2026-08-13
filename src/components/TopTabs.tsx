"use client";

import Image from "next/image";
import type { Tab } from "@/types/gallery";

type Props = {
  tabs: Tab[];
  activeSlug: string;
  onSelect: (slug: string) => void;
};

export default function TopTabs({ tabs, activeSlug, onSelect }: Props) {
  return (
    <div className="w-full">
      <div
        className="relative w-full max-h-[200px]"
        style={{ aspectRatio: "2000 / 250" }}
      >
        <Image
          src="/nb_배너.png"
          alt="노블 배너"
          fill
          sizes="100vw"
          className="object-cover"
          priority
          unoptimized
        />
      </div>
      <div className="w-full overflow-x-auto border-b border-neutral-200">
        <nav className="mx-auto flex max-w-[1000px] gap-7 px-4 sm:gap-9">
          {tabs.map((tab) => {
            const isActive = tab.slug === activeSlug;
            return (
              <button
                key={tab.slug}
                type="button"
                onClick={() => onSelect(tab.slug)}
                className={
                  isActive
                    ? "shrink-0 whitespace-nowrap border-b-[3px] border-[#0458e7] py-5 text-[15px] font-bold text-[#0458e7]"
                    : "shrink-0 whitespace-nowrap border-b-[3px] border-transparent py-5 text-[15px] text-neutral-400 hover:text-neutral-600"
                }
              >
                {tab.name}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
