import { type MouseEvent } from "react";
import { Layout } from "@/components/layout";
import { useListMealPlans, useGetMealPlanStats, useDeleteMealPlan, getListMealPlansQueryKey, getGetMealPlanStatsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Trash2, ChevronRight, Calendar, Users, DollarSign, ChefHat } from "lucide-react";
import { format } from "date-fns";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

export default function History() {
  const { data: plans, isLoading: plansLoading } = useListMealPlans();
  const { data: stats, isLoading: statsLoading } = useGetMealPlanStats();
  const deleteMutation = useDeleteMealPlan();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const handleDelete = (id: number, e: MouseEvent) => {
    e.preventDefault();
    if (!confirm("Are you sure you want to delete this plan?")) return;
    
    deleteMutation.mutate({ id }, {
      onSuccess: () => {
        toast({ title: "Plan deleted" });
        queryClient.invalidateQueries({ queryKey: getListMealPlansQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetMealPlanStatsQueryKey() });
      },
      onError: (err: any) => {
        toast({ variant: "destructive", title: "Failed to delete", description: err.message });
      }
    });
  };

  return (
    <Layout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-serif font-bold tracking-tight text-foreground">Your Culinary History</h1>
          <p className="text-muted-foreground mt-2">Past meal plans, saved for when inspiration runs dry.</p>
        </div>

        {!statsLoading && stats && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="bg-primary text-primary-foreground border-none">
              <CardContent className="p-6 flex flex-col justify-center items-center text-center space-y-2">
                <ChefHat className="h-6 w-6 opacity-80" />
                <div className="text-3xl font-bold" data-testid="stat-total-plans">{stats.totalPlans}</div>
                <div className="text-sm font-medium opacity-90 uppercase tracking-wider">Plans Created</div>
              </CardContent>
            </Card>
            <Card className="bg-card">
              <CardContent className="p-6 flex flex-col justify-center items-center text-center space-y-2">
                <DollarSign className="h-6 w-6 text-muted-foreground" />
                <div className="text-3xl font-bold text-foreground" data-testid="stat-avg-budget">${stats.averageBudget.toFixed(2)}</div>
                <div className="text-sm text-muted-foreground uppercase tracking-wider">Avg Budget</div>
              </CardContent>
            </Card>
            <Card className="bg-card">
              <CardContent className="p-6 flex flex-col justify-center items-center text-center space-y-2">
                <Users className="h-6 w-6 text-muted-foreground" />
                <div className="text-3xl font-bold text-foreground" data-testid="stat-total-servings">{stats.totalServings}</div>
                <div className="text-sm text-muted-foreground uppercase tracking-wider">Total Servings</div>
              </CardContent>
            </Card>
          </div>
        )}

        {plansLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map(i => (
              <Card key={i} className="h-48 animate-pulse bg-muted/20 border-border/50" />
            ))}
          </div>
        ) : plans?.length === 0 ? (
          <div className="text-center py-20 bg-muted/10 rounded-xl border border-dashed">
            <ChefHat className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-20" />
            <h3 className="text-lg font-medium text-foreground mb-2">No plans saved yet</h3>
            <p className="text-muted-foreground mb-6">Your history is a blank canvas. Let's get cooking.</p>
            <Link href="/" className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2">
              Generate a Plan
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4">
            {plans?.map((plan) => (
              <Link key={plan.id} href={`/history/${plan.id}`} className="block group">
                <Card className="h-full transition-all duration-200 hover:shadow-md hover:border-primary/50 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-full -z-10 group-hover:scale-110 transition-transform duration-500" />
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start gap-4">
                      <CardTitle className="text-xl font-serif leading-tight group-hover:text-primary transition-colors" data-testid={`plan-title-${plan.id}`}>
                        {plan.title}
                      </CardTitle>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 -mt-1 -mr-2 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={(e) => handleDelete(plan.id, e)}
                        data-testid={`btn-delete-${plan.id}`}
                      >
                        <Trash2 className="h-4 w-4" />
                        <span className="sr-only">Delete</span>
                      </Button>
                    </div>
                    <CardDescription className="flex items-center gap-1.5 text-xs">
                      <Calendar className="h-3 w-3" /> {format(new Date(plan.createdAt), "MMM d, yyyy")}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pb-3">
                    <p className="text-sm text-muted-foreground line-clamp-2">{plan.dayDescription}</p>
                  </CardContent>
                  <CardFooter className="flex justify-between items-center pt-0">
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="secondary" className="font-mono text-xs bg-muted/50">${plan.budget}</Badge>
                      <Badge variant="outline" className="text-xs"><Users className="h-3 w-3 mr-1" /> {plan.servings}</Badge>
                      {plan.dietaryPreferences && <Badge variant="outline" className="text-xs bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800/50">{plan.dietaryPreferences}</Badge>}
                    </div>
                    <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                  </CardFooter>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
