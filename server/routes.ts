import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import {
  insertBudgetSchema,
  insertBudgetCategorySchema,
  insertTransactionSchema,
  insertSavingsGoalSchema,
  insertDebtSchema,
} from "@shared/schema";
import { setupAuth, isAuthenticated } from "./replitAuth";

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup authentication
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Budget routes
  app.get("/api/budgets/:month", isAuthenticated, async (req: any, res) => {
    try {
      const { month } = req.params;
      const userId = req.user.claims.sub;
      let budget = await storage.getBudget(userId, month);
      
      if (!budget) {
        budget = await storage.createBudget({
          userId,
          month,
          plannedIncome: "0",
        });
      }
      
      res.json(budget);
    } catch (error) {
      console.error("Error fetching budget:", error);
      res.status(500).json({ error: "Failed to fetch budget" });
    }
  });

  app.post("/api/budgets", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const data = insertBudgetSchema.parse({ ...req.body, userId });
      const budget = await storage.createBudget(data);
      res.json(budget);
    } catch (error) {
      console.error("Error creating budget:", error);
      res.status(400).json({ error: "Invalid budget data" });
    }
  });

  // Category routes
  app.get("/api/budgets/:month/categories", isAuthenticated, async (req: any, res) => {
    try {
      const { month } = req.params;
      const userId = req.user.claims.sub;
      const budget = await storage.getBudget(userId, month);
      
      if (!budget) {
        return res.json([]);
      }
      
      const categories = await storage.getCategoriesByBudget(budget.id);
      res.json(categories);
    } catch (error) {
      console.error("Error fetching categories:", error);
      res.status(500).json({ error: "Failed to fetch categories" });
    }
  });

  app.post("/api/categories", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const data = insertBudgetCategorySchema.parse(req.body);
      
      // Verify the budget belongs to the authenticated user
      const budget = await storage.getBudgetById(userId, data.budgetId);
      if (!budget) {
        return res.status(403).json({ error: "Unauthorized: Budget not found or does not belong to user" });
      }
      
      const category = await storage.createCategory(data);
      res.json(category);
    } catch (error) {
      console.error("Error creating category:", error);
      res.status(400).json({ error: "Invalid category data" });
    }
  });

  app.patch("/api/categories/:id", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;
      const data = insertBudgetCategorySchema.partial().parse(req.body);
      const category = await storage.updateCategory(userId, id, data);
      
      if (!category) {
        return res.status(404).json({ error: "Category not found or unauthorized" });
      }
      
      res.json(category);
    } catch (error) {
      console.error("Error updating category:", error);
      res.status(400).json({ error: "Invalid category data" });
    }
  });

  app.delete("/api/categories/:id", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;
      await storage.deleteCategory(userId, id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting category:", error);
      res.status(500).json({ error: "Failed to delete category" });
    }
  });

  // Transaction routes
  app.get("/api/budgets/:month/transactions", isAuthenticated, async (req: any, res) => {
    try {
      const { month } = req.params;
      const userId = req.user.claims.sub;
      const budget = await storage.getBudget(userId, month);
      
      if (!budget) {
        return res.json([]);
      }
      
      const transactions = await storage.getTransactionsByBudget(budget.id);
      res.json(transactions);
    } catch (error) {
      console.error("Error fetching transactions:", error);
      res.status(500).json({ error: "Failed to fetch transactions" });
    }
  });

  app.post("/api/transactions", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const data = insertTransactionSchema.parse(req.body);
      
      // Verify the budget belongs to the authenticated user
      const budget = await storage.getBudgetById(userId, data.budgetId);
      if (!budget) {
        return res.status(403).json({ error: "Unauthorized: Budget not found or does not belong to user" });
      }
      
      // If categoryId is provided, verify it belongs to the authenticated user and the same budget
      if (data.categoryId) {
        const category = await storage.getCategoryById(userId, data.categoryId);
        if (!category || category.budgetId !== data.budgetId) {
          return res.status(403).json({ error: "Unauthorized: Category not found or does not belong to user's budget" });
        }
      }
      
      const transaction = await storage.createTransaction(data);
      res.json(transaction);
    } catch (error) {
      console.error("Error creating transaction:", error);
      res.status(400).json({ error: "Invalid transaction data" });
    }
  });

  app.patch("/api/transactions/:id", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;
      const data = insertTransactionSchema.partial().parse(req.body);
      const transaction = await storage.updateTransaction(userId, id, data);
      
      if (!transaction) {
        return res.status(404).json({ error: "Transaction not found or unauthorized" });
      }
      
      res.json(transaction);
    } catch (error) {
      console.error("Error updating transaction:", error);
      res.status(400).json({ error: "Invalid transaction data" });
    }
  });

  app.delete("/api/transactions/:id", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;
      await storage.deleteTransaction(userId, id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting transaction:", error);
      res.status(500).json({ error: "Failed to delete transaction" });
    }
  });

  // Savings goal routes
  app.get("/api/goals", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const goals = await storage.getAllGoals(userId);
      res.json(goals);
    } catch (error) {
      console.error("Error fetching goals:", error);
      res.status(500).json({ error: "Failed to fetch goals" });
    }
  });

  app.post("/api/goals", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const data = insertSavingsGoalSchema.parse({ ...req.body, userId });
      const goal = await storage.createGoal(data);
      res.json(goal);
    } catch (error) {
      console.error("Error creating goal:", error);
      res.status(400).json({ error: "Invalid goal data" });
    }
  });

  app.patch("/api/goals/:id", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;
      const data = insertSavingsGoalSchema.partial().parse(req.body);
      const goal = await storage.updateGoal(userId, id, data);
      
      if (!goal) {
        return res.status(404).json({ error: "Goal not found or unauthorized" });
      }
      
      res.json(goal);
    } catch (error) {
      console.error("Error updating goal:", error);
      res.status(400).json({ error: "Invalid goal data" });
    }
  });

  app.delete("/api/goals/:id", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;
      await storage.deleteGoal(userId, id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting goal:", error);
      res.status(500).json({ error: "Failed to delete goal" });
    }
  });

  // Debt routes
  app.get("/api/debts", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const debts = await storage.getAllDebts(userId);
      res.json(debts);
    } catch (error) {
      console.error("Error fetching debts:", error);
      res.status(500).json({ error: "Failed to fetch debts" });
    }
  });

  app.post("/api/debts", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const data = insertDebtSchema.parse({ ...req.body, userId });
      const debt = await storage.createDebt(data);
      res.json(debt);
    } catch (error) {
      console.error("Error creating debt:", error);
      res.status(400).json({ error: "Invalid debt data" });
    }
  });

  app.patch("/api/debts/:id", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;
      const data = insertDebtSchema.partial().parse(req.body);
      const debt = await storage.updateDebt(userId, id, data);
      
      if (!debt) {
        return res.status(404).json({ error: "Debt not found or unauthorized" });
      }
      
      res.json(debt);
    } catch (error) {
      console.error("Error updating debt:", error);
      res.status(400).json({ error: "Invalid debt data" });
    }
  });

  app.delete("/api/debts/:id", isAuthenticated, async (req: any, res) => {
    try {
      const { id} = req.params;
      const userId = req.user.claims.sub;
      await storage.deleteDebt(userId, id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting debt:", error);
      res.status(500).json({ error: "Failed to delete debt" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
