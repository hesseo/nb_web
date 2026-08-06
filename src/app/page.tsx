"use client";

import { useEffect, useMemo, useState } from "react";
import TopTabs from "@/components/TopTabs";
import CategoryFilter from "@/components/CategoryFilter";
import GalleryGrid from "@/components/GalleryGrid";
import DetailModal from "@/components/DetailModal";
import VideoLinkGrid from "@/components/VideoLinkGrid";
import { tabs } from "@/data/tabs";
import { getParentCategoriesForTab, parseCategoryId } from "@/data/taxonomy";
import { fetchTabImages } from "@/lib/gallery";
import type { Category, GalleryImage } from "@/types/gallery";

const EMPTY_IMAGES: GalleryImage[] = [];

export default function Home() {
  const [activeTab, setActiveTab] = useState("popup-banner");
  const [parentId, setParentId] = useState("");
  const [childId, setChildId] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [keyword, setKeyword] = useState("");
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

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
              <GalleryGrid images={filteredImages} onSelect={setSelectedIndex} />
            )}
          </>
        )}
      </main>

      {activeTab !== "video" && selectedIndex !== null && (
        <DetailModal
          images={filteredImages}
          index={selectedIndex}
          onClose={() => setSelectedIndex(null)}
          onNavigate={setSelectedIndex}
        />
      )}
    </div>
  );
}
