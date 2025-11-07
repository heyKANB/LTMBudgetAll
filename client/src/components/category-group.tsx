import { useState } from "react";
import { ChevronDown, ChevronUp, Plus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import type { BudgetCategory, Transaction } from "@shared/schema";

interface CategoryGroupProps {
  title: string;
  categories: BudgetCategory[];
  transactions: Transaction[];
  onAddTransaction: (categoryId?: string) => void;
}

export function CategoryGroup({ title, categories, transactions, onAddTransaction }: CategoryGroupProps) {
  const [isOpen, setIsOpen] = useState(true);

  const calculateCategorySpent = (categoryId: string) => {
    return transactions
      .filter(t => t.categoryId === categoryId)
      .reduce((sum, t) => sum + parseFloat(t.amount), 0);
  };

  const totalPlanned = categories.reduce((sum, c) => sum + parseFloat(c.plannedAmount), 0);
  const totalSpent = categories.reduce((sum, c) => sum + calculateCategorySpent(c.id), 0);

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <Card>
        <CollapsibleTrigger asChild>
          <CardHeader className="cursor-pointer hover-elevate">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg font-semibold">{title}</CardTitle>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">
                    ${totalSpent.toFixed(2)} of ${totalPlanned.toFixed(2)}
                  </p>
                </div>
                {isOpen ? (
                  <ChevronUp className="h-5 w-5 text-muted-foreground" />
                ) : (
                  <ChevronDown className="h-5 w-5 text-muted-foreground" />
                )}
              </div>
            </div>
          </CardHeader>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <CardContent className="pt-0">
            <div className="space-y-3">
              {categories.map((category) => {
                const planned = parseFloat(category.plannedAmount);
                const spent = calculateCategorySpent(category.id);
                const remaining = planned - spent;
                const percentage = planned > 0 ? Math.min((spent / planned) * 100, 100) : 0;
                const isOverBudget = spent > planned;

                return (
                  <div
                    key={category.id}
                    className="p-3 rounded-md border hover-elevate"
                    data-testid={`category-${category.id}`}
                  >
                    <div className="flex items-start justify-between gap-4 mb-2">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium" data-testid={`text-category-name-${category.id}`}>
                          {category.emoji && <span className="mr-2">{category.emoji}</span>}
                          {category.name}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onAddTransaction(category.id)}
                        data-testid={`button-add-transaction-${category.id}`}
                      >
                        <Plus className="h-4 w-4 mr-1" />
                        Add
                      </Button>
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">
                          ${spent.toFixed(2)} spent
                        </span>
                        <span className={`font-semibold ${isOverBudget ? 'text-destructive' : ''}`}>
                          ${Math.abs(remaining).toFixed(2)} {isOverBudget ? 'over' : 'left'}
                        </span>
                      </div>
                      <Progress
                        value={percentage}
                        className={`h-2 ${isOverBudget ? '[&>div]:bg-destructive' : ''}`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
}
