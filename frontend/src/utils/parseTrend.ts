export interface ParsedTrend {
  value: number;
  format: 'percent' | 'currency';
  currency?: string;
  decimals: number;
}

const CURRENCY_BY_SYMBOL: Record<string, string> = { $: 'USD', '€': 'EUR', '£': 'GBP' };

const TREND_PATTERN = /^([+\-−]?)\s*([^\d\s+\-−.,]*)\s*(\d[\d,]*(?:\.\d+)?)\s*(%?)/;

/**
 * Turns display strings such as "+$3,500", "−1.25%" or "+$14,230 today" into props for TrendValue.
 * Returns null when the text has no number or an unknown currency symbol, so the caller can show the original text.
 */
export function parseTrend(text?: string | null): ParsedTrend | null {
  const match = text?.trim().match(TREND_PATTERN);
  if (!match) return null;

  const [, sign, symbol, digits, percentSign] = match;
  const magnitude = Number(digits.replaceAll(',', ''));
  if (!Number.isFinite(magnitude)) return null;

  const value = sign === '' || sign === '+' ? magnitude : -magnitude;
  const decimals = digits.includes('.') ? (digits.split('.')[1]?.length ?? 0) : 0;

  if (percentSign) return { value, format: 'percent', decimals };

  const currency: string | undefined = CURRENCY_BY_SYMBOL[symbol];
  if (!currency) return null;
  return { value, format: 'currency', currency, decimals };
}
