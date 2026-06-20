import { Router, type IRouter } from "express";
import { eq, avg, sum } from "drizzle-orm";
import { db, mealPlansTable } from "@workspace/db";
import { ai } from "@workspace/integrations-gemini-ai";
import {
  CreateMealPlanBody,
  GetMealPlanParams,
  DeleteMealPlanParams,
  GenerateMealPlanBody,
} from "@workspace/api-zod";
import { logger } from "../../lib/logger";

const router: IRouter = Router();

const MEAL_PLAN_SYSTEM_PROMPT = `You are an expert personal chef and nutritionist. Generate a detailed, practical cooking to-do list based on the user's day.

Return ONLY a valid JSON object (no markdown, no code blocks) with this exact structure:
{
  "title": "Brief descriptive title for the meal plan",
  "summary": "2-3 sentence overview of the plan",
  "budgetAnalysis": {
    "totalEstimated": 0.00,
    "breakdown": { "breakfast": 0.00, "lunch": 0.00, "dinner": 0.00 },
    "feasible": true,
    "tips": "Budget tips if needed"
  },
  "meals": {
    "breakfast": {
      "name": "Meal name",
      "description": "Brief description",
      "prepTime": "X mins",
      "cookTime": "X mins",
      "estimatedCost": 0.00,
      "todoList": ["Step 1", "Step 2"],
      "ingredients": [{ "item": "Item name", "amount": "quantity", "estimatedCost": 0.00 }],
      "substitutions": [{ "original": "ingredient", "substitute": "alternative", "reason": "why" }],
      "nutritionHighlights": "Brief nutrition note"
    },
    "lunch": {},
    "dinner": {}
  },
  "groceryList": [
    { "item": "Item name", "amount": "quantity", "estimatedCost": 0.00, "category": "Produce" }
  ],
  "totalTodoCount": 0,
  "cookingTips": ["Tip 1", "Tip 2"]
}`;

// IMPORTANT: Specific paths must come before /:id to avoid being matched as IDs

router.post("/meal-plans/generate", async (req, res): Promise<void> => {
  const parsed = GenerateMealPlanBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { dayDescription, budget, dietaryPreferences, servings, cuisinePreferences } = parsed.data;

  const userPrompt = `My day: ${dayDescription}

Daily budget: $${budget} USD
Servings: ${servings ?? 1} person(s)
${dietaryPreferences ? `Dietary preferences/restrictions: ${dietaryPreferences}` : ""}
${cuisinePreferences ? `Cuisine preferences: ${cuisinePreferences}` : ""}

Generate a complete cooking to-do list with breakfast, lunch, and dinner meal plans, grocery list, substitutions, and budget analysis.`;

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");

  try {
    let fullResponse = "";

    const stream = await ai.models.generateContentStream({
      model: "gemini-2.5-flash",
      contents: [{ role: "user", parts: [{ text: userPrompt }] }],
      config: {
        systemInstruction: MEAL_PLAN_SYSTEM_PROMPT,
        maxOutputTokens: 8192,
        temperature: 0.7,
      },
    });

    for await (const chunk of stream) {
      const text = chunk.text;
      if (text) {
        fullResponse += text;
        res.write(`data: ${JSON.stringify({ content: text })}\n\n`);
      }
    }

    res.write(`data: ${JSON.stringify({ done: true, fullContent: fullResponse })}\n\n`);
    res.end();
  } catch (err) {
    req.log.error({ err }, "Error generating meal plan");
    res.write(`data: ${JSON.stringify({ error: "Failed to generate meal plan. Please try again." })}\n\n`);
    res.end();
  }
});

router.get("/meal-plans/stats", async (req, res): Promise<void> => {
  try {
    const [stats] = await db
      .select({
        totalPlans: db.$count(mealPlansTable),
        averageBudget: avg(mealPlansTable.budget),
        totalServings: sum(mealPlansTable.servings),
      })
      .from(mealPlansTable);

    res.json({
      totalPlans: Number(stats?.totalPlans ?? 0),
      averageBudget: Number(stats?.averageBudget ?? 0),
      totalServings: Number(stats?.totalServings ?? 0),
    });
  } catch (err) {
    req.log.error({ err }, "Error fetching stats");
    res.status(500).json({ error: "Failed to fetch stats" });
  }
});

router.get("/meal-plans", async (req, res): Promise<void> => {
  try {
    const plans = await db
      .select()
      .from(mealPlansTable)
      .orderBy(mealPlansTable.createdAt);
    res.json(plans);
  } catch (err) {
    req.log.error({ err }, "Error fetching meal plans");
    res.status(500).json({ error: "Failed to fetch meal plans" });
  }
});

router.post("/meal-plans", async (req, res): Promise<void> => {
  const parsed = CreateMealPlanBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  try {
    const [plan] = await db.insert(mealPlansTable).values(parsed.data).returning();
    res.status(201).json(plan);
  } catch (err) {
    req.log.error({ err }, "Error creating meal plan");
    res.status(500).json({ error: "Failed to save meal plan" });
  }
});

router.get("/meal-plans/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetMealPlanParams.safeParse({ id: raw });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  try {
    const [plan] = await db
      .select()
      .from(mealPlansTable)
      .where(eq(mealPlansTable.id, params.data.id));

    if (!plan) {
      res.status(404).json({ error: "Meal plan not found" });
      return;
    }

    res.json(plan);
  } catch (err) {
    req.log.error({ err }, "Error fetching meal plan");
    res.status(500).json({ error: "Failed to fetch meal plan" });
  }
});

router.delete("/meal-plans/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = DeleteMealPlanParams.safeParse({ id: raw });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  try {
    const [deleted] = await db
      .delete(mealPlansTable)
      .where(eq(mealPlansTable.id, params.data.id))
      .returning();

    if (!deleted) {
      res.status(404).json({ error: "Meal plan not found" });
      return;
    }

    res.sendStatus(204);
  } catch (err) {
    req.log.error({ err }, "Error deleting meal plan");
    res.status(500).json({ error: "Failed to delete meal plan" });
  }
});

export default router;
