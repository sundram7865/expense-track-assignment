import request from 'supertest';
import { createApp } from '../src/app';
import { ExpenseStore } from '../src/models/expenseStore';

describe('Expense API Endpoints', () => {
  let app: ReturnType<typeof createApp>;
  let store: ExpenseStore;
  let createdExpenseId: string;

  const validExpense = {
    title: 'Groceries',
    amount: 50.25,
    category: 'Food',
    date: '2024-01-15T10:00:00.000Z',
  };

  beforeEach(() => {
    // Create fresh store and app for each test
    store = new ExpenseStore();
    app = createApp(store);
  });

  describe('POST /api/expenses', () => {
    it('should create an expense with valid data', async () => {
      const res = await request(app)
        .post('/api/expenses')
        .send(validExpense)
        .expect(201);

      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('id');
      expect(res.body.data.title).toBe(validExpense.title);
      expect(res.body.data.amount).toBe(50.25);
      
      createdExpenseId = res.body.data.id;
    });

    it('should return 400 for missing title', async () => {
      const res = await request(app)
        .post('/api/expenses')
        .send({ ...validExpense, title: '' })
        .expect(400);

      expect(res.body.success).toBe(false);
      expect(res.body.details).toBeDefined();
    });

    it('should return 400 for negative amount', async () => {
      const res = await request(app)
        .post('/api/expenses')
        .send({ ...validExpense, amount: -10 })
        .expect(400);

      expect(res.body.success).toBe(false);
    });

    it('should return 400 for invalid date', async () => {
      const res = await request(app)
        .post('/api/expenses')
        .send({ ...validExpense, date: 'not-a-date' })
        .expect(400);

      expect(res.body.success).toBe(false);
    });

    it('should round amount to 2 decimal places', async () => {
      const res = await request(app)
        .post('/api/expenses')
        .send({ ...validExpense, amount: 50.256 })
        .expect(201);

      expect(res.body.data.amount).toBe(50.26);
    });
  });

  describe('GET /api/expenses', () => {
    it('should return empty array when no expenses', async () => {
      const res = await request(app)
        .get('/api/expenses')
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data).toEqual([]);
      expect(res.body.count).toBe(0);
    });

    it('should return all expenses', async () => {
      // Add an expense first
      await request(app)
        .post('/api/expenses')
        .send(validExpense);

      const res = await request(app)
        .get('/api/expenses')
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBe(1);
      expect(res.body.count).toBe(1);
    });
  });

  describe('GET /api/expenses/category', () => {
    beforeEach(async () => {
      await request(app)
        .post('/api/expenses')
        .send(validExpense);
      
      await request(app)
        .post('/api/expenses')
        .send({ ...validExpense, category: 'Travel', title: 'Flight' });
    });

    it('should filter expenses by category', async () => {
      const res = await request(app)
        .get('/api/expenses/category?category=Food')
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].category).toBe('Food');
    });

    it('should return 400 for missing category parameter', async () => {
      const res = await request(app)
        .get('/api/expenses/category')
        .expect(400);

      expect(res.body.success).toBe(false);
    });

    it('should handle case-insensitive category search', async () => {
      const res = await request(app)
        .get('/api/expenses/category?category=food')
        .expect(200);

      expect(res.body.data).toHaveLength(1);
    });
  });

  describe('GET /api/expenses/total', () => {
    beforeEach(async () => {
      await request(app)
        .post('/api/expenses')
        .send(validExpense);
      
      await request(app)
        .post('/api/expenses')
        .send({ ...validExpense, amount: 75.50, category: 'Travel', title: 'Hotel' });
    });

    it('should return overall total expenses', async () => {
      const res = await request(app)
        .get('/api/expenses/total')
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.total).toBe(125.75);
      expect(res.body.data.byCategory).toEqual({
        Food: 50.25,
        Travel: 75.50,
      });
    });

    it('should return total for specific category', async () => {
      const res = await request(app)
        .get('/api/expenses/total?category=Food')
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.category).toBe('Food');
      expect(res.body.data.total).toBe(50.25);
    });

    it('should return 0 for non-existent category', async () => {
      const res = await request(app)
        .get('/api/expenses/total?category=Entertainment')
        .expect(200);

      expect(res.body.data.total).toBe(0);
    });
  });

  describe('GET /api/expenses/search', () => {
    beforeEach(async () => {
      await request(app)
        .post('/api/expenses')
        .send(validExpense);
      
      await request(app)
        .post('/api/expenses')
        .send({ ...validExpense, title: 'Restaurant dinner', category: 'Food' });
    });

    it('should search expenses by title', async () => {
      const res = await request(app)
        .get('/api/expenses/search?q=groc')
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].title).toBe('Groceries');
    });

    it('should search expenses by category', async () => {
      const res = await request(app)
        .get('/api/expenses/search?q=Food')
        .expect(200);

      expect(res.body.data).toHaveLength(2);
    });

    it('should return 400 for missing query', async () => {
      const res = await request(app)
        .get('/api/expenses/search')
        .expect(400);

      expect(res.body.success).toBe(false);
    });
  });

  describe('DELETE /api/expenses/:id', () => {
    beforeEach(async () => {
      const res = await request(app)
        .post('/api/expenses')
        .send(validExpense);
      
      createdExpenseId = res.body.data.id;
    });

    it('should delete an existing expense', async () => {
      const res = await request(app)
        .delete(`/api/expenses/${createdExpenseId}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.deletedExpense.id).toBe(createdExpenseId);

      // Verify it's actually deleted
      const getRes = await request(app)
        .get('/api/expenses')
        .expect(200);
      
      expect(getRes.body.data).toHaveLength(0);
    });

    it('should return 404 for non-existent expense', async () => {
      const res = await request(app)
        .delete('/api/expenses/non-existent-id')
        .expect(404);

      expect(res.body.success).toBe(false);
    });
  });

  describe('GET /health', () => {
    it('should return health status', async () => {
      const res = await request(app)
        .get('/health')
        .expect(200);

      expect(res.body.status).toBe('ok');
      expect(res.body.timestamp).toBeDefined();
      expect(res.body.uptime).toBeDefined();
    });
  });

  describe('Error handling', () => {
    it('should handle invalid JSON body', async () => {
      const res = await request(app)
        .post('/api/expenses')
        .set('Content-Type', 'application/json')
        .send('invalid json{')
        .expect(400);

      expect(res.body.success).toBe(false);
    });

    it('should return 404 for unknown routes', async () => {
      const res = await request(app)
        .get('/api/unknown-route')
        .expect(404);

      expect(res.body.success).toBe(false);
      expect(res.body.error).toBe('Route not found');
    });
  });
});