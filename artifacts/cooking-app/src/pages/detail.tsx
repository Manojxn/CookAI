import { useMemo } from "react";
import { useRoute } from "wouter";
import { Layout } from "@/components/layout";
import { MealPlanView } from "@/components/meal-plan-view";
import { useGetMealPlan } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { MealPlanData } from "@/lib/types";
import { Link } from "wouter";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Detail() {
  const [, params] = useRoute("/history/:id");
  const id = Number(params?.id);

  const { data: plan, isLoading, error } = useGetMealPlan(id, { query: { enabled: !!id, queryKey: ["/api/meal-plans", id] } });

  const parsedContent = useMemo<MealPlanData | null>(() => {
    if (!plan?.generatedContent) return null;
    try {
      return JSON.parse(plan.generatedContent);
    } catch (e) {
      console.error("Failed to parse saved plan content", e);
      return null;
    }
  }, [plan]);

  if (isLoading) {
    return (
      <Layout>
        <div className="space-y-6">
          <div className="flex justify-center"><Skeleton className="h-12 w-3/4 max-w-lg" /></div>
          <div className="flex justify-center"><Skeleton className="h-6 w-full max-w-2xl" /></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8">
            <Skeleton className="h-64 rounded-xl" />
            <div className="md:col-span-2 space-y-4">
              <Skeleton className="h-20 rounded-xl" />
              <Skeleton className="h-20 rounded-xl" />
              <Skeleton className="h-20 rounded-xl" />
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (error || !plan || !parsedContent) {
    return (
      <Layout>
        <div className="text-center py-20">
          <h2 className="text-2xl font-bold text-destructive mb-2">Plan not found</h2>
          <p className="text-muted-foreground mb-6">This meal plan might have been deleted or doesn't exist.</p>
          <Link href="/history">
            <Button variant="outline"><ArrowLeft className="mr-2 h-4 w-4" /> Back to History</Button>
          </Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mb-8">
        <Link href="/history" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
          <ArrowLeft className="mr-1 h-4 w-4" /> Back to history
        </Link>
      </div>
      <MealPlanView data={parsedContent} />
    </Layout>
  );
}
