// types.ts

export interface CostItem {
  category: string;
  amount: number;
  [key: string]: string | number;
}

export interface MonthlyHistoryItem {
  month: string;
  kwh: number;
  [key: string]: string | number;
}

export interface BillData {
  provider: string;
  issueDate: string;
  dueDate: string;
  totalAmount: number;
  energyTotalAmount: number;
  canoneTv: number;
  consumptionKwh: number;
  previousPeriodKwh?: number;
  comparisonLabel?: string;
  periodStart: string;
  periodEnd: string;
  costBreakdown: CostItem[];
  monthlyHistory?: MonthlyHistoryItem[];
  insights: string[];
}

export enum AppState {
  IDLE = 'IDLE',
  FILE_SELECTED = 'FILE_SELECTED',
  ANALYZING = 'ANALYZING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}