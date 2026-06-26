import { Router, Request, Response } from "express";
import { ResourceService } from "../services/resource.service";
import { ok, err } from "../lib/response";
import {
  CreateResourceSchema,
  UpdateResourceSchema,
  SnoozeResourceSchema,
  CompleteResourceSchema,
  ResourceQuerySchema,
} from "../lib/schemas";

const router = Router();

// ─────────────────────────────────────────────
// GET /resources
// List resources with optional filters + sorting
// ─────────────────────────────────────────────

router.get("/", async (req: Request, res: Response) => {
  const parsed = ResourceQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    return err(res, "Invalid query params", 400, parsed.error.flatten());
  }

  try {
    const resources = await ResourceService.list(parsed.data);
    return ok(res, resources);
  } catch (e) {
    return err(res, "Failed to fetch resources", 500);
  }
});

// ─────────────────────────────────────────────
// GET /resources/due
// Resources whose reminder time has passed — for the Electron widget
// ─────────────────────────────────────────────

router.get("/due", async (_req: Request, res: Response) => {
  try {
    const resources = await ResourceService.getDueReminders();
    return ok(res, resources);
  } catch (e) {
    return err(res, "Failed to fetch due reminders", 500);
  }
});

// ─────────────────────────────────────────────
// GET /resources/:id
// ─────────────────────────────────────────────

router.get("/:id", async (req: Request, res: Response) => {
  try {
    const resource = await ResourceService.getById(req.params.id);
    if (!resource) return err(res, "Resource not found", 404);
    return ok(res, resource);
  } catch (e) {
    return err(res, "Failed to fetch resource", 500);
  }
});

// ─────────────────────────────────────────────
// POST /resources
// Create a new resource (capture a link)
// ─────────────────────────────────────────────

router.post("/", async (req: Request, res: Response) => {
  const parsed = CreateResourceSchema.safeParse(req.body);
  if (!parsed.success) {
    return err(res, "Validation failed", 422, parsed.error.flatten());
  }

  try {
    const resource = await ResourceService.create(parsed.data);
    return ok(res, resource, 201);
  } catch (e) {
    return err(res, "Failed to create resource", 500);
  }
});

// ─────────────────────────────────────────────
// PUT /resources/:id
// Update a resource (title, context, category, reminder, status)
// ─────────────────────────────────────────────

router.put("/:id", async (req: Request, res: Response) => {
  const parsed = UpdateResourceSchema.safeParse(req.body);
  if (!parsed.success) {
    return err(res, "Validation failed", 422, parsed.error.flatten());
  }

  try {
    const resource = await ResourceService.update(req.params.id, parsed.data);
    if (!resource) return err(res, "Resource not found", 404);
    return ok(res, resource);
  } catch (e) {
    return err(res, "Failed to update resource", 500);
  }
});

// ─────────────────────────────────────────────
// DELETE /resources/:id
// ─────────────────────────────────────────────

router.delete("/:id", async (req: Request, res: Response) => {
  try {
    const deleted = await ResourceService.delete(req.params.id);
    if (!deleted) return err(res, "Resource not found", 404);
    return ok(res, { id: req.params.id, deleted: true });
  } catch (e) {
    return err(res, "Failed to delete resource", 500);
  }
});

// ─────────────────────────────────────────────
// POST /resources/:id/snooze
// Push the reminder forward in time
// ─────────────────────────────────────────────

router.post("/:id/snooze", async (req: Request, res: Response) => {
  const parsed = SnoozeResourceSchema.safeParse(req.body);
  if (!parsed.success) {
    return err(res, "Validation failed", 422, parsed.error.flatten());
  }

  const snoozeUntil = new Date(parsed.data.snoozeUntil);
  if (snoozeUntil <= new Date()) {
    return err(res, "snoozeUntil must be in the future", 422);
  }

  try {
    const resource = await ResourceService.snooze(req.params.id, snoozeUntil);
    if (!resource) return err(res, "Resource not found", 404);
    return ok(res, resource);
  } catch (e) {
    return err(res, "Failed to snooze resource", 500);
  }
});

// ─────────────────────────────────────────────
// POST /resources/:id/complete
// Mark as done + capture reflection
// ─────────────────────────────────────────────

router.post("/:id/complete", async (req: Request, res: Response) => {
  const parsed = CompleteResourceSchema.safeParse(req.body);
  if (!parsed.success) {
    return err(res, "Validation failed", 422, parsed.error.flatten());
  }

  try {
    const resource = await ResourceService.complete(
      req.params.id,
      parsed.data.outcome,
      parsed.data.note
    );
    if (!resource) return err(res, "Resource not found", 404);
    return ok(res, resource);
  } catch (e) {
    return err(res, "Failed to complete resource", 500);
  }
});

export default router;
