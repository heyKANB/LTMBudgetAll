import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { type Debt } from "@shared/schema";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";

interface AddDebtModalProps {
  isOpen: boolean;
  onClose: () => void;
  debt?: Debt | null;
}

const formSchema = z.object({
  name: z.string().min(1, "Debt name is required"),
  totalAmount: z.string().min(1, "Total amount is required"),
  currentBalance: z.string().min(1, "Current balance is required"),
  minimumPayment: z.string().optional(),
  interestRate: z.string().optional(),
  dueDate: z.string().optional(),
});

export function AddDebtModal({ isOpen, onClose, debt }: AddDebtModalProps) {
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      totalAmount: "",
      currentBalance: "",
      minimumPayment: "",
      interestRate: "",
      dueDate: "",
    },
  });

  useEffect(() => {
    if (debt) {
      form.reset({
        name: debt.name,
        totalAmount: debt.totalAmount,
        currentBalance: debt.currentBalance,
        minimumPayment: debt.minimumPayment || "",
        interestRate: debt.interestRate || "",
        dueDate: debt.dueDate || "",
      });
    } else {
      form.reset({
        name: "",
        totalAmount: "",
        currentBalance: "",
        minimumPayment: "",
        interestRate: "",
        dueDate: "",
      });
    }
  }, [debt, form]);

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    console.log("Debt form submitted with data:", data);
    
    const sanitizedData = {
      name: data.name,
      totalAmount: data.totalAmount,
      currentBalance: data.currentBalance,
      ...(data.minimumPayment && data.minimumPayment.trim() !== "" && { minimumPayment: data.minimumPayment }),
      ...(data.interestRate && data.interestRate.trim() !== "" && { interestRate: data.interestRate }),
      ...(data.dueDate && data.dueDate.trim() !== "" && { dueDate: data.dueDate }),
    };
    
    try {
      if (debt) {
        console.log("Updating debt:", debt.id);
        await apiRequest("PATCH", `/api/debts/${debt.id}`, sanitizedData);
        toast({
          title: "Debt updated",
          description: "The debt has been updated successfully.",
        });
      } else {
        console.log("Creating new debt");
        const response = await apiRequest("POST", "/api/debts", sanitizedData);
        console.log("Debt created successfully:", response);
        toast({
          title: "Debt added",
          description: "The debt has been added successfully.",
        });
      }
      queryClient.invalidateQueries({ queryKey: ["/api/debts"] });
      handleClose();
    } catch (error) {
      console.error("Error saving debt:", error);
      toast({
        title: "Error",
        description: "Failed to save debt.",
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
      <DialogContent className="max-w-md" data-testid="modal-add-debt">
        <DialogHeader>
          <DialogTitle>{debt ? "Edit Debt" : "Add Debt"}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Debt Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Credit Card" {...field} data-testid="input-debt-name" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="totalAmount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Original Amount</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                        <Input
                          type="number"
                          step="0.01"
                          placeholder="0.00"
                          className="pl-7"
                          {...field}
                          data-testid="input-debt-total"
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="currentBalance"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Current Balance</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                        <Input
                          type="number"
                          step="0.01"
                          placeholder="0.00"
                          className="pl-7"
                          {...field}
                          data-testid="input-debt-balance"
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="minimumPayment"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Minimum Payment (Optional)</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                      <Input
                        type="number"
                        step="0.01"
                        placeholder="0.00"
                        className="pl-7"
                        {...field}
                        data-testid="input-debt-minimum"
                      />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="interestRate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Interest Rate (Optional)</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input
                          type="number"
                          step="0.01"
                          placeholder="0.00"
                          {...field}
                          data-testid="input-debt-rate"
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">%</span>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="dueDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Due Date (Optional)</FormLabel>
                    <FormControl>
                      <Input
                        type="text"
                        placeholder="e.g., 15th"
                        {...field}
                        data-testid="input-debt-due-date"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="flex gap-2 pt-4">
              <Button type="button" variant="outline" onClick={handleClose} className="flex-1" data-testid="button-cancel-debt">
                Cancel
              </Button>
              <Button type="submit" className="flex-1" data-testid="button-save-debt">
                {debt ? "Update" : "Add"} Debt
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
