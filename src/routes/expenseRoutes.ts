import { Router } from 'express';
import { ExpenseStore } from '../models/expenseStore';
import {
  addExpense,
  getAllExpenses,
  getExpensesByCategory,
  getTotalExpenses,
  deleteExpense,
  searchExpenses,
} from '../controllers/expenseController';
import { validateExpenseInput, validateIdParam } from '../middleware/validation';

export function createExpenseRoutes(store: ExpenseStore): Router {
  const router = Router();

  // Add an expense
  router.post('/expenses', validateExpenseInput, addExpense(store));

  // View all expenses
  router.get('/expenses', getAllExpenses(store));

  
  router.get('/expenses/search', searchExpenses(store));

  // Filter expenses by category
  router.get('/expenses/category', getExpensesByCategory(store));

  // Calculate total expenses
  router.get('/expenses/total', getTotalExpenses(store));

  // Delete an expense
  router.delete('/expenses/:id', validateIdParam, deleteExpense(store));

  return router;
}