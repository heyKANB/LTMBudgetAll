import {
  type Budget,
  type InsertBudget,
  type BudgetCategory,
  type InsertBudgetCategory,
  type Transaction,
  type InsertTransaction,
  type SavingsGoal,
  type InsertSavingsGoal,
  type Debt,
  type InsertDebt,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getBudget(month: string): Promise<Budget | undefined>;
  createBudget(budget: InsertBudget): Promise<Budget>;
  updateBudget(id: string, budget: Partial<InsertBudget>): Promise<Budget | undefined>;

  getCategoriesByBudget(budgetId: string): Promise<BudgetCategory[]>;
  createCategory(category: InsertBudgetCategory): Promise<BudgetCategory>;
  updateCategory(id: string, category: Partial<InsertBudgetCategory>): Promise<BudgetCategory | undefined>;
  deleteCategory(id: string): Promise<void>;

  getTransactionsByBudget(budgetId: string): Promise<Transaction[]>;
  getTransaction(id: string): Promise<Transaction | undefined>;
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;
  updateTransaction(id: string, transaction: Partial<InsertTransaction>): Promise<Transaction | undefined>;
  deleteTransaction(id: string): Promise<void>;

  getAllGoals(): Promise<SavingsGoal[]>;
  getGoal(id: string): Promise<SavingsGoal | undefined>;
  createGoal(goal: InsertSavingsGoal): Promise<SavingsGoal>;
  updateGoal(id: string, goal: Partial<InsertSavingsGoal>): Promise<SavingsGoal | undefined>;
  deleteGoal(id: string): Promise<void>;

  getAllDebts(): Promise<Debt[]>;
  getDebt(id: string): Promise<Debt | undefined>;
  createDebt(debt: InsertDebt): Promise<Debt>;
  updateDebt(id: string, debt: Partial<InsertDebt>): Promise<Debt | undefined>;
  deleteDebt(id: string): Promise<void>;
}

export class MemStorage implements IStorage {
  private budgets: Map<string, Budget>;
  private categories: Map<string, BudgetCategory>;
  private transactions: Map<string, Transaction>;
  private goals: Map<string, SavingsGoal>;
  private debts: Map<string, Debt>;

  constructor() {
    this.budgets = new Map();
    this.categories = new Map();
    this.transactions = new Map();
    this.goals = new Map();
    this.debts = new Map();
  }

  async getBudget(month: string): Promise<Budget | undefined> {
    return Array.from(this.budgets.values()).find(b => b.month === month);
  }

  async createBudget(insertBudget: InsertBudget): Promise<Budget> {
    const id = randomUUID();
    const budget: Budget = {
      ...insertBudget,
      id,
      createdAt: new Date(),
    };
    this.budgets.set(id, budget);
    return budget;
  }

  async updateBudget(id: string, updateData: Partial<InsertBudget>): Promise<Budget | undefined> {
    const budget = this.budgets.get(id);
    if (!budget) return undefined;

    const updated = { ...budget, ...updateData };
    this.budgets.set(id, updated);
    return updated;
  }

  async getCategoriesByBudget(budgetId: string): Promise<BudgetCategory[]> {
    return Array.from(this.categories.values()).filter(c => c.budgetId === budgetId);
  }

  async createCategory(insertCategory: InsertBudgetCategory): Promise<BudgetCategory> {
    const id = randomUUID();
    const category: BudgetCategory = {
      ...insertCategory,
      id,
    };
    this.categories.set(id, category);
    return category;
  }

  async updateCategory(id: string, updateData: Partial<InsertBudgetCategory>): Promise<BudgetCategory | undefined> {
    const category = this.categories.get(id);
    if (!category) return undefined;

    const updated = { ...category, ...updateData };
    this.categories.set(id, updated);
    return updated;
  }

  async deleteCategory(id: string): Promise<void> {
    this.categories.delete(id);
  }

  async getTransactionsByBudget(budgetId: string): Promise<Transaction[]> {
    return Array.from(this.transactions.values()).filter(t => t.budgetId === budgetId);
  }

  async getTransaction(id: string): Promise<Transaction | undefined> {
    return this.transactions.get(id);
  }

  async createTransaction(insertTransaction: InsertTransaction): Promise<Transaction> {
    const id = randomUUID();
    const transaction: Transaction = {
      ...insertTransaction,
      id,
      createdAt: new Date(),
    };
    this.transactions.set(id, transaction);
    return transaction;
  }

  async updateTransaction(id: string, updateData: Partial<InsertTransaction>): Promise<Transaction | undefined> {
    const transaction = this.transactions.get(id);
    if (!transaction) return undefined;

    const updated = { ...transaction, ...updateData };
    this.transactions.set(id, updated);
    return updated;
  }

  async deleteTransaction(id: string): Promise<void> {
    this.transactions.delete(id);
  }

  async getAllGoals(): Promise<SavingsGoal[]> {
    return Array.from(this.goals.values());
  }

  async getGoal(id: string): Promise<SavingsGoal | undefined> {
    return this.goals.get(id);
  }

  async createGoal(insertGoal: InsertSavingsGoal): Promise<SavingsGoal> {
    const id = randomUUID();
    const goal: SavingsGoal = {
      ...insertGoal,
      id,
      createdAt: new Date(),
    };
    this.goals.set(id, goal);
    return goal;
  }

  async updateGoal(id: string, updateData: Partial<InsertSavingsGoal>): Promise<SavingsGoal | undefined> {
    const goal = this.goals.get(id);
    if (!goal) return undefined;

    const updated = { ...goal, ...updateData };
    this.goals.set(id, updated);
    return updated;
  }

  async deleteGoal(id: string): Promise<void> {
    this.goals.delete(id);
  }

  async getAllDebts(): Promise<Debt[]> {
    return Array.from(this.debts.values());
  }

  async getDebt(id: string): Promise<Debt | undefined> {
    return this.debts.get(id);
  }

  async createDebt(insertDebt: InsertDebt): Promise<Debt> {
    const id = randomUUID();
    const debt: Debt = {
      ...insertDebt,
      id,
      createdAt: new Date(),
    };
    this.debts.set(id, debt);
    return debt;
  }

  async updateDebt(id: string, updateData: Partial<InsertDebt>): Promise<Debt | undefined> {
    const debt = this.debts.get(id);
    if (!debt) return undefined;

    const updated = { ...debt, ...updateData };
    this.debts.set(id, updated);
    return updated;
  }

  async deleteDebt(id: string): Promise<void> {
    this.debts.delete(id);
  }
}

export const storage = new MemStorage();
