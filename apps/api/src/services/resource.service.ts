import { db } from "../lib/db";

// Inline types (mirrors @MarkNestt/shared-types)
interface CreateResourceBody {
  url: string;
  title: string;
  favicon?: string;
  context: string;
  category: string;
  reminderAt?: string;
}
interface UpdateResourceBody {
  url?: string;
  title?: string;
  favicon?: string;
  context?: string;
  category?: string;
  reminderAt?: string | null;
  status?: string;
}
interface ResourceFilters {
  status?: string;
  category?: string;
  search?: string;
  sortBy?: string;
  sortOrder?: string;
}

// ─────────────────────────────────────────────
// Row type from SQLite
// ─────────────────────────────────────────────

interface ResourceRow {
  id: string;
  url: string;
  title: string;
  favicon: string | null;
  context: string;
  category: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  reminderAt: string | null;
  completedAt: string | null;
  completionOutcome: string | null;
  completionNote: string | null;
}

function formatRow(r: ResourceRow) {
  return {
    id: r.id,
    url: r.url,
    title: r.title,
    favicon: r.favicon,
    context: r.context,
    category: r.category,
    status: r.status,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
    reminderAt: r.reminderAt,
    completedAt: r.completedAt,
    completionOutcome: r.completionOutcome,
    completionNote: r.completionNote,
  };
}

// ─────────────────────────────────────────────
// Resource Service
// ─────────────────────────────────────────────

export const ResourceService = {
  // ── List ──────────────────────────────────

  list(filters: ResourceFilters) {
    let sql = "SELECT * FROM Resource WHERE 1=1";
    const params: (string | number)[] = [];

    if (filters.status) {
      sql += " AND status = ?";
      params.push(filters.status);
    }
    if (filters.category) {
      sql += " AND category = ?";
      params.push(filters.category);
    }
    if (filters.search) {
      sql += " AND (title LIKE ? OR context LIKE ? OR url LIKE ?)";
      const q = `%${filters.search}%`;
      params.push(q, q, q);
    }

    const sortBy = filters.sortBy ?? "createdAt";
    const sortOrder = (filters.sortOrder ?? "desc").toUpperCase();
    const col = ["createdAt", "reminderAt", "category"].includes(sortBy)
      ? sortBy
      : "createdAt";

    if (col === "reminderAt") {
      // NULLs last regardless of order direction
      sql += ` ORDER BY CASE WHEN reminderAt IS NULL THEN 1 ELSE 0 END, reminderAt ${sortOrder}`;
    } else {
      sql += ` ORDER BY ${col} ${sortOrder}`;
    }

    const rows = db.prepare(sql).all(...params) as unknown as ResourceRow[];
    return rows.map(formatRow);
  },

  // ── Get single ────────────────────────────

  getById(id: string) {
    const row = db
      .prepare("SELECT * FROM Resource WHERE id = ?")
      .get(id) as unknown as ResourceRow | undefined;
    return row ? formatRow(row) : null;
  },

  // ── Create ────────────────────────────────

  create(body: CreateResourceBody) {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    db.prepare(
      `
      INSERT INTO Resource (id, url, title, favicon, context, category, status, createdAt, updatedAt, reminderAt)
      VALUES (?, ?, ?, ?, ?, ?, 'pending', ?, ?, ?)
    `,
    ).run(
      id,
      body.url,
      body.title,
      body.favicon ?? null,
      body.context,
      body.category,
      now,
      now,
      body.reminderAt ?? null,
    );

    return this.getById(id)!;
  },

  // ── Update ────────────────────────────────

  update(id: string, body: UpdateResourceBody) {
    const existing = this.getById(id);
    if (!existing) return null;

    const fields: string[] = ["updatedAt = ?"];
    const values: (string | null)[] = [new Date().toISOString()];

    if (body.url !== undefined) {
      fields.push("url = ?");
      values.push(body.url);
    }
    if (body.title !== undefined) {
      fields.push("title = ?");
      values.push(body.title);
    }
    if (body.favicon !== undefined) {
      fields.push("favicon = ?");
      values.push(body.favicon);
    }
    if (body.context !== undefined) {
      fields.push("context = ?");
      values.push(body.context);
    }
    if (body.category !== undefined) {
      fields.push("category = ?");
      values.push(body.category);
    }
    if (body.status !== undefined) {
      fields.push("status = ?");
      values.push(body.status);
    }
    if (body.reminderAt !== undefined) {
      fields.push("reminderAt = ?");
      values.push(body.reminderAt ?? null);
    }

    db.prepare(`UPDATE Resource SET ${fields.join(", ")} WHERE id = ?`).run(
      ...values,
      id,
    );
    return this.getById(id)!;
  },

  // ── Delete ────────────────────────────────

  delete(id: string) {
    const existing = this.getById(id);
    if (!existing) return false;
    db.prepare("DELETE FROM Resource WHERE id = ?").run(id);
    return true;
  },

  // ── Snooze ────────────────────────────────

  snooze(id: string, snoozeUntil: Date) {
    const existing = this.getById(id);
    if (!existing) return null;
    const now = new Date().toISOString();
    db.prepare(
      "UPDATE Resource SET status = 'snoozed', reminderAt = ?, updatedAt = ? WHERE id = ?",
    ).run(snoozeUntil.toISOString(), now, id);
    return this.getById(id)!;
  },

  // ── Complete ──────────────────────────────

  complete(id: string, outcome: string, note?: string) {
    const existing = this.getById(id);
    if (!existing) return null;
    const now = new Date().toISOString();
    db.prepare(
      `
      UPDATE Resource
      SET status = 'completed', completedAt = ?, completionOutcome = ?, completionNote = ?, updatedAt = ?
      WHERE id = ?
    `,
    ).run(now, outcome, note ?? null, now, id);
    return this.getById(id)!;
  },

  // ── Due Reminders ─────────────────────────

  getDueReminders() {
    const now = new Date().toISOString();
    const rows = db
      .prepare(
        `
      SELECT * FROM Resource
      WHERE status IN ('pending', 'snoozed')
        AND reminderAt IS NOT NULL
        AND reminderAt <= ?
      ORDER BY reminderAt ASC
    `,
      )
      .all(now) as unknown as ResourceRow[];
    return rows.map(formatRow);
  },
};
