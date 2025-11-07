import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { format, addMonths, subMonths } from "date-fns";
import { ChevronLeft, ChevronRight, Plus, TrendingUp, TrendingDown, DollarSign } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { CategoryGroup } from "@/components/category-group";
import { TransactionModal } from "@/components/transaction-modal";
import { AddCategoryModal } from "@/components/add-category-modal";
import type { Budget as BudgetType, BudgetCategory, Transaction } from "@shared/schema";

export default function Budget() {
  const [currentMonth, setCurrentMonth] = useState(() => format(new Date(), "yyyy-MM"));
  const [isTransactionModalOpen, setIsTransactionModalOpen] = useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);

  const { data: budget, isLoading: budgetLoading } = useQuery<BudgetType>({
    queryKey: ["/api/budgets", currentMonth],
  });

  const { data: categories = [], isLoading: categoriesLoading } = useQuery<BudgetCategory[]>({
    queryKey: ["/api/budgets", currentMonth, "categories"],
    enabled: !!budget,
  });

  const { data: transactions = [], isLoading: transactionsLoading } = useQuery<Transaction[]>({
    queryKey: ["/api/budgets", currentMonth, "transactions"],
    enabled: !!budget,
  });

  const handlePreviousMonth = () => {
    setCurrentMonth(format(subMonths(new Date(currentMonth + "-01"), 1), "yyyy-MM"));
  };

  const handleNextMonth = () => {
    setCurrentMonth(format(addMonths(new Date(currentMonth + "-01"), 1), "yyyy-MM"));
  };

  const handleAddTransaction = (categoryId?: string) => {
    if (categoryId) {
      setSelectedCategoryId(categoryId);
    }
    setIsTransactionModalOpen(true);
  };

  const incomeCategories = categories.filter(c => c.categoryType === "income");
  const expenseCategories = categories.filter(c => c.categoryType === "expense");
  const savingsCategories = categories.filter(c => c.categoryType === "savings");

  const calculateCategorySpent = (categoryId: string) => {
    return transactions
      .filter(t => t.categoryId === categoryId)
      .reduce((sum, t) => sum + parseFloat(t.amount), 0);
  };

  const totalIncome = incomeCategories.reduce((sum, c) => sum + parseFloat(c.plannedAmount), 0);
  const totalExpenses = expenseCategories.reduce((sum, c) => sum + parseFloat(c.plannedAmount), 0);
  const totalSavings = savingsCategories.reduce((sum, c) => sum + parseFloat(c.plannedAmount), 0);
  
  const totalSpent = transactions.reduce((sum, t) => sum + parseFloat(t.amount), 0);
  const leftToBudget = totalIncome - totalExpenses - totalSavings;

  const groupedExpenses = expenseCategories.reduce((acc, cat) => {
    const group = cat.parentGroup || "Other";
    if (!acc[group]) acc[group] = [];
    acc[group].push(cat);
    return acc;
  }, {} as Record<string, BudgetCategory[]>);

  return (
    <div className="flex flex-col h-full">
      <div className="sticky top-0 z-10 bg-background border-b p-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={handlePreviousMonth}
                data-testid="button-previous-month"
              >
                <ChevronLeft className="h-5 w-5" />
              </Button>
              <h1 className="text-2xl font-bold" data-testid="text-current-month">
                {format(new Date(currentMonth + "-01"), "MMMM yyyy")}
              </h1>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleNextMonth}
                data-testid="button-next-month"
              >
                <ChevronRight className="h-5 w-5" />
              </Button>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsCategoryModalOpen(true)}
              data-testid="button-add-category"
            >
              <Plus className="h-5 w-5" />
            </Button>
          </div>

          <Card className="bg-primary text-primary-foreground">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm opacity-90">Left to Budget</p>
                  <p className="text-3xl font-bold" data-testid="text-left-to-budget">
                    ${leftToBudget.toFixed(2)}
                  </p>
                </div>
                <DollarSign className="h-8 w-8 opacity-80" />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        <div className="max-w-4xl mx-auto p-4 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Income</CardTitle>
                <TrendingUp className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="text-total-income">
                  ${totalIncome.toFixed(2)}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Expenses</CardTitle>
                <TrendingDown className="h-4 w-4 text-destructive" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="text-total-expenses">
                  ${totalExpenses.toFixed(2)}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Savings</CardTitle>
                <DollarSign className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="text-total-savings">
                  ${totalSavings.toFixed(2)}
                </div>
              </CardContent>
            </Card>
          </div>

          {incomeCategories.length > 0 && (
            <CategoryGroup
              title="Income"
              categories={incomeCategories}
              transactions={transactions}
              onAddTransaction={handleAddTransaction}
            />
          )}

          {Object.entries(groupedExpenses).map(([group, cats]) => (
            <CategoryGroup
              key={group}
              title={group}
              categories={cats}
              transactions={transactions}
              onAddTransaction={handleAddTransaction}
            />
          ))}

          {savingsCategories.length > 0 && (
            <CategoryGroup
              title="Savings"
              categories={savingsCategories}
              transactions={transactions}
              onAddTransaction={handleAddTransaction}
            />
          )}

          {categories.length === 0 && (
            <Card>
              <CardContent className="p-8 text-center">
                <p className="text-muted-foreground mb-4">
                  No categories yet. Start by adding your income and expense categories.
                </p>
                <Button onClick={() => setIsCategoryModalOpen(true)} data-testid="button-add-first-category">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Category
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <TransactionModal
        isOpen={isTransactionModalOpen}
        onClose={() => {
          setIsTransactionModalOpen(false);
          setSelectedCategoryId(null);
        }}
        budgetId={budget?.id}
        currentMonth={currentMonth}
        categories={categories}
        selectedCategoryId={selectedCategoryId}
      />

      <AddCategoryModal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
        budgetId={budget?.id}
        currentMonth={currentMonth}
      />
    </div>
  );
}
