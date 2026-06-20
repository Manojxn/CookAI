export interface MealPlanData {
  title: string;
  summary: string;
  budgetAnalysis: {
    totalEstimated: number;
    breakdown: {
      breakfast: number;
      lunch: number;
      dinner: number;
    };
    feasible: boolean;
    tips: string;
  };
  meals: {
    breakfast: Meal;
    lunch: Meal;
    dinner: Meal;
  };
  groceryList: GroceryItem[];
  totalTodoCount: number;
  cookingTips: string[];
}

export interface Meal {
  name: string;
  description: string;
  prepTime: string;
  cookTime: string;
  estimatedCost: number;
  todoList: string[];
  ingredients: { item: string; amount: string; estimatedCost: number }[];
  substitutions: { original: string; substitute: string; reason: string }[];
  nutritionHighlights: string;
}

export interface GroceryItem {
  item: string;
  amount: string;
  estimatedCost: number;
  category: "Produce" | "Protein" | "Dairy" | "Pantry" | "Other";
}
