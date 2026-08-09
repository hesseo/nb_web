"use client";

import { useRef, useState, useTransition } from "react";
import { uploadImages } from "./actions";

type Props = {
  tabNames: string[];
  parentCategoriesByTab: Record<string, string[]>;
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

export default function UploadForm({ tabNames, parentCategoriesByTab }: Props) {
  const [tab, setTab] = useState(tabNames[0] ?? "");
  const [subcategory, setSubcategory] = useState("");
  const [subType, setSubType] = useState("");
  const [selectedFileNames, setSelectedFileNames] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const parentOptions = parentCategoriesByTab[tab] ?? [];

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
        setSelectedFileNames([]);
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
        <div className="relative">
          <select
            name="tab"
            value={tab}
            onChange={(e) => {
              setTab(e.target.value);
              setSubcategory("");
              setSubType("");
            }}
            className="w-full appearance-none rounded-2xl border border-neutral-300 px-4 py-2.5 pr-10 text-sm outline-none focus:border-[#0458e7]"
          >
            {tabNames.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
          <ChevronIcon />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-sm text-neutral-700">1차 분류</label>
        <div className="relative">
          <select
            name="subcategory"
            value={subcategory}
            onChange={(e) => {
              setSubcategory(e.target.value);
              setSubType("");
            }}
            required
            className="w-full appearance-none rounded-2xl border border-neutral-300 px-4 py-2.5 pr-10 text-sm outline-none focus:border-[#0458e7]"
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
          <ChevronIcon />
        </div>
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
          autoComplete="off"
          required
          placeholder="예: 삼진어묵"
          className="w-full rounded-2xl border border-neutral-300 px-4 py-2.5 text-sm outline-none focus:border-[#0458e7]"
        />
        <p className="mt-1 text-xs text-neutral-400">
          기존 회사와 같은 항목이면 이전과 정확히 같은 이름으로 입력해주세요.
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
        <label
          htmlFor="file-input"
          className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-neutral-300 px-4 py-8 text-center transition-colors hover:border-[#0458e7] hover:bg-neutral-50"
        >
          <svg
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-neutral-400"
          >
            <path d="M12 16V4M12 4 7 9M12 4l5 5" />
            <path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />
          </svg>
          <span className="text-sm font-medium text-neutral-700">
            클릭해서 이미지 선택
          </span>
          <span className="text-xs text-neutral-400">
            여러 장을 한 번에 선택할 수 있어요
          </span>
        </label>
        <input
          id="file-input"
          ref={fileInputRef}
          type="file"
          name="files"
          accept="image/*"
          multiple
          required
          onChange={(e) =>
            setSelectedFileNames(Array.from(e.target.files ?? []).map((f) => f.name))
          }
          className="hidden"
        />
        {selectedFileNames.length > 0 && (
          <p className="mt-2 flex items-start gap-2 text-sm text-neutral-600">
            <span>
              {selectedFileNames.length}개 선택됨 — {selectedFileNames.join(", ")}
            </span>
            <button
              type="button"
              onClick={() => {
                if (fileInputRef.current) fileInputRef.current.value = "";
                setSelectedFileNames([]);
              }}
              className="shrink-0 text-neutral-400 underline hover:text-neutral-600"
            >
              선택 취소
            </button>
          </p>
        )}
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
