import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { useEffect, useState } from "react";
import { X, Plus, Trash2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { insertTransactionSchema, type BudgetCategory, type Transaction } from "@shared/schema";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  budgetId?: string;
  currentMonth: string;
  categories: BudgetCategory[];
  selectedCategoryId?: string | null;
  transaction?: Transaction | null;
}

const formSchema = insertTransactionSchema.extend({
  date: z.string().min(1, "Date is required"),
  amount: z.string().min(1, "Amount is required"),
  payee: z.string().min(1, "Payee is required"),
  categoryId: z.string().min(1, "Category is required"),
}).omit({ budgetId: true });

export function TransactionModal({
  isOpen,
  onClose,
  budgetId,
  currentMonth,
  categories,
  selectedCategoryId,
  transaction,
}: TransactionModalProps) {
  const [isSplitting, setIsSplitting] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      date: format(new Date(), "yyyy-MM-dd"),
      amount: "",
      payee: "",
      categoryId: selectedCategoryId || "",
      note: "",
      splits: [],
    },
  });

  useEffect(() => {
    if (transaction) {
      form.reset({
        date: transaction.date,
        amount: transaction.amount,
        payee: transaction.payee,
        categoryId: transaction.categoryId,
        note: transaction.note || "",
        splits: transaction.splits as any || [],
      });
      setIsSplitting(!!transaction.splits && (transaction.splits as any[]).length > 0);
    } else if (selectedCategoryId) {
      form.setValue("categoryId", selectedCategoryId);
    }
  }, [transaction, selectedCategoryId, form]);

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
      if (transaction) {
        await apiRequest("PATCH", `/api/transactions/${transaction.id}`, { ...data, budgetId: transaction.budgetId });
        toast({
          title: "Transaction updated",
          description: "The transaction has been updated successfully.",
        });
      } else {
        await apiRequest("POST", "/api/transactions", { ...data, budgetId });
        toast({
          title: "Transaction added",
          description: "The transaction has been added successfully.",
        });
      }
      queryClient.invalidateQueries({ queryKey: ["/api/budgets", currentMonth] });
      handleClose();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save transaction.",
        variant: "destructive",
      });
    }
  };

  const handleClose = () => {
    form.reset();
    setIsSplitting(false);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-md" data-testid="modal-transaction">
        <DialogHeader>
          <DialogTitle>{transaction ? "Edit Transaction" : "Add Transaction"}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="date"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Date</FormLabel>
                  <FormControl>
                    <Input type="date" {...field} data-testid="input-transaction-date" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="payee"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Payee</FormLabel>
                  <FormControl>
                    <Input placeholder="Where did you spend?" {...field} data-testid="input-transaction-payee" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Amount</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                      <Input
                        type="number"
                        step="0.01"
                        placeholder="0.00"
                        className="pl-7"
                        {...field}
                        data-testid="input-transaction-amount"
                      />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="categoryId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Category</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-transaction-category">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {categories.map(category => (
                        <SelectItem key={category.id} value={category.id}>
                          {category.emoji && <span className="mr-2">{category.emoji}</span>}
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="note"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Note (Optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Add a note..."
                      className="resize-none"
                      {...field}
                      data-testid="input-transaction-note"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex gap-2 pt-4">
              <Button type="button" variant="outline" onClick={handleClose} className="flex-1" data-testid="button-cancel-transaction">
                Cancel
              </Button>
              <Button type="submit" className="flex-1" data-testid="button-save-transaction">
                {transaction ? "Update" : "Add"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
