import { Router, Request, Response } from "express";
import { CategoryService } from "../services/category.service";
import { ok, err } from "../lib/response";
import { CreateCategorySchema } from "../lib/schemas";

const router = Router();

// GET /categories
router.get("/", async (_req: Request, res: Response) => {
  try {
    const categories = await CategoryService.list();
    return ok(res, categories);
  } catch (e) {
    return err(res, "Failed to fetch categories", 500);
  }
});

// POST /categories
router.post("/", async (req: Request, res: Response) => {
  const parsed = CreateCategorySchema.safeParse(req.body);
  if (!parsed.success) {
    return err(res, "Validation failed", 422, parsed.error.flatten());
  }

  try {
    const category = await CategoryService.create(parsed.data.name);
    return ok(res, category, 201);
  } catch (e: any) {
    // Unique constraint
    if (e?.code === "P2002") {
      return err(res, "Category already exists", 409);
    }
    return err(res, "Failed to create category", 500);
  }
});

// DELETE /categories/:id
router.delete("/:id", async (req: Request, res: Response) => {
  try {
    const deleted = await CategoryService.delete(req.params.id);
    if (!deleted) return err(res, "Category not found", 404);
    return ok(res, { id: req.params.id, deleted: true });
  } catch (e: any) {
    if (e?.message === "Cannot delete default categories") {
      return err(res, e.message, 403);
    }
    return err(res, "Failed to delete category", 500);
  }
});

export default router;
