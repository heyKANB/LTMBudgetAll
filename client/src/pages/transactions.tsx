import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { Trash2, Edit, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { TransactionModal } from "@/components/transaction-modal";
import type { Transaction, BudgetCategory, Budget } from "@shared/schema";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export default function Transactions() {
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const { toast } = useToast();

  const currentMonth = format(new Date(), "yyyy-MM");

  const { data: budget } = useQuery<Budget>({
    queryKey: ["/api/budgets", currentMonth],
  });

  const { data: transactions = [] } = useQuery<Transaction[]>({
    queryKey: ["/api/budgets", currentMonth, "transactions"],
    enabled: !!budget,
  });

  const { data: categories = [] } = useQuery<BudgetCategory[]>({
    queryKey: ["/api/budgets", currentMonth, "categories"],
    enabled: !!budget,
  });

  const handleDelete = async (id: string) => {
    try {
      await apiRequest("DELETE", `/api/transactions/${id}`);
      queryClient.invalidateQueries({ queryKey: ["/api/budgets", currentMonth] });
      toast({
        title: "Transaction deleted",
        description: "The transaction has been removed successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete transaction.",
        variant: "destructive",
      });
    }
  };

  const getCategoryName = (categoryId: string) => {
    const category = categories.find(c => c.id === categoryId);
    return category ? `${category.emoji || ""} ${category.name}`.trim() : "Unknown";
  };

  const filteredTransactions = transactions.filter(t =>
    t.payee.toLowerCase().includes(searchTerm.toLowerCase()) ||
    getCategoryName(t.categoryId).toLowerCase().includes(searchTerm.toLowerCase())
  );

  const groupedByDate = filteredTransactions.reduce((acc, transaction) => {
    const date = transaction.date;
    if (!acc[date]) acc[date] = [];
    acc[date].push(transaction);
    return acc;
  }, {} as Record<string, Transaction[]>);

  const sortedDates = Object.keys(groupedByDate).sort((a, b) => b.localeCompare(a));

  return (
    <div className="flex flex-col h-full">
      <div className="sticky top-0 z-10 bg-background border-b p-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between gap-4 mb-4">
            <h1 className="text-2xl font-bold">Transactions</h1>
            <Button onClick={() => setIsModalOpen(true)} data-testid="button-add-transaction">
              <Plus className="h-4 w-4 mr-2" />
              Add
            </Button>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search transactions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9"
              data-testid="input-search-transactions"
            />
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        <div className="max-w-4xl mx-auto p-4 space-y-4">
          {sortedDates.length === 0 && (
            <Card>
              <CardContent className="p-8 text-center">
                <p className="text-muted-foreground mb-4">
                  No transactions yet. Start tracking your expenses.
                </p>
                <Button onClick={() => setIsModalOpen(true)} data-testid="button-add-first-transaction">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Transaction
                </Button>
              </CardContent>
            </Card>
          )}

          {sortedDates.map(date => (
            <div key={date}>
              <h3 className="text-sm font-semibold text-muted-foreground mb-2" data-testid={`text-date-${date}`}>
                {format(new Date(date), "MMMM d, yyyy")}
              </h3>
              <Card>
                <CardContent className="p-0">
                  {groupedByDate[date].map((transaction, index) => (
                    <div key={transaction.id}>
                      {index > 0 && <div className="border-t" />}
                      <div
                        className="flex items-center justify-between p-4 hover-elevate"
                        data-testid={`transaction-${transaction.id}`}
                      >
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate" data-testid={`text-payee-${transaction.id}`}>
                            {transaction.payee}
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="secondary" className="text-xs" data-testid={`badge-category-${transaction.id}`}>
                              {getCategoryName(transaction.categoryId)}
                            </Badge>
                            {transaction.note && (
                              <p className="text-xs text-muted-foreground truncate">
                                {transaction.note}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <p className="text-lg font-semibold tabular-nums" data-testid={`text-amount-${transaction.id}`}>
                            ${parseFloat(transaction.amount).toFixed(2)}
                          </p>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setEditingTransaction(transaction);
                              setIsModalOpen(true);
                            }}
                            data-testid={`button-edit-${transaction.id}`}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(transaction.id)}
                            data-testid={`button-delete-${transaction.id}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          ))}
        </div>
      </div>

      <TransactionModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingTransaction(null);
        }}
        budgetId={budget?.id}
        currentMonth={currentMonth}
        categories={categories}
        transaction={editingTransaction}
      />
    </div>
  );
}
