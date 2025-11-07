import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { insertBudgetCategorySchema } from "@shared/schema";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";

interface AddCategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  budgetId?: string;
  currentMonth: string;
}

const formSchema = insertBudgetCategorySchema.extend({
  name: z.string().min(1, "Category name is required"),
  plannedAmount: z.string().min(1, "Planned amount is required"),
  categoryType: z.string().min(1, "Category type is required"),
}).omit({ budgetId: true });

const categoryGroups = {
  income: ["Income"],
  expense: ["Housing", "Transportation", "Food", "Utilities", "Personal", "Lifestyle", "Health", "Insurance", "Debt", "Other"],
  savings: ["Savings"],
};

export function AddCategoryModal({ isOpen, onClose, budgetId, currentMonth }: AddCategoryModalProps) {
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      emoji: "",
      plannedAmount: "",
      categoryType: "expense",
      order: 0,
      parentGroup: "Other",
    },
  });

  const categoryType = form.watch("categoryType");

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    if (!budgetId) {
      toast({
        title: "Error",
        description: "Budget not ready. Please try again.",
        variant: "destructive",
      });
      return;
    }

    try {
      await apiRequest("POST", "/api/categories", { ...data, budgetId });
      toast({
        title: "Category added",
        description: "The category has been added successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/budgets", currentMonth] });
      handleClose();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to add category.",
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
      <DialogContent className="max-w-md" data-testid="modal-add-category">
        <DialogHeader>
          <DialogTitle>Add Category</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="categoryType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Type</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-category-type">
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="income">Income</SelectItem>
                      <SelectItem value="expense">Expense</SelectItem>
                      <SelectItem value="savings">Savings</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Category Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Groceries" {...field} data-testid="input-category-name" />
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
                    <Input placeholder="🛒" {...field} data-testid="input-category-emoji" maxLength={2} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {categoryType === "expense" && (
              <FormField
                control={form.control}
                name="parentGroup"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Group</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-category-group">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {categoryGroups.expense.map(group => (
                          <SelectItem key={group} value={group}>
                            {group}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <FormField
              control={form.control}
              name="plannedAmount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Planned Amount</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                      <Input
                        type="number"
                        step="0.01"
                        placeholder="0.00"
                        className="pl-7"
                        {...field}
                        data-testid="input-category-amount"
                      />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex gap-2 pt-4">
              <Button type="button" variant="outline" onClick={handleClose} className="flex-1" data-testid="button-cancel-category">
                Cancel
              </Button>
              <Button type="submit" className="flex-1" data-testid="button-save-category">
                Add Category
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
