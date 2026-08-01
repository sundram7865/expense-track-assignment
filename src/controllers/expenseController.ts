import { Request, Response, NextFunction } from 'express';
import { ExpenseStore } from '../models/expenseStore';
import { generateId } from '../utils/idGenerator';
import { CreateExpenseDTO, Expense } from '../types/expense';
import { createError } from '../middleware/errorHandler';

export function addExpense(
  store: ExpenseStore
): (req: Request, res: Response, next: NextFunction) => void {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const { title, amount, category, date } = req.body as CreateExpenseDTO;

      const expense: Expense = {
        id: generateId(),
        title,
        amount,
        category,
        date,
      };

      const created = store.addExpense(expense);

      res.status(201).json({
        success: true,
        data: created,
      });
    } catch (error) {
      next(error);
    }
  };
}

export function getAllExpenses(
  store: ExpenseStore
): (req: Request, res: Response, next: NextFunction) => void {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const expenses = store.getAllExpenses();

      res.status(200).json({
        success: true,
        data: expenses,
        count: expenses.length,
      });
    } catch (error) {
      next(error);
    }
  };
}

export function getExpensesByCategory(
  store: ExpenseStore
): (req: Request, res: Response, next: NextFunction) => void {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const { category } = req.query;

      if (!category || typeof category !== 'string') {
        throw createError('Category query parameter is required', 400);
      }

      const expenses = store.getExpensesByCategory(category);

      res.status(200).json({
        success: true,
        data: expenses,
        count: expenses.length,
      });
    } catch (error) {
      next(error);
    }
  };
}

export function getTotalExpenses(
  store: ExpenseStore
): (req: Request, res: Response, next: NextFunction) => void {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const { category } = req.query;

      if (category && typeof category === 'string') {
        const total = store.getTotalByCategory(category);
        res.status(200).json({
          success: true,
          data: {
            category,
            total,
          },
        });
        return;
      }

      const summary = store.getTotalExpenses();
      res.status(200).json({
        success: true,
        data: summary,
      });
    } catch (error) {
      next(error);
    }
  };
}

export function deleteExpense(
  store: ExpenseStore
): (req: Request, res: Response, next: NextFunction) => void {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const { id } = req.params;

      const expense = store.getExpense(id);
      if (!expense) {
        throw createError('Expense not found', 404);
      }

      store.deleteExpense(id);

      res.status(200).json({
        success: true,
        data: {
          message: 'Expense deleted successfully',
          deletedExpense: expense,
        },
      });
    } catch (error) {
      next(error);
    }
  };
}

export function searchExpenses(
  store: ExpenseStore
): (req: Request, res: Response, next: NextFunction) => void {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const { q } = req.query;

      if (!q || typeof q !== 'string') {
        throw createError('Search query parameter "q" is required', 400);
      }

      const results = store.searchExpenses(q);

      res.status(200).json({
        success: true,
        data: results,
        count: results.length,
      });
    } catch (error) {
      next(error);
    }
  };
}