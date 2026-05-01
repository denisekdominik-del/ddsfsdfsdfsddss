import { NextRequest, NextResponse } from "next/server";
import { parseTrading212CSV, buildPDFAIPrompt } from "@/lib/parsers";
import { claudeJSON } from "@/lib/claude";
import type { Portfolio } from "@/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "file required" }, { status: 400 });
    }
    const name = file.name.toLowerCase();
    const isCSV = name.endsWith(".csv") || file.type === "text/csv";
    const isPDF = name.endsWith(".pdf") || file.type === "application/pdf";

    if (isCSV) {
      const text = await file.text();
      const portfolio = parseTrading212CSV(text);
      return NextResponse.json({ portfolio });
    }

    if (isPDF) {
      // Dynamic import — pdf-parse pulls in test fixtures at the top level
      // which break Next's bundling unless we lazy-load.
      const pdfParse = (await import("pdf-parse")).default;
      const buffer = Buffer.from(await file.arrayBuffer());
      let text = "";
      try {
        const out = await pdfParse(buffer);
        text = out.text ?? "";
      } catch (e) {
        console.error("pdf parse failure", e);
      }
      if (!text.trim()) {
        return NextResponse.json(
          { error: "Could not extract text from PDF" },
          { status: 422 }
        );
      }
      try {
        const portfolio = await claudeJSON<Portfolio>(
          "You are a precise financial document parser. Output JSON only.",
          buildPDFAIPrompt(text),
          2000
        );
        return NextResponse.json({
          portfolio: {
            ...portfolio,
            uploadedAt: new Date().toISOString(),
          },
        });
      } catch (e) {
        console.error("claude pdf parse fail", e);
        return NextResponse.json(
          { error: "AI parsing failed. Try CSV export instead." },
          { status: 500 }
        );
      }
    }

    return NextResponse.json(
      { error: "Unsupported file type. Upload CSV or PDF." },
      { status: 415 }
    );
  } catch (e) {
    console.error("parse-portfolio error", e);
    return NextResponse.json({ error: "failed" }, { status: 500 });
  }
}
