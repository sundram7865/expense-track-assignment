import express, { Application } from 'express';
import { ExpenseStore, getStore } from './models/expenseStore';
import { createExpenseRoutes } from './routes/expenseRoutes';
import { errorHandler } from './middleware/errorHandler';

export function createApp(store?: ExpenseStore): Application {
  const app = express();

  // Middleware
  app.use(express.json());

  // Initialize store
  const expenseStore = store || getStore();

  // Routes
  app.use('/api', createExpenseRoutes(expenseStore));

  // Health check
  app.get('/health', (_req, res) => {
    res.json({ 
      status: 'ok', 
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    });
  });

 
  app.use((_req, res) => {
    res.status(404).json({
      success: false,
      error: 'Route not found',
    });
  });

 
  app.use(errorHandler);

  return app;
}