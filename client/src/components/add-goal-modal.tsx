import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { type SavingsGoal } from "@shared/schema";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";

interface AddGoalModalProps {
  isOpen: boolean;
  onClose: () => void;
  goal?: SavingsGoal | null;
}

const formSchema = z.object({
  name: z.string().min(1, "Goal name is required"),
  emoji: z.string().optional(),
  targetAmount: z.string().min(1, "Target amount is required"),
  currentAmount: z.string().min(1, "Current amount is required"),
});

export function AddGoalModal({ isOpen, onClose, goal }: AddGoalModalProps) {
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      emoji: "",
      targetAmount: "",
      currentAmount: "0",
    },
  });

  useEffect(() => {
    if (goal) {
      form.reset({
        name: goal.name,
        emoji: goal.emoji || "",
        targetAmount: goal.targetAmount,
        currentAmount: goal.currentAmount,
      });
    } else {
      form.reset({
        name: "",
        emoji: "",
        targetAmount: "",
        currentAmount: "0",
      });
    }
  }, [goal, form]);

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    console.log("Form submitted with data:", data);
    
    const sanitizedData = {
      name: data.name,
      targetAmount: data.targetAmount,
      currentAmount: data.currentAmount,
      ...(data.emoji && data.emoji.trim() !== "" && { emoji: data.emoji }),
    };
    
    try {
      if (goal) {
        console.log("Updating goal:", goal.id);
        await apiRequest("PATCH", `/api/goals/${goal.id}`, sanitizedData);
        toast({
          title: "Goal updated",
          description: "The savings goal has been updated successfully.",
        });
      } else {
        console.log("Creating new goal");
        const response = await apiRequest("POST", "/api/goals", sanitizedData);
        console.log("Goal created successfully:", response);
        toast({
          title: "Goal added",
          description: "The savings goal has been added successfully.",
        });
      }
      queryClient.invalidateQueries({ queryKey: ["/api/goals"] });
      handleClose();
    } catch (error) {
      console.error("Error saving goal:", error);
      toast({
        title: "Error",
        description: "Failed to save goal.",
        variant: "destructive",
      });
    }
  };

  const handleClose = () => {
    form.reset();
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-md" data-testid="modal-add-goal">
        <DialogHeader>
          <DialogTitle>{goal ? "Edit Goal" : "Add Savings Goal"}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Goal Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Emergency Fund" {...field} data-testid="input-goal-name" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="emoji"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Emoji (Optional)</FormLabel>
                  <FormControl>
                    <Input placeholder="🎯" {...field} data-testid="input-goal-emoji" maxLength={2} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="targetAmount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Target Amount</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                      <Input
                        type="number"
                        step="0.01"
                        placeholder="0.00"
                        className="pl-7"
                        {...field}
                        data-testid="input-goal-target"
                      />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="currentAmount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Current Amount</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                      <Input
                        type="number"
                        step="0.01"
                        placeholder="0.00"
                        className="pl-7"
                        {...field}
                        data-testid="input-goal-current"
                      />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex gap-2 pt-4">
              <Button type="button" variant="outline" onClick={handleClose} className="flex-1" data-testid="button-cancel-goal">
                Cancel
              </Button>
              <Button 
                type="submit" 
                className="flex-1" 
                data-testid="button-save-goal"
                onClick={() => {
                  console.log("Button clicked!");
                  console.log("Form errors:", form.formState.errors);
                  console.log("Form values:", form.getValues());
                }}
              >
                {goal ? "Update" : "Add"} Goal
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
