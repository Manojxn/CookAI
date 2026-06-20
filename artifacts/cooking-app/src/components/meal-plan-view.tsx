import { MealPlanData, Meal } from "@/lib/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { CheckCircle2, Clock, DollarSign, Leaf, Utensils, AlertTriangle, Lightbulb, ChefHat } from "lucide-react";
import { Button } from "@/components/ui/button";

export function MealPlanView({ data, onSave, isSaving }: { data: MealPlanData; onSave?: () => void; isSaving?: boolean }) {
  const { title, summary, budgetAnalysis, meals, groceryList, cookingTips } = data;

  const renderMeal = (mealKey: "breakfast" | "lunch" | "dinner", mealData: Meal) => {
    return (
      <AccordionItem value={mealKey} data-testid={`meal-${mealKey}`} className="border rounded-lg mb-4 px-4 bg-card hover:bg-muted/10 transition-colors">
        <AccordionTrigger className="hover:no-underline py-4">
          <div className="flex flex-col items-start text-left w-full gap-1 pr-4">
            <div className="flex items-center justify-between w-full">
              <div className="flex items-center gap-2">
                <span className="uppercase text-xs font-bold tracking-wider text-muted-foreground">{mealKey}</span>
                <Badge variant="secondary" className="bg-primary/10 text-primary hover:bg-primary/20">
                  ${mealData.estimatedCost.toFixed(2)}
                </Badge>
              </div>
              <div className="flex items-center text-xs text-muted-foreground gap-3">
                <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {mealData.prepTime} prep</span>
                <span className="flex items-center gap-1"><Utensils className="h-3 w-3" /> {mealData.cookTime} cook</span>
              </div>
            </div>
            <h3 className="font-serif font-bold text-xl text-foreground mt-1">{mealData.name}</h3>
            <p className="text-sm text-muted-foreground line-clamp-1">{mealData.description}</p>
          </div>
        </AccordionTrigger>
        <AccordionContent className="pt-2 pb-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <h4 className="font-bold text-sm text-foreground flex items-center gap-2 mb-2"><CheckCircle2 className="h-4 w-4 text-primary" /> Todo List</h4>
                <ul className="space-y-2">
                  {mealData.todoList.map((todo, idx) => (
                    <li key={idx} className="text-sm text-muted-foreground flex items-start gap-2">
                      <span className="bg-muted text-muted-foreground rounded-full w-5 h-5 flex items-center justify-center text-[10px] shrink-0 mt-0.5">{idx + 1}</span>
                      <span>{todo}</span>
                    </li>
                  ))}
                </ul>
              </div>
              {mealData.substitutions.length > 0 && (
                <div className="bg-amber-50 dark:bg-amber-950/30 p-3 rounded-md border border-amber-100 dark:border-amber-900/50">
                  <h4 className="font-bold text-xs text-amber-800 dark:text-amber-500 uppercase tracking-wider mb-2 flex items-center gap-1">
                    <AlertTriangle className="h-3 w-3" /> Substitutions
                  </h4>
                  <ul className="space-y-1.5">
                    {mealData.substitutions.map((sub, idx) => (
                      <li key={idx} className="text-sm text-amber-900/80 dark:text-amber-200/80">
                        <span className="line-through mr-1">{sub.original}</span> &rarr; <span className="font-semibold">{sub.substitute}</span>
                        <div className="text-xs opacity-75">{sub.reason}</div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
            <div className="space-y-4">
              <div>
                <h4 className="font-bold text-sm text-foreground flex items-center gap-2 mb-2"><Leaf className="h-4 w-4 text-primary" /> Ingredients</h4>
                <ul className="space-y-1.5">
                  {mealData.ingredients.map((ing, idx) => (
                    <li key={idx} className="text-sm flex justify-between items-center border-b border-border/50 pb-1 last:border-0">
                      <span className="text-foreground">{ing.item}</span>
                      <span className="text-muted-foreground font-medium text-xs">{ing.amount} <span className="text-muted-foreground/50 ml-1">(${ing.estimatedCost.toFixed(2)})</span></span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="bg-primary/5 p-3 rounded-md border border-primary/10">
                <h4 className="font-bold text-xs text-primary uppercase tracking-wider mb-1">Nutrition Highlight</h4>
                <p className="text-sm text-muted-foreground">{mealData.nutritionHighlights}</p>
              </div>
            </div>
          </div>
        </AccordionContent>
      </AccordionItem>
    );
  };

  const categories = Array.from(new Set(groceryList.map(g => g.category)));

  return (
    <article className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700" data-testid="meal-plan-view">
      <header className="text-center space-y-4 max-w-3xl mx-auto">
        <h1 className="text-3xl md:text-5xl font-serif font-bold text-foreground tracking-tight" data-testid="plan-title">{title}</h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed" data-testid="plan-summary">{summary}</p>
        {onSave && (
          <div className="pt-4">
            <Button size="lg" onClick={onSave} disabled={isSaving} data-testid="button-save-plan" className="shadow-lg hover:shadow-xl transition-all">
              {isSaving ? "Saving..." : "Save this Meal Plan"}
            </Button>
          </div>
        )}
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className={`md:col-span-1 border-t-4 ${budgetAnalysis.feasible ? "border-t-primary" : "border-t-destructive"}`}>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg"><DollarSign className="h-5 w-5" /> Budget Analysis</CardTitle>
            <CardDescription>
              {budgetAnalysis.feasible ? "Within your limits" : "Over budget"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-end">
              <span className="text-sm text-muted-foreground">Total Estimated</span>
              <span className="text-3xl font-bold">${budgetAnalysis.totalEstimated.toFixed(2)}</span>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Breakfast</span>
                <span className="font-medium text-foreground">${budgetAnalysis.breakdown.breakfast.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Lunch</span>
                <span className="font-medium text-foreground">${budgetAnalysis.breakdown.lunch.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Dinner</span>
                <span className="font-medium text-foreground">${budgetAnalysis.breakdown.dinner.toFixed(2)}</span>
              </div>
            </div>
            <Separator />
            <p className="text-sm text-muted-foreground italic"><Lightbulb className="inline h-3 w-3 mr-1" />{budgetAnalysis.tips}</p>
          </CardContent>
        </Card>

        <div className="md:col-span-2 space-y-6">
          <section aria-label="Meals">
            <h2 className="text-2xl font-serif font-bold mb-4 text-foreground flex items-center gap-2">
              <Utensils className="h-6 w-6 text-primary" /> Daily Menu
            </h2>
            <Accordion type="multiple" defaultValue={["dinner"]} className="w-full">
              {renderMeal("breakfast", meals.breakfast)}
              {renderMeal("lunch", meals.lunch)}
              {renderMeal("dinner", meals.dinner)}
            </Accordion>
          </section>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <section aria-label="Grocery List">
          <Card className="h-full bg-muted/30 border-dashed">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl"><Leaf className="h-5 w-5 text-primary" /> Grocery List</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6" data-testid="grocery-list">
                {categories.map(cat => (
                  <div key={cat}>
                    <h4 className="font-bold text-sm text-foreground uppercase tracking-wider mb-3 pb-1 border-b">{cat}</h4>
                    <ul className="space-y-2">
                      {groceryList.filter(g => g.category === cat).map((item, idx) => (
                        <li key={idx} className="flex justify-between items-center text-sm">
                          <div className="flex items-center gap-2">
                            <div className="w-1.5 h-1.5 rounded-full bg-primary/40" />
                            <span className="text-foreground">{item.item}</span>
                            <span className="text-muted-foreground text-xs">({item.amount})</span>
                          </div>
                          <span className="text-muted-foreground/70 text-xs font-mono">${item.estimatedCost.toFixed(2)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </section>

        <section aria-label="Cooking Tips">
          <Card className="h-full border-none shadow-md bg-gradient-to-br from-primary/10 to-primary/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl text-primary"><ChefHat className="h-5 w-5" /> Pro Tips</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-4">
                {cookingTips.map((tip, idx) => (
                  <li key={idx} className="flex gap-3">
                    <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                    <span className="text-foreground/90 text-sm leading-relaxed">{tip}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </section>
      </div>
    </article>
  );
}
