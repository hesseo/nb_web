"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import TopTabs from "@/components/TopTabs";
import CategoryFilter from "@/components/CategoryFilter";
import GalleryGrid from "@/components/GalleryGrid";
import DetailModal from "@/components/DetailModal";
import VideoLinkGrid from "@/components/VideoLinkGrid";
import { tabs } from "@/data/tabs";
import { getParentCategoriesForTab, parseCategoryId } from "@/data/taxonomy";
import { fetchTabImages } from "@/lib/gallery";
import { groupImages } from "@/lib/groupImages";
import type { Category, GalleryImage } from "@/types/gallery";

const EMPTY_IMAGES: GalleryImage[] = [];
const PAGE_SIZE = 30;

export default function Home() {
  const [activeTab, setActiveTab] = useState("media-banner");
  const [parentId, setParentId] = useState("");
  const [childId, setChildId] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [keyword, setKeyword] = useState("");
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [visibleState, setVisibleState] = useState({
    key: "",
    count: PAGE_SIZE,
  });
  const sentinelRef = useRef<HTMLDivElement>(null);

  type ImagesState =
    | { tab: string; status: "success"; images: GalleryImage[] }
    | { tab: string; status: "error" };

  const [imagesState, setImagesState] = useState<ImagesState | null>(null);

  const activeTabInfo = tabs.find((tab) => tab.slug === activeTab);

  useEffect(() => {
    if (activeTab === "video" || !activeTabInfo) return;

    let cancelled = false;

    fetchTabImages(activeTabInfo.name)
      .then((images) => {
        if (cancelled) return;
        setImagesState({ tab: activeTab, status: "success", images });
      })
      .catch(() => {
        if (cancelled) return;
        setImagesState({ tab: activeTab, status: "error" });
      });

    return () => {
      cancelled = true;
    };
  }, [activeTab, activeTabInfo]);

  const currentImagesState = imagesState?.tab === activeTab ? imagesState : null;
  const loading = activeTab !== "video" && currentImagesState === null;
  const loadError = currentImagesState?.status === "error";
  const tabImages =
    currentImagesState?.status === "success"
      ? currentImagesState.images
      : EMPTY_IMAGES;

  // 1차 카테고리(대분류)는 고정 목록, 2차 카테고리(회사/항목명)는 실제 이미지에서 동적으로 뽑음
  const tabCategories = useMemo<Category[]>(() => {
    if (!activeTabInfo) return [];
    const parents = getParentCategoriesForTab(activeTabInfo.name);
    const childMap = new Map<string, Category>();
    for (const image of tabImages) {
      if (childMap.has(image.categoryId)) continue;
      const { subcategory, subType } = parseCategoryId(image.categoryId);
      childMap.set(image.categoryId, {
        id: image.categoryId,
        name: subType,
        parentId: subcategory,
        tabSlug: activeTabInfo.name,
      });
    }
    return [...parents, ...childMap.values()];
  }, [activeTabInfo, tabImages]);

  const filteredImages = useMemo(() => {
    return tabImages.filter((image) => {
      const category = tabCategories.find((c) => c.id === image.categoryId);
      if (childId) {
        if (image.categoryId !== childId) return false;
      } else if (parentId) {
        if (category?.parentId !== parentId) return false;
      }
      if (dateFilter && !image.createdAt.startsWith(dateFilter)) {
        return false;
      }
      if (keyword) {
        const { subcategory, subType } = parseCategoryId(image.categoryId);
        const haystack = `${image.title} ${subcategory} ${subType}`.normalize(
          "NFC"
        );
        if (!haystack.includes(keyword.normalize("NFC"))) return false;
      }
      return true;
    });
  }, [tabImages, tabCategories, parentId, childId, dateFilter, keyword]);

  // 같은 하위폴더(group_name) 이미지들을 카드 하나로 묶음
  const filteredEntries = useMemo(
    () => groupImages(filteredImages),
    [filteredImages]
  );

  // 필터 조건이 바뀌면 처음부터 다시 PAGE_SIZE만큼만 보여줌 — filterKey가 바뀌면 자동으로 리셋된 값을 씀
  const filterKey = `${activeTab}|${parentId}|${childId}|${dateFilter}|${keyword}`;
  const visibleCount = visibleState.key === filterKey ? visibleState.count : PAGE_SIZE;
  const visibleEntries = filteredEntries.slice(0, visibleCount);

  // 스크롤이 끝에 닿으면 다음 배치를 더 보여줌
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setVisibleState((prev) => {
            const currentCount = prev.key === filterKey ? prev.count : PAGE_SIZE;
            return {
              key: filterKey,
              count: Math.min(currentCount + PAGE_SIZE, filteredEntries.length),
            };
          });
        }
      },
      { rootMargin: "400px" }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [filterKey, filteredEntries.length]);

  function handleTabChange(slug: string) {
    setActiveTab(slug);
    setParentId("");
    setChildId("");
    setDateFilter("");
    setKeyword("");
  }

  function handleParentChange(id: string) {
    setParentId(id);
    setChildId("");
  }

  return (
    <div className="min-h-screen bg-white">
      <TopTabs tabs={tabs} activeSlug={activeTab} onSelect={handleTabChange} />

      <main className="mx-auto max-w-[1100px] px-4 py-12 sm:px-8">
        <div className="mb-10 text-center">
          <h1 className="mb-2 text-2xl font-semibold text-neutral-900">
            {activeTabInfo?.name}
          </h1>
          <p className="text-sm text-neutral-500">{activeTabInfo?.nameEn}</p>
        </div>

        {activeTab === "video" ? (
          <VideoLinkGrid />
        ) : (
          <>
            <div className="mb-8">
              <CategoryFilter
                key={activeTab}
                categories={tabCategories}
                allImages={tabImages}
                parentId={parentId}
                childId={childId}
                dateFilter={dateFilter}
                onParentChange={handleParentChange}
                onChildChange={setChildId}
                onDateChange={setDateFilter}
                onSearch={setKeyword}
              />
            </div>

            {loadError ? (
              <p className="py-20 text-center text-neutral-500">
                이미지를 불러오지 못했습니다. Supabase 연결 정보를 확인해주세요.
              </p>
            ) : loading ? (
              <p className="py-20 text-center text-neutral-500">
                불러오는 중...
              </p>
            ) : (
              <>
                <GalleryGrid entries={visibleEntries} onSelect={setSelectedIndex} />
                {visibleCount < filteredEntries.length && (
                  <div ref={sentinelRef} className="h-10" />
                )}
              </>
            )}
          </>
        )}
      </main>

      {activeTab !== "video" && selectedIndex !== null && (
        <DetailModal
          entries={filteredEntries}
          entryIndex={selectedIndex}
          onClose={() => setSelectedIndex(null)}
          onNavigateEntry={setSelectedIndex}
        />
      )}
    </div>
  );
}
