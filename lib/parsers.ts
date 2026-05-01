import Papa from "papaparse";
import type { Portfolio, Position } from "@/types";

type RawRow = Record<string, string>;

const numFromString = (s: string | undefined): number => {
  if (!s) return 0;
  const cleaned = s.replace(/[,\s]/g, "").replace(/[^\d.\-]/g, "");
  const n = parseFloat(cleaned);
  return Number.isFinite(n) ? n : 0;
};

const lower = (k: string) => k.toLowerCase().replace(/[^a-z0-9]/g, "");

function pick(row: RawRow, candidates: string[]): string | undefined {
  const keys = Object.keys(row);
  const map = new Map(keys.map((k) => [lower(k), k]));
  for (const c of candidates) {
    const k = map.get(lower(c));
    if (k && row[k] !== undefined && row[k] !== "") return row[k];
  }
  return undefined;
}

/**
 * Reconstruct holdings from a Trading 212 CSV transaction history.
 * Aggregates buys/sells per ISIN/ticker, computing weighted-avg buy price.
 */
export function parseTrading212CSV(csvText: string): Portfolio {
  const parsed = Papa.parse<RawRow>(csvText, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h) => h.trim(),
  });

  const rows = parsed.data;
  const map = new Map<string, Position & { totalCost: number }>();
  let cashBalance = 0;
  let baseCurrency: Portfolio["baseCurrency"] = "USD";

  for (const row of rows) {
    const action = (pick(row, ["Action"]) || "").toLowerCase();
    const ticker = (pick(row, ["Ticker"]) || "").toUpperCase();
    const isin = pick(row, ["ISIN"]);
    const name = pick(row, ["Name"]) || ticker;
    const shares = numFromString(pick(row, ["No. of shares", "Shares", "Quantity"]));
    const price = numFromString(
      pick(row, ["Price / share", "Price", "Price per share"])
    );
    const total = numFromString(pick(row, ["Total"]));
    const currency =
      pick(row, ["Currency (Price / share)", "Currency", "Currency (Total)"]) ||
      "USD";
    const time = pick(row, ["Time", "Date"]);

    if (currency && (currency === "CZK" || currency === "EUR" || currency === "USD")) {
      baseCurrency = currency as Portfolio["baseCurrency"];
    }

    if (action.includes("deposit")) {
      cashBalance += total;
      continue;
    }
    if (action.includes("withdraw")) {
      cashBalance -= total;
      continue;
    }
    if (action.includes("interest") || action.includes("dividend")) {
      cashBalance += total;
      continue;
    }

    const isBuy = action.includes("buy");
    const isSell = action.includes("sell");
    if (!isBuy && !isSell) continue;
    if (!ticker && !isin) continue;

    const key = ticker || isin || name;
    const existing = map.get(key);

    if (isBuy) {
      if (existing) {
        const newQty = existing.quantity + shares;
        const newTotalCost = existing.totalCost + shares * price;
        existing.quantity = newQty;
        existing.totalCost = newTotalCost;
        existing.avgBuyPrice = newQty > 0 ? newTotalCost / newQty : 0;
      } else {
        map.set(key, {
          ticker: ticker || (isin ?? name),
          name,
          isin,
          quantity: shares,
          avgBuyPrice: price,
          totalCost: shares * price,
          currency,
          buyDate: time,
        });
      }
      cashBalance -= total;
    } else if (isSell) {
      if (existing) {
        const newQty = existing.quantity - shares;
        if (newQty <= 1e-9) {
          map.delete(key);
        } else {
          // Keep avg buy price unchanged on sells (cost-basis reduction is share-weighted)
          existing.totalCost = existing.avgBuyPrice * newQty;
          existing.quantity = newQty;
        }
      }
      cashBalance += total;
    }
  }

  const positions: Position[] = Array.from(map.values())
    .filter((p) => p.quantity > 1e-9)
    .map(({ totalCost, ...rest }) => rest);

  return {
    positions,
    cashBalance: Math.max(0, Number(cashBalance.toFixed(2))),
    baseCurrency,
    uploadedAt: new Date().toISOString(),
  };
}

/**
 * If we have a list of unstructured PDF lines, ask Claude to convert them to JSON.
 */
export function buildPDFAIPrompt(text: string) {
  return `Parse this brokerage statement text into a JSON object with this exact shape:
{
  "positions": [{ "ticker": string, "name": string, "quantity": number, "avgBuyPrice": number, "currency": string, "isin"?: string }],
  "cashBalance": number,
  "baseCurrency": "CZK" | "EUR" | "USD"
}

Only output JSON, no markdown.

STATEMENT:
${text.slice(0, 12000)}`;
}
