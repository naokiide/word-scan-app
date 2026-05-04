"use client";

import { useCallback, useRef, useState } from "react";

type Props = {
  acceptLabel: string;
  disabled?: boolean;
  onFileSelected: (file: File) => void | Promise<void>;
};

export function UploadZone({ acceptLabel, disabled, onFileSelected }: Props) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const pick = useCallback(() => {
    if (disabled) return;
    inputRef.current?.click();
  }, [disabled]);

  const handleFiles = useCallback(
    async (files: FileList | null) => {
      if (disabled) return;
      const file = files?.[0];
      if (!file) return;
      if (
        file.type !== "application/pdf" &&
        !file.name.toLowerCase().endsWith(".pdf")
      ) {
        return;
      }
      await onFileSelected(file);
    },
    [disabled, onFileSelected],
  );

  return (
    <div className="space-y-3">
      <button
         type="button"
         onClick={pick}
         disabled={disabled}
         onDragEnter={(e) => {
           e.preventDefault();
           e.stopPropagation();
           if (!disabled) setIsDragging(true);
         }}
         onDragOver={(e) => {
           e.preventDefault();
           e.stopPropagation();
           if (!disabled) setIsDragging(true);
         }}
         onDragLeave={(e) => {
           e.preventDefault();
           e.stopPropagation();
           setIsDragging(false);
         }}
         onDrop={(e) => {
           e.preventDefault();
           e.stopPropagation();
           setIsDragging(false);
           void handleFiles(e.dataTransfer.files);
         }}
         className={[
           "flex w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-4 py-10 text-center transition",
           disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer",
           isDragging
             ? "border-zinc-900 bg-zinc-50"
             : "border-zinc-200 bg-white hover:border-zinc-300 hover:bg-zinc-50/40",
         ].join(" ")}
       >
         <div className="text-sm font-medium text-zinc-900">
           ここにPDFをドラッグ＆ドロップ
         </div>
         <div className="text-xs text-zinc-600">またはクリックして選択</div>
         <div className="mt-2 text-[11px] text-zinc-500">対応形式: {acceptLabel}</div>
      </button>

      <input
         ref={inputRef}
         type="file"
         accept="application/pdf,.pdf"
         className="hidden"
         disabled={disabled}
         onChange={(e) => void handleFiles(e.target.files)}
      />
    </div>
  );
}

