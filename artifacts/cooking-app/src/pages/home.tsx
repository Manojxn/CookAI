import { useState, useRef, useEffect, type FormEvent } from "react";
import { Layout } from "@/components/layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { MealPlanData } from "@/lib/types";
import { MealPlanView } from "@/components/meal-plan-view";
import { useCreateMealPlan, getListMealPlansQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Sparkles, ChefHat } from "lucide-react";
import { Link } from "wouter";

export default function Home() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const createMutation = useCreateMealPlan();
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [streamText, setStreamText] = useState("");
  const [generatedPlan, setGeneratedPlan] = useState<MealPlanData | null>(null);
  const [hasSaved, setHasSaved] = useState(false);
  
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isGenerating && bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [streamText, isGenerating]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      dayDescription: formData.get("dayDescription") as string,
      budget: Number(formData.get("budget")),
      servings: Number(formData.get("servings")),
      dietaryPreferences: formData.get("dietaryPreferences") as string || undefined,
      cuisinePreferences: formData.get("cuisinePreferences") as string || undefined,
    };

    setIsGenerating(true);
    setStreamText("");
    setGeneratedPlan(null);
    setHasSaved(false);

    try {
      const BASE = import.meta.env.BASE_URL;
      const response = await fetch(`${BASE}api/meal-plans/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!response.body) throw new Error("No response body");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        
        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const chunk = JSON.parse(line.slice(6));
              if (chunk.content) {
                setStreamText(prev => prev + chunk.content);
              }
              if (chunk.done && chunk.fullContent) {
                try {
                  const parsed = JSON.parse(chunk.fullContent);
                  setGeneratedPlan(parsed);
                } catch (err) {
                  console.error("Failed to parse final JSON", err);
                  toast({ variant: "destructive", title: "Error parsing meal plan." });
                }
              }
              if (chunk.error) {
                toast({ variant: "destructive", title: "Generation failed", description: chunk.error });
                setIsGenerating(false);
                return;
              }
            } catch (err) {
              // ignore partial parse errors
            }
          }
        }
      }
    } catch (err: any) {
      toast({ variant: "destructive", title: "Error", description: err.message });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSave = () => {
    if (!generatedPlan) return;
    const dayDesc = (document.getElementById("dayDescription") as HTMLTextAreaElement)?.value || "Generated plan";
    const budget = Number((document.getElementById("budget") as HTMLInputElement)?.value || 0);
    const servings = Number((document.getElementById("servings") as HTMLInputElement)?.value || 1);

    createMutation.mutate({
      data: {
        title: generatedPlan.title,
        dayDescription: dayDesc,
        budget: budget,
        servings: servings,
        generatedContent: JSON.stringify(generatedPlan),
      }
    }, {
      onSuccess: () => {
        toast({ title: "Plan saved successfully!", description: "You can view it in your history." });
        setHasSaved(true);
        queryClient.invalidateQueries({ queryKey: getListMealPlansQueryKey() });
      },
      onError: (err: any) => {
        toast({ variant: "destructive", title: "Failed to save", description: err.message });
      }
    });
  };

  return (
    <Layout>
      <div className="max-w-2xl mx-auto mb-12 text-center space-y-4">
        <h1 className="text-4xl font-serif font-bold text-foreground tracking-tight sm:text-5xl">What's on the menu today?</h1>
        <p className="text-lg text-muted-foreground leading-relaxed">
          Describe your day, your budget, and what you crave. We'll generate a complete, structured meal plan with recipes and a grocery list.
        </p>
      </div>

      {!generatedPlan && !isGenerating && (
        <Card className="max-w-2xl mx-auto shadow-sm border-border/60" data-testid="form-generator">
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="dayDescription">How's your day looking?</Label>
                <Textarea 
                  id="dayDescription" 
                  name="dayDescription" 
                  required 
                  placeholder="e.g. I have back-to-back meetings until 3PM, then a workout. Need something quick for lunch but want to cook a nice dinner."
                  className="min-h-[120px] resize-none text-base bg-muted/20"
                  data-testid="form-day-description"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="budget">Daily Budget ($)</Label>
                  <Input id="budget" name="budget" type="number" required min="1" step="1" defaultValue="40" data-testid="form-budget" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="servings">Servings</Label>
                  <Input id="servings" name="servings" type="number" required min="1" step="1" defaultValue="2" data-testid="form-servings" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="dietaryPreferences">Dietary Preferences</Label>
                  <Input id="dietaryPreferences" name="dietaryPreferences" placeholder="e.g. Vegetarian, low carb" data-testid="form-diet" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cuisinePreferences">Cuisine Preferences</Label>
                  <Input id="cuisinePreferences" name="cuisinePreferences" placeholder="e.g. Italian, Thai" data-testid="form-cuisine" />
                </div>
              </div>

              <Button type="submit" className="w-full text-lg h-14 font-bold" data-testid="button-generate">
                <Sparkles className="mr-2 h-5 w-5" /> Generate Meal Plan
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {(isGenerating || streamText) && !generatedPlan && (
        <Card className="max-w-3xl mx-auto border-primary/20 shadow-md">
          <CardHeader className="pb-4 border-b border-border/50 bg-muted/10">
            <CardTitle className="flex items-center gap-2 text-primary">
              <Loader2 className="h-5 w-5 animate-spin" />
              Chefs are writing your plan...
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div 
              className="font-mono text-sm leading-relaxed text-muted-foreground whitespace-pre-wrap max-h-[60vh] overflow-y-auto"
              aria-live="polite"
            >
              {streamText}
              {isGenerating && <span className="inline-block w-2 h-4 bg-primary animate-pulse ml-1 align-middle" />}
              <div ref={bottomRef} />
            </div>
          </CardContent>
        </Card>
      )}

      {generatedPlan && (
        <div className="space-y-8 animate-in fade-in zoom-in-95 duration-500">
          <MealPlanView 
            data={generatedPlan} 
            onSave={!hasSaved ? handleSave : undefined}
            isSaving={createMutation.isPending}
          />
          {hasSaved && (
            <div className="text-center py-8">
              <div className="inline-flex items-center justify-center p-4 bg-primary/10 rounded-full mb-4">
                <ChefHat className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-4">Plan saved successfully!</h3>
              <div className="flex justify-center gap-4">
                <Button variant="outline" onClick={() => { setGeneratedPlan(null); setStreamText(""); }}>
                  Create another
                </Button>
                <Link href="/history" className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2">
                  View History
                </Link>
              </div>
            </div>
          )}
        </div>
      )}
    </Layout>
  );
}
