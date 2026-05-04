import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

export const runtime = "nodejs";
export const maxDuration = 60;

type Pair = {
  word: string;
  reading?: string;
  meaning: string;
};

type GeminiPairsResponse = {
  pairs: Array<Pair>;
};

function getEnv(name: string) {
  const v = process.env[name];
  if (!v) throw new Error(`環境変数 ${name} が設定されていません。`);
  return v;
}

function extractFirstJsonObject(text: string): string {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) {
    throw new Error("Geminiの返答からJSONを取得できませんでした。");
  }
  return text.slice(start, end + 1);
}

function normalizePairs(input: unknown) {
  const obj = input as Partial<GeminiPairsResponse>;
  const pairs = Array.isArray(obj?.pairs) ? obj.pairs : [];
  return pairs
    .map((p) => ({
      word: typeof (p as { word?: unknown })?.word === "string"
        ? (p as { word: string }).word.trim()
        : "",
      reading: typeof (p as { reading?: unknown })?.reading === "string"
        ? (p as { reading: string }).reading.trim()
        : undefined,
      meaning:
        typeof (p as { meaning?: unknown })?.meaning === "string"
          ? (p as { meaning: string }).meaning.trim()
          : "",
    }))
    .filter((p) => p.word || p.meaning || p.reading);
}

export async function POST(req: Request) {
  try {
    console.log(
      "[extract] process.env.GEMINI_API_KEY =",
      process.env.GEMINI_API_KEY,
    );
    getEnv("GEMINI_API_KEY");
    const form = await req.formData();
    const file = form.get("file");
    const type = form.get("type") as string || "english";

    let promptText = "";
    if (type === "kanji") {
      promptText = `この画像は漢字の単語帳のページです。
画像内に含まれる漢字と読み、意味のペアをすべて抽出してください。
結果は必ず以下のJSON形式のみで返してください。
他の文章は一切含めないでください。
{"pairs": [{"word": "漢字", "reading": "読み", "meaning": "意味"}]}`;
    } else if (type === "kobun") {
      promptText = `この画像は古文単語の単語帳のページです。
画像内に含まれる古文単語と読み、現代語訳のペアをすべて抽出してください。
結果は必ず以下のJSON形式のみで返してください。
他の文章は一切含めないでください。
{"pairs": [{"word": "古文単語", "reading": "読み", "meaning": "現代語訳"}]}`;
    } else {
      promptText = `この画像は単語帳のページです。
画像内に含まれる単語と意味のペアをすべて抽出してください。
結果は必ず以下のJSON形式のみで返してください。
他の文章は一切含めないでください。
{"pairs": [{"word": "単語", "meaning": "意味"}]}`;
    }

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "PDFファイルが見つかりませんでした。" },
        { status: 400 },
      );
    }

    const pdfArrayBuffer = await file.arrayBuffer();
    const base64PdfData = Buffer.from(pdfArrayBuffer).toString("base64");

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY ?? "");
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const result = await model.generateContent([
      {
        inlineData: {
          mimeType: "application/pdf",
          data: base64PdfData,
        },
      },
      {
        text: promptText,
      },
    ]);

    const text = result.response.text();
    const jsonText = extractFirstJsonObject(text);
    const parsed = JSON.parse(jsonText) as GeminiPairsResponse;
    const pairs = normalizePairs(parsed);

    const rows = pairs.map((p, idx) => ({
      no: idx + 1,
      word: p.word,
      reading: p.reading,
      meaning: p.meaning,
    }));

    return NextResponse.json({ rows });
  } catch (e) {
    const message =
      e instanceof Error ? e.message : "サーバー処理に失敗しました。";
    return new NextResponse(message, { status: 500 });
  }
}
