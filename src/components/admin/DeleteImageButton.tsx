"use client";

import { useState, useTransition } from "react";
import { deleteImage } from "@/app/admin/actions";

export default function DeleteImageButton({
  id,
  title,
  imageUrl,
}: {
  id: string;
  title: string;
  imageUrl: string;
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleClick() {
    if (!confirm(`"${title}" 이미지를 삭제할까요? 되돌릴 수 없어요.`)) return;
    setError(null);
    startTransition(async () => {
      try {
        await deleteImage(id, imageUrl);
      } catch {
        setError("삭제에 실패했어요. 다시 시도해주세요.");
      }
    });
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={handleClick}
        disabled={isPending}
        className="rounded-full border border-red-200 px-3 py-1.5 text-xs text-red-600 hover:bg-red-50 disabled:opacity-50"
      >
        {isPending ? "삭제 중..." : "삭제"}
      </button>
      {error && (
        <p className="text-xs text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
