import { Request, Response, NextFunction } from 'express';
import { CreateExpenseDTO } from '../types/expense';

export function validateExpenseInput(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const { title, amount, category, date } = req.body as CreateExpenseDTO;

  const errors: string[] = [];

  if (!title || typeof title !== 'string' || title.trim().length === 0) {
    errors.push('Title is required and must be a non-empty string');
  }

  if (title && title.trim().length > 100) {
    errors.push('Title must be less than 100 characters');
  }

  if (amount === undefined || amount === null || typeof amount !== 'number') {
    errors.push('Amount is required and must be a number');
  } else if (amount <= 0) {
    errors.push('Amount must be greater than 0');
  } else if (!Number.isFinite(amount)) {
    errors.push('Amount must be a finite number');
  }

  if (!category || typeof category !== 'string' || category.trim().length === 0) {
    errors.push('Category is required and must be a non-empty string');
  }

  if (category && category.trim().length > 50) {
    errors.push('Category must be less than 50 characters');
  }

  if (!date || typeof date !== 'string' || isNaN(Date.parse(date))) {
    errors.push('Date is required and must be a valid ISO 8601 date string');
  }

  if (errors.length > 0) {
    res.status(400).json({
      success: false,
      error: 'Validation failed',
      details: errors,
    });
    return;
  }


  req.body.title = title.trim();
  req.body.category = category.trim();
  req.body.amount = Math.round(amount * 100) / 100; // Round to 2 decimal places

  next();
}

export function validateIdParam(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const { id } = req.params;

  if (!id || typeof id !== 'string') {
    res.status(400).json({
      success: false,
      error: 'Valid expense ID is required',
    });
    return;
  }

  next();
}