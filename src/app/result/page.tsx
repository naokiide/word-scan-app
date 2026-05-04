"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import * as XLSX from "xlsx";
import { WordRow, WordTable } from "@/components/WordTable";

export default function ResultPage() {
  const router = useRouter();
  const [rows, setRows] = useState<WordRow[]>([]);
  const [listType, setListType] = useState<string>("english");

  useEffect(() => {
    const type = sessionStorage.getItem("listType") || "english";
    setListType(type);

    const raw = sessionStorage.getItem("wordRows");
    if (!raw) {
      router.replace("/");
      return;
    }
    try {
      const parsed = JSON.parse(raw) as WordRow[];
      setRows(Array.isArray(parsed) ? parsed : []);
    } catch {
      router.replace("/");
    }
  }, [router]);

  const canDownload = rows.length > 0;
  const filename = useMemo(() => "wordlist.xlsx", []);

  const download = () => {
    const isKanjiOrKobun = listType === "kanji" || listType === "kobun";
    
    let headerRow = ["No.", "単語", "意味"];
    if (listType === "kanji") headerRow = ["No.", "漢字", "読み", "意味"];
    else if (listType === "kobun") headerRow = ["No.", "古文単語", "読み", "現代語訳"];

    const sheetRows = [
      headerRow,
      ...rows.map((r) => isKanjiOrKobun 
        ? [r.no, r.word ?? "", r.reading ?? "", r.meaning ?? ""]
        : [r.no, r.word ?? "", r.meaning ?? ""]
      ),
    ];

    const ws = XLSX.utils.aoa_to_sheet(sheetRows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Wordlist");

    const data = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    const blob = new Blob([data], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
     <div className="min-h-screen bg-zinc-50">
       <main className="mx-auto w-full max-w-5xl px-4 py-10">
         <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
           <div>
             <h1 className="text-xl font-semibold tracking-tight text-zinc-900 sm:text-2xl">
               抽出結果プレビュー
             </h1>
             <p className="mt-1 text-sm text-zinc-600">
               誤認識があれば、表を直接編集してからExcelをダウンロードしてください。
             </p>
           </div>
           <div className="flex gap-2">
             <button
               type="button"
               onClick={() => router.push("/")}
               className="h-10 rounded-xl border border-zinc-200 bg-white px-4 text-sm font-medium text-zinc-800 hover:bg-zinc-50"
             >
               もう一度アップロード
             </button>
             <button
               type="button"
               onClick={download}
               disabled={!canDownload}
               className={[
                 "h-10 rounded-xl px-4 text-sm font-semibold",
                 canDownload
                   ? "bg-zinc-900 text-white hover:bg-zinc-800"
                   : "cursor-not-allowed bg-zinc-200 text-zinc-500",
               ].join(" ")}
             >
               Excelダウンロード
             </button>
           </div>
         </div>

         <div className="mt-6">
           <WordTable rows={rows} onChange={setRows} listType={listType} />
         </div>
       </main>
     </div>
  );
 }
