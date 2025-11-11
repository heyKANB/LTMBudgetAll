import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DollarSign, Target, TrendingDown, Wallet } from "lucide-react";

export default function Landing() {
  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      <header className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary text-primary-foreground">
              <DollarSign className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-bold">Let's Talk Budgets</h1>
          </div>
          <Button onClick={handleLogin} size="lg" data-testid="button-login">
            Log In
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-20">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-4xl md:text-6xl font-bold mb-6">
            Take Control of Your Money
          </h2>
          <p className="text-xl text-muted-foreground mb-8">
            Zero-based budgeting made simple. Give every dollar a job and watch your financial goals become reality.
          </p>
          <Button onClick={handleLogin} size="lg" className="text-lg px-8 py-6" data-testid="button-login-hero">
            Get Started Free
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          <Card>
            <CardHeader>
              <Wallet className="w-12 h-12 mb-4 text-primary" />
              <CardTitle>Zero-Based Budgeting</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Assign every dollar a purpose. Start each month knowing exactly where your money will go.
              </CardDescription>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <Target className="w-12 h-12 mb-4 text-primary" />
              <CardTitle>Savings Goals</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Set and track goals for emergency funds, vacations, home purchases, and more.
              </CardDescription>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <TrendingDown className="w-12 h-12 mb-4 text-primary" />
              <CardTitle>Debt Tracking</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Monitor your debt payoff progress and see how close you are to financial freedom.
              </CardDescription>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <DollarSign className="w-12 h-12 mb-4 text-primary" />
              <CardTitle>Track Spending</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Record every transaction and compare actual spending against your planned budget.
              </CardDescription>
            </CardContent>
          </Card>
        </div>

        <div className="text-center">
          <h3 className="text-2xl font-bold mb-4">Ready to transform your finances?</h3>
          <p className="text-muted-foreground mb-6">
            Join thousands of people who have taken control of their money
          </p>
          <Button onClick={handleLogin} size="lg" variant="outline" data-testid="button-login-bottom">
            Sign In to Continue
          </Button>
        </div>
      </main>

      <footer className="container mx-auto px-4 py-8 border-t mt-20">
        <p className="text-center text-muted-foreground text-sm">
          © {new Date().getFullYear()} Let's Talk Budgets. All rights reserved.
        </p>
      </footer>
    </div>
  );
}
