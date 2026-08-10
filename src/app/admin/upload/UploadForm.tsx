"use client";

import { useRef, useState } from "react";
import { uploadImages } from "./actions";

type Props = {
  tabNames: string[];
  parentCategoriesByTab: Record<string, string[]>;
};

// Vercel 서버리스 함수는 요청 하나당 용량 제한이 있어서(플랫폼 레벨, next.config.ts 설정과
// 별개) 파일을 전부 한꺼번에 묶어 보내면 여러 장일 때 쉽게 초과됨 — 그래서 이 용량 안에서
// 최대한 여러 장씩 묶어(배치) 요청 수를 줄이고, 낱장으로 보내는 것보다 빠르게 처리함
const MAX_BATCH_BYTES = 4 * 1024 * 1024;
const MAX_FILE_COUNT = 50;

function formatMB(bytes: number) {
  return (bytes / 1024 / 1024).toFixed(1);
}

// 선택된 파일들을 용량 합이 MAX_BATCH_BYTES를 넘지 않는 선에서 최대한 크게 묶음
function makeBatches(files: File[], maxBytes: number): File[][] {
  const batches: File[][] = [];
  let current: File[] = [];
  let currentSize = 0;

  for (const file of files) {
    if (current.length > 0 && currentSize + file.size > maxBytes) {
      batches.push(current);
      current = [];
      currentSize = 0;
    }
    current.push(file);
    currentSize += file.size;
  }
  if (current.length > 0) batches.push(current);

  return batches;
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
  const [groupName, setGroupName] = useState("");
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);

  const parentOptions = parentCategoriesByTab[tab] ?? [];
  const isPending = progress !== null;

  function handleFilesChange(fileList: FileList | null) {
    const files = Array.from(fileList ?? []);

    if (files.length > MAX_FILE_COUNT) {
      setError(
        `한 번에 최대 ${MAX_FILE_COUNT}장까지 올릴 수 있어요 (선택: ${files.length}장). 나눠서 올려주세요.`
      );
      if (fileInputRef.current) fileInputRef.current.value = "";
      setSelectedFiles([]);
      return;
    }

    const tooBig = files.find((f) => f.size > MAX_BATCH_BYTES);
    if (tooBig) {
      setError(
        `"${tooBig.name}" 파일이 너무 커요 (${formatMB(tooBig.size)}MB / 장당 최대 ${formatMB(
          MAX_BATCH_BYTES
        )}MB). 압축하거나 더 작은 파일로 올려주세요.`
      );
      if (fileInputRef.current) fileInputRef.current.value = "";
      setSelectedFiles([]);
      return;
    }

    setError(null);
    setSelectedFiles(files);
  }

  function clearSelection() {
    if (fileInputRef.current) fileInputRef.current.value = "";
    setSelectedFiles([]);
  }

  async function handleFormSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (selectedFiles.length === 0) {
      setError("업로드할 파일을 선택해주세요.");
      return;
    }

    setError(null);
    setSuccessMessage(null);
    setProgress({ done: 0, total: selectedFiles.length });

    const batches = makeBatches(selectedFiles, MAX_BATCH_BYTES);
    let succeeded = 0;
    let doneCount = 0;
    const failed: { name: string; reason: string }[] = [];

    for (const batch of batches) {
      const formData = new FormData();
      formData.set("tab", tab);
      formData.set("subcategory", subcategory);
      formData.set("subType", subType);
      formData.set("groupName", groupName);
      for (const file of batch) formData.append("files", file);

      try {
        const result = await uploadImages(formData);
        if (result.success) {
          succeeded += result.count;
        } else {
          failed.push({
            name: batch.map((f) => f.name).join(", "),
            reason: result.error,
          });
        }
      } catch {
        failed.push({
          name: batch.map((f) => f.name).join(", "),
          reason: "요청이 중간에 끊겼어요.",
        });
      }

      doneCount += batch.length;
      setProgress({ done: doneCount, total: selectedFiles.length });
    }

    setProgress(null);

    if (failed.length === 0) {
      setSuccessMessage(`${succeeded}개 이미지를 업로드했어요.`);
      setSubType("");
      setGroupName("");
      clearSelection();
    } else if (succeeded === 0) {
      setError(
        `업로드에 모두 실패했어요 — ${failed.map((f) => `${f.name} (${f.reason})`).join(", ")}`
      );
    } else {
      setSuccessMessage(`${succeeded}개 성공`);
      setError(
        `${failed.length}개 실패 — ${failed.map((f) => `${f.name} (${f.reason})`).join(", ")}`
      );
    }
  }

  return (
    <form
      id="upload-form"
      onSubmit={handleFormSubmit}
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
          value={groupName}
          onChange={(e) => setGroupName(e.target.value)}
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
            여러 장을 한 번에 선택할 수 있어요 (장당 최대 {formatMB(MAX_BATCH_BYTES)}MB)
          </span>
        </label>
        <input
          id="file-input"
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={(e) => handleFilesChange(e.target.files)}
          className="hidden"
        />
        {selectedFiles.length > 0 && (
          <p className="mt-2 flex items-start gap-2 text-sm text-neutral-600">
            <span>
              {selectedFiles.length}개 선택됨 —{" "}
              {selectedFiles.map((f) => f.name).join(", ")}
            </span>
            <button
              type="button"
              onClick={clearSelection}
              className="shrink-0 text-neutral-400 underline hover:text-neutral-600"
            >
              선택 취소
            </button>
          </p>
        )}
        <p className="mt-1 text-xs text-neutral-400">
          제목은 파일명(확장자 제외)으로 자동 등록돼요. 여러 장은 순서대로 나눠서 업로드돼요.
        </p>
      </div>

      {progress && (
        <p className="text-sm text-neutral-600" role="status">
          {progress.done} / {progress.total} 업로드 중...
        </p>
      )}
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
        {isPending ? `업로드 중... (${progress?.done}/${progress?.total})` : "업로드"}
      </button>
    </form>
  );
}
