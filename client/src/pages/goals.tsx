import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus, Target, Trash2, Edit } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { AddGoalModal } from "@/components/add-goal-modal";
import type { SavingsGoal } from "@shared/schema";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export default function Goals() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<SavingsGoal | null>(null);
  const { toast } = useToast();

  const { data: goals = [] } = useQuery<SavingsGoal[]>({
    queryKey: ["/api/goals"],
  });

  const handleDelete = async (id: string) => {
    try {
      await apiRequest("DELETE", `/api/goals/${id}`);
      await queryClient.invalidateQueries({ queryKey: ["/api/goals"] });
      toast({
        title: "Goal deleted",
        description: "The savings goal has been removed successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete goal.",
        variant: "destructive",
      });
    }
  };

  const handleEdit = (goal: SavingsGoal) => {
    setEditingGoal(goal);
    setIsModalOpen(true);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="sticky top-0 z-10 bg-background border-b p-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between gap-4">
            <h1 className="text-2xl font-bold">Savings Goals</h1>
            <Button onClick={() => setIsModalOpen(true)} data-testid="button-add-goal">
              <Plus className="h-4 w-4 mr-2" />
              Add Goal
            </Button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        <div className="max-w-4xl mx-auto p-4">
          {goals.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <Target className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-muted-foreground mb-4">
                  No savings goals yet. Start planning for your future!
                </p>
                <Button onClick={() => setIsModalOpen(true)} data-testid="button-add-first-goal">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Savings Goal
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {goals.map(goal => {
                const current = parseFloat(goal.currentAmount);
                const target = parseFloat(goal.targetAmount);
                const percentage = Math.min((current / target) * 100, 100);
                const remaining = Math.max(target - current, 0);

                return (
                  <Card key={goal.id} data-testid={`goal-${goal.id}`}>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-lg font-semibold">
                        {goal.emoji && <span className="mr-2">{goal.emoji}</span>}
                        <span data-testid={`text-goal-name-${goal.id}`}>{goal.name}</span>
                      </CardTitle>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleEdit(goal)}
                          data-testid={`button-edit-goal-${goal.id}`}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(goal.id)}
                          data-testid={`button-delete-goal-${goal.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Progress</span>
                          <span className="font-semibold" data-testid={`text-goal-progress-${goal.id}`}>
                            {percentage.toFixed(0)}%
                          </span>
                        </div>
                        <Progress value={percentage} className="h-2" />
                        <div className="flex justify-between text-sm">
                          <div>
                            <p className="text-xs text-muted-foreground">Current</p>
                            <p className="font-semibold tabular-nums" data-testid={`text-goal-current-${goal.id}`}>
                              ${current.toFixed(2)}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-xs text-muted-foreground">Target</p>
                            <p className="font-semibold tabular-nums" data-testid={`text-goal-target-${goal.id}`}>
                              ${target.toFixed(2)}
                            </p>
                          </div>
                        </div>
                        {remaining > 0 && (
                          <p className="text-xs text-muted-foreground text-center pt-2 border-t">
                            ${remaining.toFixed(2)} remaining
                          </p>
                        )}
                        {percentage >= 100 && (
                          <div className="bg-primary/10 text-primary text-xs font-medium p-2 rounded text-center">
                            🎉 Goal Achieved!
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

      <AddGoalModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingGoal(null);
        }}
        goal={editingGoal}
      />
    </div>
  );
}
