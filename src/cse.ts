export interface CseQuote { symbol: string; price: number; tradedAt?: string }

// Vite proxies this same-origin path in local development, because CSE accepts
// browser requests only from cse.lk itself. `tradeSummary` also covers symbols
// that have not traded in the current session by exposing their latest price.
const CSE_TODAY_PRICE_URL = '/api/cse/tradeSummary'

function numberValue(value: unknown): number | undefined {
  const parsed = typeof value === 'number' ? value : typeof value === 'string' ? Number(value.replace(/,/g, '')) : NaN
  return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined
}
function baseSymbol(symbol: unknown): string | undefined {
  if (typeof symbol !== 'string' || !symbol.trim()) return undefined
  return symbol.trim().toUpperCase().split('.')[0]
}

/** Fetches a public CSE daily-price snapshot without sending any portfolio data. */
export async function getLatestCseQuotes(symbols: string[]): Promise<Map<string, CseQuote>> {
  const response = await fetch(`${CSE_TODAY_PRICE_URL}?_=${Date.now()}`, {
    method: 'POST',
    cache: 'no-store',
    headers: { Accept: 'application/json', 'Cache-Control': 'no-cache', 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
    body: 'x=1'
  })
  if (!response.ok) throw new Error(`CSE price service returned ${response.status}.`)
  const payload: unknown = await response.json()
  const root = payload as Record<string, unknown>
  const rows = Array.isArray(payload) ? payload : [root.reqTradeSummery, root.todaySharePrice, root.data].find(Array.isArray)
  if (!Array.isArray(rows)) throw new Error('CSE price service returned an unrecognised response.')
  const wanted = new Set(symbols.map(symbol => symbol.toUpperCase()))
  const quotes = new Map<string, CseQuote>()
  for (const item of rows) {
    const row = item as Record<string, unknown>
    const symbol = baseSymbol(row.symbol ?? row.securityCode)
    const price = numberValue(row.lastTradedPrice ?? row.price ?? row.lastPrice ?? row.closePrice)
    const tradedTime = numberValue(row.lastTradedTime ?? row.tradesTime)
    const tradedAt = tradedTime ? new Date(tradedTime).toISOString() : undefined
    if (symbol && price !== undefined && wanted.has(symbol)) quotes.set(symbol, { symbol, price, tradedAt })
  }
  return quotes
}
