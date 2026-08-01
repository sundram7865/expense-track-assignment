import { Expense, CreateExpenseDTO, ExpenseSummary } from '../types/expense';

export class ExpenseStore {
  private expenses: Map<string, Expense>;

  constructor() {
    this.expenses = new Map<string, Expense>();
  }

  addExpense(expense: Expense): Expense {
    this.expenses.set(expense.id, expense);
    return expense;
  }

  getExpense(id: string): Expense | undefined {
    return this.expenses.get(id);
  }

  getAllExpenses(): Expense[] {
    return Array.from(this.expenses.values()).sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
  }

  getExpensesByCategory(category: string): Expense[] {
    return this.getAllExpenses().filter(
      (expense) => expense.category.toLowerCase() === category.toLowerCase()
    );
  }

  getTotalExpenses(): ExpenseSummary {
    const allExpenses = this.getAllExpenses();
    const byCategory: Record<string, number> = {};

    let total = 0;
    for (const expense of allExpenses) {
      total += expense.amount;
      byCategory[expense.category] = (byCategory[expense.category] || 0) + expense.amount;
    }

    return { total, byCategory };
  }

  getTotalByCategory(category: string): number {
    const categoryExpenses = this.getExpensesByCategory(category);
    return categoryExpenses.reduce((sum, expense) => sum + expense.amount, 0);
  }

  searchExpenses(query: string): Expense[] {
    const searchTerm = query.toLowerCase();
    return this.getAllExpenses().filter(
      (expense) =>
        expense.title.toLowerCase().includes(searchTerm) ||
        expense.category.toLowerCase().includes(searchTerm)
    );
  }

  deleteExpense(id: string): boolean {
    return this.expenses.delete(id);
  }

  deleteAllExpenses(): void {
    this.expenses.clear();
  }

  getCount(): number {
    return this.expenses.size;
  }
}


let storeInstance: ExpenseStore | null = null;

export function getStore(): ExpenseStore {
  if (!storeInstance) {
    storeInstance = new ExpenseStore();
  }
  return storeInstance;
}

export function resetStore(): void {
  storeInstance = new ExpenseStore();
}