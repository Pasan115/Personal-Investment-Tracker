import type { InvestmentData } from './types'
export const emptyData = (): InvestmentData => ({ schemaVersion: 1, lastUpdated: new Date().toISOString(), settings: { currency: 'LKR', buyChargePercent: 0.3, sellChargePercent: 0.3, dateFormat: 'DD MMM YYYY', theme: 'light' }, transactions: [], prices: {}, watchlist: [] })
export const demoData = (): InvestmentData => ({ ...emptyData(), transactions: [
  { id:'deposit-1',type:'DEPOSIT',date:'2026-01-02',amount:500000,notes:'Opening capital' },
  { id:'buy-1',type:'BUY',date:'2026-01-05',symbol:'JKH',company:'John Keells Holdings PLC',quantity:1000,price:20.2,charge:60.6,amount:20260.6 },
  { id:'buy-2',type:'BUY',date:'2026-02-12',symbol:'CIC',company:'CIC Holdings PLC',quantity:600,price:78,charge:140.4,amount:46940.4 },
  { id:'div-1',type:'DIVIDEND',date:'2026-04-10',symbol:'JKH',company:'John Keells Holdings PLC',quantity:1000,price:0.5,amount:500,notes:'Interim dividend' }
], prices: { JKH:[{date:'2026-11-28',price:23.4}], CIC:[{date:'2026-11-28',price:82.25}] }, watchlist:[{id:'w1',symbol:'COMB',company:'Commercial Bank PLC',currentPrice:142,buyTarget:138,sellTarget:165,notes:'Accumulate below target'}] })
