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
  type User,
  type UpsertUser,
  budgets,
  budgetCategories,
  transactions,
  savingsGoals,
  debts,
  users,
} from "@shared/schema";
import { db } from "./db";
import { eq, and } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;

  getBudget(userId: string, month: string): Promise<Budget | undefined>;
  getBudgetById(userId: string, budgetId: string): Promise<Budget | undefined>;
  createBudget(budget: InsertBudget): Promise<Budget>;
  updateBudget(userId: string, id: string, budget: Partial<InsertBudget>): Promise<Budget | undefined>;

  getCategoriesByBudget(budgetId: string): Promise<BudgetCategory[]>;
  getCategoryById(userId: string, categoryId: string): Promise<BudgetCategory | undefined>;
  createCategory(category: InsertBudgetCategory): Promise<BudgetCategory>;
  updateCategory(userId: string, id: string, category: Partial<InsertBudgetCategory>): Promise<BudgetCategory | undefined>;
  deleteCategory(userId: string, id: string): Promise<void>;

  getTransactionsByBudget(budgetId: string): Promise<Transaction[]>;
  getTransaction(id: string): Promise<Transaction | undefined>;
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;
  updateTransaction(userId: string, id: string, transaction: Partial<InsertTransaction>): Promise<Transaction | undefined>;
  deleteTransaction(userId: string, id: string): Promise<void>;

  getAllGoals(userId: string): Promise<SavingsGoal[]>;
  getGoal(userId: string, id: string): Promise<SavingsGoal | undefined>;
  createGoal(goal: InsertSavingsGoal): Promise<SavingsGoal>;
  updateGoal(userId: string, id: string, goal: Partial<InsertSavingsGoal>): Promise<SavingsGoal | undefined>;
  deleteGoal(userId: string, id: string): Promise<void>;

  getAllDebts(userId: string): Promise<Debt[]>;
  getDebt(userId: string, id: string): Promise<Debt | undefined>;
  createDebt(debt: InsertDebt): Promise<Debt>;
  updateDebt(userId: string, id: string, debt: Partial<InsertDebt>): Promise<Debt | undefined>;
  deleteDebt(userId: string, id: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData as any)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async getBudget(userId: string, month: string): Promise<Budget | undefined> {
    const [budget] = await db
      .select()
      .from(budgets)
      .where(and(eq(budgets.userId, userId), eq(budgets.month, month)));
    return budget || undefined;
  }

  async getBudgetById(userId: string, budgetId: string): Promise<Budget | undefined> {
    const [budget] = await db
      .select()
      .from(budgets)
      .where(and(eq(budgets.id, budgetId), eq(budgets.userId, userId)));
    return budget || undefined;
  }

  async createBudget(insertBudget: InsertBudget): Promise<Budget> {
    const [budget] = await db.insert(budgets).values(insertBudget).returning();
    return budget;
  }

  async updateBudget(userId: string, id: string, updateData: Partial<InsertBudget>): Promise<Budget | undefined> {
    const [budget] = await db
      .update(budgets)
      .set(updateData)
      .where(and(eq(budgets.id, id), eq(budgets.userId, userId)))
      .returning();
    return budget || undefined;
  }

  async getCategoriesByBudget(budgetId: string): Promise<BudgetCategory[]> {
    return await db
      .select()
      .from(budgetCategories)
      .where(eq(budgetCategories.budgetId, budgetId));
  }

  async createCategory(insertCategory: InsertBudgetCategory): Promise<BudgetCategory> {
    const [category] = await db.insert(budgetCategories).values(insertCategory).returning();
    return category;
  }

  async getCategoryById(userId: string, categoryId: string): Promise<BudgetCategory | undefined> {
    const [category] = await db
      .select()
      .from(budgetCategories)
      .innerJoin(budgets, eq(budgetCategories.budgetId, budgets.id))
      .where(and(eq(budgetCategories.id, categoryId), eq(budgets.userId, userId)));
    return category?.budget_categories || undefined;
  }

  async updateCategory(userId: string, id: string, updateData: Partial<InsertBudgetCategory>): Promise<BudgetCategory | undefined> {
    // First verify ownership by joining with budgets
    const existing = await db
      .select({ id: budgetCategories.id })
      .from(budgetCategories)
      .innerJoin(budgets, eq(budgetCategories.budgetId, budgets.id))
      .where(and(eq(budgetCategories.id, id), eq(budgets.userId, userId)))
      .limit(1);
    
    if (existing.length === 0) {
      return undefined;
    }
    
    // Remove budgetId from updateData to prevent reassignment
    const { budgetId, ...safeUpdateData } = updateData;
    
    // Now perform the update
    const [category] = await db
      .update(budgetCategories)
      .set(safeUpdateData)
      .where(eq(budgetCategories.id, id))
      .returning();
    return category || undefined;
  }

  async deleteCategory(userId: string, id: string): Promise<void> {
    // First verify ownership by joining with budgets
    const category = await db
      .select({ id: budgetCategories.id })
      .from(budgetCategories)
      .innerJoin(budgets, eq(budgetCategories.budgetId, budgets.id))
      .where(and(eq(budgetCategories.id, id), eq(budgets.userId, userId)))
      .limit(1);
    
    if (category.length > 0) {
      await db.delete(budgetCategories).where(eq(budgetCategories.id, id));
    }
  }

  async getTransactionsByBudget(budgetId: string): Promise<Transaction[]> {
    return await db
      .select()
      .from(transactions)
      .where(eq(transactions.budgetId, budgetId));
  }

  async getTransaction(id: string): Promise<Transaction | undefined> {
    const [transaction] = await db
      .select()
      .from(transactions)
      .where(eq(transactions.id, id));
    return transaction || undefined;
  }

  async createTransaction(insertTransaction: InsertTransaction): Promise<Transaction> {
    const [transaction] = await db.insert(transactions).values(insertTransaction).returning();
    return transaction;
  }

  async updateTransaction(userId: string, id: string, updateData: Partial<InsertTransaction>): Promise<Transaction | undefined> {
    // First verify ownership by joining with budgets
    const existing = await db
      .select({ id: transactions.id })
      .from(transactions)
      .innerJoin(budgets, eq(transactions.budgetId, budgets.id))
      .where(and(eq(transactions.id, id), eq(budgets.userId, userId)))
      .limit(1);
    
    if (existing.length === 0) {
      return undefined;
    }
    
    // Remove budgetId and categoryId references to prevent reassignment
    const { budgetId, categoryId, ...safeUpdateData } = updateData;
    
    // Now perform the update
    const [transaction] = await db
      .update(transactions)
      .set(safeUpdateData)
      .where(eq(transactions.id, id))
      .returning();
    return transaction || undefined;
  }

  async deleteTransaction(userId: string, id: string): Promise<void> {
    // First verify ownership by joining with budgets
    const transaction = await db
      .select({ id: transactions.id })
      .from(transactions)
      .innerJoin(budgets, eq(transactions.budgetId, budgets.id))
      .where(and(eq(transactions.id, id), eq(budgets.userId, userId)))
      .limit(1);
    
    if (transaction.length > 0) {
      await db.delete(transactions).where(eq(transactions.id, id));
    }
  }

  async getAllGoals(userId: string): Promise<SavingsGoal[]> {
    return await db
      .select()
      .from(savingsGoals)
      .where(eq(savingsGoals.userId, userId));
  }

  async getGoal(userId: string, id: string): Promise<SavingsGoal | undefined> {
    const [goal] = await db
      .select()
      .from(savingsGoals)
      .where(and(eq(savingsGoals.id, id), eq(savingsGoals.userId, userId)));
    return goal || undefined;
  }

  async createGoal(insertGoal: InsertSavingsGoal): Promise<SavingsGoal> {
    const [goal] = await db.insert(savingsGoals).values(insertGoal).returning();
    return goal;
  }

  async updateGoal(userId: string, id: string, updateData: Partial<InsertSavingsGoal>): Promise<SavingsGoal | undefined> {
    // Remove userId from updateData to prevent reassignment
    const { userId: _, ...safeUpdateData } = updateData;
    
    const [goal] = await db
      .update(savingsGoals)
      .set(safeUpdateData)
      .where(and(eq(savingsGoals.id, id), eq(savingsGoals.userId, userId)))
      .returning();
    return goal || undefined;
  }

  async deleteGoal(userId: string, id: string): Promise<void> {
    await db.delete(savingsGoals).where(and(eq(savingsGoals.id, id), eq(savingsGoals.userId, userId)));
  }

  async getAllDebts(userId: string): Promise<Debt[]> {
    return await db
      .select()
      .from(debts)
      .where(eq(debts.userId, userId));
  }

  async getDebt(userId: string, id: string): Promise<Debt | undefined> {
    const [debt] = await db
      .select()
      .from(debts)
      .where(and(eq(debts.id, id), eq(debts.userId, userId)));
    return debt || undefined;
  }

  async createDebt(insertDebt: InsertDebt): Promise<Debt> {
    const [debt] = await db.insert(debts).values(insertDebt).returning();
    return debt;
  }

  async updateDebt(userId: string, id: string, updateData: Partial<InsertDebt>): Promise<Debt | undefined> {
    // Remove userId from updateData to prevent reassignment
    const { userId: _, ...safeUpdateData } = updateData;
    
    const [debt] = await db
      .update(debts)
      .set(safeUpdateData)
      .where(and(eq(debts.id, id), eq(debts.userId, userId)))
      .returning();
    return debt || undefined;
  }

  async deleteDebt(userId: string, id: string): Promise<void> {
    await db.delete(debts).where(and(eq(debts.id, id), eq(debts.userId, userId)));
  }
}

export const storage = new DatabaseStorage();
