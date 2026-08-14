"use client";

import { useEffect, useMemo, useState } from "react";
import TopTabs from "@/components/TopTabs";
import Footer from "@/components/Footer";
import CategoryFilter from "@/components/CategoryFilter";
import GalleryGrid from "@/components/GalleryGrid";
import DetailModal from "@/components/DetailModal";
import VideoLinkGrid from "@/components/VideoLinkGrid";
import Pagination from "@/components/Pagination";
import { tabs } from "@/data/tabs";
import { getParentCategoriesForTab, parseCategoryId } from "@/data/taxonomy";
import { fetchTabImages } from "@/lib/gallery";
import { groupImages } from "@/lib/groupImages";
import type { Category, GalleryImage } from "@/types/gallery";

const EMPTY_IMAGES: GalleryImage[] = [];
const PAGE_SIZE = 20;

export default function Home() {
  const [activeTab, setActiveTab] = useState("media-banner");
  const [parentId, setParentId] = useState("");
  const [childId, setChildId] = useState("");
  const [keyword, setKeyword] = useState("");
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [pageState, setPageState] = useState({ key: "", page: 1 });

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
      if (keyword) {
        const { subcategory, subType } = parseCategoryId(image.categoryId);
        const haystack = `${image.title} ${subcategory} ${subType}`.normalize(
          "NFC"
        );
        if (!haystack.includes(keyword.normalize("NFC"))) return false;
      }
      return true;
    });
  }, [tabImages, tabCategories, parentId, childId, keyword]);

  // 같은 하위폴더(group_name) 이미지들을 카드 하나로 묶음
  const filteredEntries = useMemo(
    () => groupImages(filteredImages),
    [filteredImages]
  );

  // 필터 조건이 바뀌면 1페이지로 리셋 — filterKey가 바뀌면 자동으로 리셋된 값을 씀
  const filterKey = `${activeTab}|${parentId}|${childId}|${keyword}`;
  const page = pageState.key === filterKey ? pageState.page : 1;
  const totalPages = Math.max(1, Math.ceil(filteredEntries.length / PAGE_SIZE));
  const visibleEntries = filteredEntries.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  function handlePageChange(nextPage: number) {
    setPageState({ key: filterKey, page: nextPage });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleTabChange(slug: string) {
    setActiveTab(slug);
    setParentId("");
    setChildId("");
    setKeyword("");
  }

  function handleParentChange(id: string) {
    setParentId(id);
    setChildId("");
  }

  function handleResetFilters() {
    setParentId("");
    setChildId("");
    setKeyword("");
  }

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <TopTabs tabs={tabs} activeSlug={activeTab} onSelect={handleTabChange} />

      <main className="mx-auto w-full max-w-[1100px] flex-1 px-4 py-12 sm:px-8">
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
                onParentChange={handleParentChange}
                onChildChange={setChildId}
                onSearch={setKeyword}
                onReset={handleResetFilters}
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
                <GalleryGrid
                  entries={visibleEntries}
                  onSelect={(localIndex) =>
                    setSelectedIndex((page - 1) * PAGE_SIZE + localIndex)
                  }
                />
                <Pagination
                  currentPage={page}
                  totalPages={totalPages}
                  onPageChange={handlePageChange}
                />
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

      <Footer />
    </div>
  );
}
