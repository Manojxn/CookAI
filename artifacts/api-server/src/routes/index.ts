import { Router, type IRouter } from "express";
import healthRouter from "./health";
import mealPlansRouter from "./meal-plans";

const router: IRouter = Router();

router.use(healthRouter);
router.use(mealPlansRouter);

export default router;
