import { describe, expect, it } from 'vitest'
import { fifoCost, holdings, latestPrice, totals, validateData } from './calculations'
import { emptyData } from './demo'

describe('financial calculations', () => {
  it('uses FIFO cost including buy charges', () => {
    const data = emptyData()
    data.transactions = [
      { id: 'b1', type: 'BUY', date: '2026-01-01', symbol: 'ABC', company: 'ABC PLC', quantity: 10, price: 100, charge: 10, amount: 1010 },
      { id: 'b2', type: 'BUY', date: '2026-02-01', symbol: 'ABC', company: 'ABC PLC', quantity: 10, price: 120, charge: 12, amount: 1212 },
      { id: 's1', type: 'SELL', date: '2026-03-01', symbol: 'ABC', company: 'ABC PLC', quantity: 5, price: 140, charge: 7, amount: 693, allocatedCost: 505 }
    ]
    // The first 5-share sale consumed half of the first lot; the next FIFO sale
    // therefore receives the remaining five shares at LKR 101 each.
    expect(fifoCost(data.transactions, 'ABC', 5)).toBe(505)
    expect(holdings(data)[0].cost).toBe(1717)
    expect(totals(data).realized).toBe(188)
  })
  it('validates the expected JSON schema', () => {
    expect(validateData(emptyData())).toBe(true)
    expect(validateData({ schemaVersion: 2 })).toBe(false)
  })
  it('displays the newest price when several updates share a date', () => {
    const data = emptyData()
    data.prices.ACME = [
      { date: '2026-12-03', price: 4.4, source: 'cse' },
      { date: '2026-12-03', price: 4.7, source: 'cse' },
      { date: '2026-12-03T10:30:00.000Z', price: 4.9, source: 'cse' }
    ]
    expect(latestPrice(data, 'ACME')).toBe(4.9)
    data.prices.ACME.pop()
    expect(latestPrice(data, 'ACME')).toBe(4.7)
  })
})
