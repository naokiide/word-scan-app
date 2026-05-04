"use client";

import { useMemo } from "react";

export type WordRow = { no: number; word: string; reading?: string; meaning: string };

type Props = {
  rows: WordRow[];
  onChange: (rows: WordRow[]) => void;
  listType?: string;
};

export function WordTable({ rows, onChange, listType = "english" }: Props) {
  const hasRows = rows.length > 0;
  const header = useMemo(() => {
    if (listType === "kanji") return ["No.", "漢字", "読み", "意味"];
    if (listType === "kobun") return ["No.", "古文単語", "読み", "現代語訳"];
    return ["No.", "単語", "意味"];
  }, [listType]);
  const isKanjiOrKobun = listType === "kanji" || listType === "kobun";

  if (!hasRows) {
    return (
      <div className="rounded-2xl border border-zinc-200 bg-white p-6 text-sm text-zinc-700">
        抽出結果がありません。別のPDFでお試しください。
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white">
      <div className="overflow-x-auto">
        <table className="min-w-full border-separate border-spacing-0 text-sm">
          <thead className="bg-zinc-50">
            <tr>
              {header.map((h) => (
                <th
                  key={h}
                  className="sticky top-0 z-10 border-b border-zinc-200 px-3 py-2 text-left font-semibold text-zinc-900"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, idx) => (
              <tr key={r.no} className={idx % 2 ? "bg-white" : "bg-zinc-50/30"}>
                <td className="w-[84px] border-b border-zinc-200 px-3 py-2 align-top text-zinc-700">
                  {r.no}
                </td>
                <EditableCell
                  value={r.word}
                  placeholder={listType === "kanji" ? "漢字" : listType === "kobun" ? "古文単語" : "単語"}
                  onCommit={(v) => {
                    const next = rows.slice();
                    next[idx] = { ...next[idx], word: v };
                    onChange(next);
                  }}
                />
                {isKanjiOrKobun && (
                  <EditableCell
                    value={r.reading || ""}
                    placeholder="読み"
                    onCommit={(v) => {
                      const next = rows.slice();
                      next[idx] = { ...next[idx], reading: v };
                      onChange(next);
                    }}
                  />
                )}
                <EditableCell
                  value={r.meaning}
                  placeholder={listType === "kobun" ? "現代語訳" : "意味"}
                  onCommit={(v) => {
                    const next = rows.slice();
                    next[idx] = { ...next[idx], meaning: v };
                    onChange(next);
                  }}
                />
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="border-t border-zinc-200 bg-white px-4 py-3 text-xs text-zinc-500">
        セルをクリックして編集できます（編集後はクリックアウトで反映）。
      </div>
    </div>
  );
}

 function EditableCell({
   value,
   placeholder,
   onCommit,
 }: {
   value: string;
   placeholder: string;
   onCommit: (next: string) => void;
 }) {
   return (
     <td className="border-b border-zinc-200 px-2 py-2 align-top">
       <input
         defaultValue={value}
         placeholder={placeholder}
         onBlur={(e) => onCommit(e.currentTarget.value)}
         className="w-full rounded-lg border border-transparent bg-transparent px-2 py-1 text-zinc-900 outline-none ring-0 placeholder:text-zinc-400 focus:border-zinc-300 focus:bg-white"
       />
     </td>
   );
 }

