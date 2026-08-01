export interface Expense {
  id: string;
  title: string;
  amount: number;
  category: string;
  date: string; 
}

export interface CreateExpenseDTO {
  title: string;
  amount: number;
  category: string;
  date: string;
}

export interface ExpenseSummary {
  total: number;
  byCategory: Record<string, number>;
}

export interface APIResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  details?: string[];
}