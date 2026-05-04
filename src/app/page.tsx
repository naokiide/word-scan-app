"use client";

import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { UploadZone } from "@/components/UploadZone";

export type ListType = "english" | "kanji" | "kobun" | "other";
type WordRow = { no: number; word: string; reading?: string; meaning: string };

export default function Home() {
  const [listType, setListType] = useState<ListType>("english");
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handlePdf = useCallback(
    async (file: File) => {
      setError(null);
      setIsLoading(true);
      try {
        const form = new FormData();
        form.append("file", file);
        form.append("type", listType);

        const res = await fetch("/api/extract", { method: "POST", body: form });
        if (!res.ok) {
          const text = await res.text();
          throw new Error(text || "抽出に失敗しました。");
        }

        const data = (await res.json()) as { rows: WordRow[] };
        sessionStorage.setItem("wordRows", JSON.stringify(data.rows ?? []));
        sessionStorage.setItem("listType", listType);
        router.push("/result");
      } catch (e) {
        setError(e instanceof Error ? e.message : "抽出に失敗しました。");
      } finally {
        setIsLoading(false);
      }
    },
    [router, listType],
  );

  return (
    <div className="min-h-screen bg-zinc-50">
      <main className="mx-auto w-full max-w-3xl px-4 py-10">
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="space-y-2">
            <h1 className="text-xl font-semibold tracking-tight text-zinc-900 sm:text-2xl">
              単語帳スキャン → Excel変換
            </h1>
            <p className="text-sm leading-6 text-zinc-600">
              スキャンしたPDFをアップロードすると、単語と意味を抽出してExcelとして保存できます。
            </p>
          </div>

          <div className="mt-6 space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-zinc-900">単語帳の種類</label>
              <select
                value={listType}
                onChange={(e) => setListType(e.target.value as ListType)}
                disabled={isLoading}
                className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-2 text-sm text-zinc-800"
              >
                <option value="english">英単語</option>
                <option value="kanji">漢字</option>
                <option value="kobun">古文単語</option>
                <option value="other">その他</option>
              </select>
            </div>

            <UploadZone
              acceptLabel="PDF（.pdf）"
              disabled={isLoading}
              onFileSelected={handlePdf}
            />
          </div>

          <div className="mt-5 space-y-2">
            {isLoading ? (
              <div className="flex items-center gap-3 rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-700">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-zinc-300 border-t-zinc-700" />
                処理中…（ページ数によって数十秒かかる場合があります）
              </div>
            ) : null}

            {error ? (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                {error}
              </div>
            ) : null}
          </div>

          <div className="mt-6 text-xs leading-5 text-zinc-500">
            Gemini APIキーはサーバー側でのみ使用されます（`.env.local` の
            `GEMINI_API_KEY`）。
          </div>
        </div>
      </main>
    </div>
  );
}
