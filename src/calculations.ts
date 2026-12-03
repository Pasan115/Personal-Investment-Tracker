import Decimal from 'decimal.js'
import type { Holding, InvestmentData, Totals, Transaction } from './types'

const d = (n: number | undefined) => new Decimal(n || 0)
const n = (x: Decimal) => x.toDecimalPlaces(2).toNumber()
export const money = (value: number) => new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR', minimumFractionDigits: 2 }).format(value)

export function latestPriceRecord(data: InvestmentData, symbol: string) {
  const records = data.prices[symbol] || []
  // Older files store only YYYY-MM-DD. Within the same day, later array entries
  // are newer; ISO timestamps in new records preserve the time as well.
  return records.reduce<(typeof records)[number] | undefined>((latest, record) =>
    !latest || record.date >= latest.date ? record : latest, undefined)
}
export function latestPrice(data: InvestmentData, symbol: string) { return latestPriceRecord(data, symbol)?.price }

export function fifoCost(transactions: Transaction[], symbol: string, sellQuantity: number, before?: string) {
  const lots: { qty: Decimal; unit: Decimal }[] = []
  transactions.filter(t => t.symbol === symbol && (!before || t.date <= before)).sort((a,b) => a.date.localeCompare(b.date)).forEach(t => {
    if (t.type === 'BUY') lots.push({ qty: d(t.quantity), unit: d(t.amount).div(t.quantity || 1) })
    if (t.type === 'SELL') {
      let remaining = d(t.quantity)
      for (const lot of lots) { const use = Decimal.min(remaining, lot.qty); lot.qty = lot.qty.minus(use); remaining = remaining.minus(use); if (remaining.isZero()) break }
    }
  })
  let remaining = d(sellQuantity), cost = new Decimal(0)
  for (const lot of lots) { const use = Decimal.min(remaining, lot.qty); cost = cost.plus(use.times(lot.unit)); remaining = remaining.minus(use); if (remaining.isZero()) break }
  return n(cost)
}

export function holdings(data: InvestmentData): Holding[] {
  const map = new Map<string, { company: string; qty: Decimal; cost: Decimal }>()
  for (const t of data.transactions.slice().sort((a,b) => a.date.localeCompare(b.date))) {
    if (!t.symbol) continue
    const h = map.get(t.symbol) || { company: t.company || t.symbol, qty: d(0), cost: d(0) }
    if (t.type === 'BUY') { h.qty = h.qty.plus(t.quantity || 0); h.cost = h.cost.plus(t.amount) }
    if (t.type === 'SELL') { h.qty = h.qty.minus(t.quantity || 0); h.cost = h.cost.minus(t.allocatedCost || 0) }
    map.set(t.symbol, h)
  }
  return [...map.entries()].filter(([, h]) => h.qty.gt(0)).map(([symbol, h]) => {
    const price = latestPrice(data, symbol), marketValue = price === undefined ? undefined : n(h.qty.times(price))
    return { symbol, company: h.company, quantity: h.qty.toNumber(), cost: n(h.cost), avgCost: n(h.cost.div(h.qty)), price, marketValue, unrealized: marketValue === undefined ? undefined : n(d(marketValue).minus(h.cost)) }
  })
}

export function totals(data: InvestmentData): Totals {
  let deposits=d(0), withdrawals=d(0), purchases=d(0), sales=d(0), dividends=d(0), expenses=d(0), charges=d(0), realized=d(0)
  for (const t of data.transactions) {
    if (t.type === 'DEPOSIT') deposits=deposits.plus(t.amount)
    if (t.type === 'WITHDRAWAL') withdrawals=withdrawals.plus(t.amount)
    if (t.type === 'BUY') { purchases=purchases.plus(t.amount); charges=charges.plus(t.charge || 0) }
    if (t.type === 'SELL') { sales=sales.plus(t.amount); charges=charges.plus(t.charge || 0); realized=realized.plus(d(t.amount).minus(t.allocatedCost || 0)) }
    if (t.type === 'DIVIDEND') dividends=dividends.plus(t.amount)
    if (t.type === 'EXPENSE') expenses=expenses.plus(t.amount)
  }
  const hs=holdings(data), marketValue=hs.reduce((sum,h) => sum.plus(h.marketValue || 0), d(0)), unrealized=hs.reduce((sum,h) => sum.plus(h.unrealized || 0), d(0))
  const cash=deposits.plus(sales).plus(dividends).minus(purchases).minus(withdrawals).minus(expenses), accountValue=cash.plus(marketValue), contributed=deposits.minus(withdrawals)
  return { deposits:n(deposits),withdrawals:n(withdrawals),purchases:n(purchases),sales:n(sales),dividends:n(dividends),expenses:n(expenses),charges:n(charges),cash:n(cash),marketValue:n(marketValue),realized:n(realized),unrealized:n(unrealized),accountValue:n(accountValue),contributed:n(contributed),net:n(accountValue.minus(contributed)) }
}

export function validateData(value: unknown): value is InvestmentData { const v=value as InvestmentData; return !!v && v.schemaVersion === 1 && Array.isArray(v.transactions) && !!v.settings && !!v.prices && Array.isArray(v.watchlist) }
