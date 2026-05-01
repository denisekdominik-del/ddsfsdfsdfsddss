export interface Position {
  ticker: string;
  name: string;
  quantity: number;
  avgBuyPrice: number;
  currency: string;
  isin?: string;
  buyDate?: string;
  sector?: string;
}

export interface Portfolio {
  positions: Position[];
  cashBalance: number;
  baseCurrency: "CZK" | "EUR" | "USD";
  uploadedAt: string;
}

export interface Quote {
  ticker: string;
  price: number;
  currency: string;
  dayChange: number;
  dayChangePercent: number;
  previousClose: number;
  marketState?: string;
  longName?: string;
  exchangeName?: string;
}

export interface HistoryPoint {
  date: string;
  close: number;
}

export interface NewsItem {
  id: string;
  title: string;
  summary?: string;
  url: string;
  source: string;
  publishedAt: string;
  tickers: string[];
  sentiment?: "positive" | "neutral" | "negative";
  whyItMatters?: string;
}

export interface AISuggestion {
  type: "trim" | "add" | "hold" | "sell";
  ticker: string;
  reason: string;
}

export interface AIInsights {
  healthScore: string;
  healthScoreReason: string;
  riskAnalysis: {
    concentrationRisk: string;
    sectorExposure: string;
    currencyRisk: string;
  };
  suggestions: AISuggestion[];
  nextSteps: string[];
  diversificationScore: number;
}

export interface PositionThesis {
  recommendation: "buy_more" | "hold" | "trim" | "sell";
  confidence: "low" | "medium" | "high";
  thesis: string;
  bullCase: string[];
  bearCase: string[];
  catalysts: string[];
}

export type AlertCondition =
  | { type: "above"; value: number }
  | { type: "below"; value: number }
  | { type: "movePct"; value: number };

export interface WatchlistItem {
  ticker: string;
  name?: string;
  addedAt: string;
  alerts: AlertCondition[];
  lastTriggered?: string;
}
