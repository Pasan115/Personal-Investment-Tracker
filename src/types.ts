export type TransactionType = 'BUY' | 'SELL' | 'DEPOSIT' | 'WITHDRAWAL' | 'DIVIDEND' | 'EXPENSE'

export interface Transaction {
  id: string; type: TransactionType; date: string; symbol?: string; company?: string;
  quantity?: number; price?: number; charge?: number; amount: number; notes?: string;
  allocatedCost?: number; correctedFrom?: string
}
export interface PriceRecord { date: string; price: number; source?: 'manual' | 'cse'; tradedAt?: string }
export interface WatchItem { id: string; symbol: string; company: string; currentPrice?: number; buyTarget?: number; sellTarget?: number; notes?: string }
export interface Settings { currency: string; buyChargePercent: number; sellChargePercent: number; dateFormat: string; theme: 'light' | 'dark' }
export interface ReportedSaleRecord { id: string; symbol: string; company: string; reportedDate?: string | null; quantity: number; price: number; grossAmount: number; reportedProfitLoss: number; status: 'NEEDS_REVIEW'; notes?: string }
export interface InvestmentData {
  schemaVersion: 1; lastUpdated: string; settings: Settings; transactions: Transaction[];
  prices: Record<string, PriceRecord[]>; watchlist: WatchItem[]; backups?: InvestmentData[]; unresolvedSaleRecords?: ReportedSaleRecord[]
}
export interface Holding { symbol: string; company: string; quantity: number; cost: number; avgCost: number; price?: number; marketValue?: number; unrealized?: number }
export interface Totals { deposits: number; withdrawals: number; purchases: number; sales: number; dividends: number; expenses: number; charges: number; cash: number; marketValue: number; realized: number; unrealized: number; accountValue: number; contributed: number; net: number }
