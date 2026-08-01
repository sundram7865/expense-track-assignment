import { ExpenseStore } from '../src/models/expenseStore';
import { Expense } from '../src/types/expense';

describe('ExpenseStore', () => {
  let store: ExpenseStore;
  let sampleExpense: Expense;

  beforeEach(() => {
    store = new ExpenseStore();
    sampleExpense = {
      id: '123',
      title: 'Groceries',
      amount: 50.25,
      category: 'Food',
      date: '2024-01-15T10:00:00.000Z',
    };
  });

  describe('addExpense', () => {
    it('should add an expense successfully', () => {
      const result = store.addExpense(sampleExpense);
      expect(result).toEqual(sampleExpense);
      expect(store.getCount()).toBe(1);
    });

    it('should overwrite expense with same id', () => {
      store.addExpense(sampleExpense);
      const updated = { ...sampleExpense, amount: 75.00 };
      store.addExpense(updated);
      expect(store.getExpense('123')?.amount).toBe(75.00);
    });
  });

  describe('getAllExpenses', () => {
    it('should return empty array when no expenses', () => {
      expect(store.getAllExpenses()).toEqual([]);
    });

    it('should return all expenses sorted by date descending', () => {
      const old = { ...sampleExpense, id: '1', date: '2024-01-01T10:00:00.000Z' };
      const recent = { ...sampleExpense, id: '2', date: '2024-01-20T10:00:00.000Z' };
      store.addExpense(old);
      store.addExpense(recent);
      
      const expenses = store.getAllExpenses();
      expect(expenses[0].id).toBe('2');
      expect(expenses[1].id).toBe('1');
    });
  });

  describe('getExpensesByCategory', () => {
    it('should filter expenses by category case-insensitive', () => {
      store.addExpense(sampleExpense);
      store.addExpense({ ...sampleExpense, id: '456', category: 'Travel' });
      
      const food = store.getExpensesByCategory('FOOD');
      expect(food).toHaveLength(1);
      expect(food[0].id).toBe('123');
    });

    it('should return empty array for non-existent category', () => {
      const result = store.getExpensesByCategory('NonExistent');
      expect(result).toEqual([]);
    });
  });

  describe('getTotalExpenses', () => {
    it('should return zero total when no expenses', () => {
      const summary = store.getTotalExpenses();
      expect(summary.total).toBe(0);
      expect(summary.byCategory).toEqual({});
    });

    it('should calculate totals correctly', () => {
      store.addExpense(sampleExpense);
      store.addExpense({ ...sampleExpense, id: '2', amount: 25.75, category: 'Food' });
      store.addExpense({ ...sampleExpense, id: '3', amount: 100, category: 'Travel' });
      
      const summary = store.getTotalExpenses();
      expect(summary.total).toBe(176);
      expect(summary.byCategory['Food']).toBe(76);
      expect(summary.byCategory['Travel']).toBe(100);
    });
  });

  describe('searchExpenses', () => {
    it('should find expenses by title', () => {
      store.addExpense(sampleExpense);
      store.addExpense({ ...sampleExpense, id: '2', title: 'Restaurant' });
      
      const results = store.searchExpenses('groceries');
      expect(results).toHaveLength(1);
    });

    it('should find expenses by category', () => {
      store.addExpense(sampleExpense);
      
      const results = store.searchExpenses('food');
      expect(results).toHaveLength(1);
    });
  });

  describe('deleteExpense', () => {
    it('should delete existing expense', () => {
      store.addExpense(sampleExpense);
      const result = store.deleteExpense('123');
      expect(result).toBe(true);
      expect(store.getCount()).toBe(0);
    });

    it('should return false for non-existent expense', () => {
      const result = store.deleteExpense('non-existent');
      expect(result).toBe(false);
    });
  });
});