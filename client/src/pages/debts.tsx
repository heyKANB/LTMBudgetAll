import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus, CreditCard, Trash2, Edit } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { AddDebtModal } from "@/components/add-debt-modal";
import type { Debt } from "@shared/schema";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export default function Debts() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDebt, setEditingDebt] = useState<Debt | null>(null);
  const { toast } = useToast();

  const { data: debts = [] } = useQuery<Debt[]>({
    queryKey: ["/api/debts"],
  });

  const handleDelete = async (id: string) => {
    try {
      await apiRequest("DELETE", `/api/debts/${id}`);
      await queryClient.invalidateQueries({ queryKey: ["/api/debts"] });
      toast({
        title: "Debt deleted",
        description: "The debt has been removed successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete debt.",
        variant: "destructive",
      });
    }
  };

  const handleEdit = (debt: Debt) => {
    setEditingDebt(debt);
    setIsModalOpen(true);
  };

  const totalDebt = debts.reduce((sum, debt) => sum + parseFloat(debt.currentBalance), 0);

  return (
    <div className="flex flex-col h-full">
      <div className="sticky top-0 z-10 bg-background border-b p-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between gap-4 mb-4">
            <h1 className="text-2xl font-bold">Debt Tracker</h1>
            <Button onClick={() => setIsModalOpen(true)} data-testid="button-add-debt">
              <Plus className="h-4 w-4 mr-2" />
              Add Debt
            </Button>
          </div>
          {debts.length > 0 && (
            <Card className="bg-destructive/10 border-destructive/20">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Debt</p>
                    <p className="text-2xl font-bold" data-testid="text-total-debt">
                      ${totalDebt.toFixed(2)}
                    </p>
                  </div>
                  <CreditCard className="h-8 w-8 text-destructive" />
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        <div className="max-w-4xl mx-auto p-4">
          {debts.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <CreditCard className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-muted-foreground mb-4">
                  No debts tracked yet. Add your debts to monitor payoff progress.
                </p>
                <Button onClick={() => setIsModalOpen(true)} data-testid="button-add-first-debt">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Debt
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {debts.map(debt => {
                const current = parseFloat(debt.currentBalance);
                const total = parseFloat(debt.totalAmount);
                const paidOff = total - current;
                const percentage = Math.min((paidOff / total) * 100, 100);

                return (
                  <Card key={debt.id} data-testid={`debt-${debt.id}`}>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-lg font-semibold" data-testid={`text-debt-name-${debt.id}`}>
                        {debt.name}
                      </CardTitle>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleEdit(debt)}
                          data-testid={`button-edit-debt-${debt.id}`}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(debt.id)}
                          data-testid={`button-delete-debt-${debt.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <p className="text-xs text-muted-foreground">Current Balance</p>
                            <p className="text-lg font-semibold tabular-nums" data-testid={`text-debt-balance-${debt.id}`}>
                              ${current.toFixed(2)}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Original Amount</p>
                            <p className="text-lg font-semibold tabular-nums" data-testid={`text-debt-total-${debt.id}`}>
                              ${total.toFixed(2)}
                            </p>
                          </div>
                        </div>

                        <div>
                          <div className="flex justify-between text-sm mb-1">
                            <span className="text-muted-foreground">Paid Off</span>
                            <span className="font-semibold" data-testid={`text-debt-progress-${debt.id}`}>
                              {percentage.toFixed(0)}%
                            </span>
                          </div>
                          <Progress value={percentage} className="h-2" />
                        </div>

                        <div className="flex gap-2 flex-wrap pt-2 border-t">
                          {debt.minimumPayment && (
                            <Badge variant="secondary" className="text-xs">
                              Min: ${parseFloat(debt.minimumPayment).toFixed(2)}/mo
                            </Badge>
                          )}
                          {debt.interestRate && (
                            <Badge variant="secondary" className="text-xs">
                              {parseFloat(debt.interestRate).toFixed(2)}% APR
                            </Badge>
                          )}
                          {debt.dueDate && (
                            <Badge variant="secondary" className="text-xs">
                              Due: {debt.dueDate}
                            </Badge>
                          )}
                        </div>

                        {percentage >= 100 && (
                          <div className="bg-primary/10 text-primary text-xs font-medium p-2 rounded text-center">
                            🎉 Debt Paid Off!
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <AddDebtModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingDebt(null);
        }}
        debt={editingDebt}
      />
    </div>
  );
}
