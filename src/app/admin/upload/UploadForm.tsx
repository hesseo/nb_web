"use client";

import { useState, useTransition } from "react";
import { uploadImages } from "./actions";

type Props = {
  tabNames: string[];
  parentCategoriesByTab: Record<string, string[]>;
  subTypeOptionsByTabAndSubcategory: Record<string, Record<string, string[]>>;
};

export default function UploadForm({
  tabNames,
  parentCategoriesByTab,
  subTypeOptionsByTabAndSubcategory,
}: Props) {
  const [tab, setTab] = useState(tabNames[0] ?? "");
  const [subcategory, setSubcategory] = useState("");
  const [subType, setSubType] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const parentOptions = parentCategoriesByTab[tab] ?? [];
  const subTypeOptions = subTypeOptionsByTabAndSubcategory[tab]?.[subcategory] ?? [];

  function handleSubmit(formData: FormData) {
    setError(null);
    setSuccessMessage(null);
    startTransition(async () => {
      const result = await uploadImages(formData);
      if (result.success) {
        setSuccessMessage(`${result.count}개 이미지를 업로드했어요.`);
        const form = document.getElementById("upload-form") as HTMLFormElement | null;
        form?.reset();
        setSubType("");
      } else {
        setError(result.error);
      }
    });
  }

  return (
    <form
      id="upload-form"
      action={handleSubmit}
      className="max-w-xl space-y-4 rounded-2xl border border-neutral-200 bg-white p-6"
    >
      <div>
        <label className="mb-1.5 block text-sm text-neutral-700">탭</label>
        <select
          name="tab"
          value={tab}
          onChange={(e) => {
            setTab(e.target.value);
            setSubcategory("");
            setSubType("");
          }}
          className="w-full rounded-2xl border border-neutral-300 px-4 py-2.5 text-sm outline-none focus:border-[#0458e7]"
        >
          {tabNames.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-sm text-neutral-700">1차 분류</label>
        <select
          name="subcategory"
          value={subcategory}
          onChange={(e) => {
            setSubcategory(e.target.value);
            setSubType("");
          }}
          required
          className="w-full rounded-2xl border border-neutral-300 px-4 py-2.5 text-sm outline-none focus:border-[#0458e7]"
        >
          <option value="" disabled>
            선택해주세요
          </option>
          {parentOptions.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-sm text-neutral-700">
          2차 분류 (회사/항목명)
        </label>
        <input
          type="text"
          name="subType"
          value={subType}
          onChange={(e) => setSubType(e.target.value)}
          list="subtype-options"
          required
          placeholder="예: 삼진어묵"
          className="w-full rounded-2xl border border-neutral-300 px-4 py-2.5 text-sm outline-none focus:border-[#0458e7]"
        />
        <datalist id="subtype-options">
          {subTypeOptions.map((name) => (
            <option key={name} value={name} />
          ))}
        </datalist>
        <p className="mt-1 text-xs text-neutral-400">
          기존 목록에 있으면 자동완성으로 골라주세요. 없으면 새로 입력하면 돼요.
        </p>
      </div>

      <div>
        <label className="mb-1.5 block text-sm text-neutral-700">
          그룹명 (선택 — 카드뉴스처럼 여러 장이 한 세트일 때만)
        </label>
        <input
          type="text"
          name="groupName"
          placeholder="비워두면 각각 별개의 이미지로 등록돼요"
          className="w-full rounded-2xl border border-neutral-300 px-4 py-2.5 text-sm outline-none focus:border-[#0458e7]"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-sm text-neutral-700">이미지 파일</label>
        <input
          type="file"
          name="files"
          accept="image/*"
          multiple
          required
          className="w-full text-sm"
        />
        <p className="mt-1 text-xs text-neutral-400">
          제목은 파일명(확장자 제외)으로 자동 등록돼요.
        </p>
      </div>

      {error && (
        <p className="text-sm text-red-600" role="alert">
          {error}
        </p>
      )}
      {successMessage && (
        <p className="text-sm text-green-600" role="status">
          {successMessage}
        </p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-2xl bg-[#0458e7] py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0347c0] disabled:opacity-50"
      >
        {isPending ? "업로드 중..." : "업로드"}
      </button>
    </form>
  );
}
