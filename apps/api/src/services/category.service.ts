import { db } from "../lib/db";

interface CategoryRow {
  id: string;
  name: string;
  isDefault: number;
  createdAt: string;
}

function row(r: unknown): CategoryRow { return r as CategoryRow; }
function rows(r: unknown): CategoryRow[] { return r as CategoryRow[]; }

export const CategoryService = {
  list() {
    return rows(db.prepare("SELECT * FROM Category ORDER BY name ASC").all());
  },

  create(name: string) {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    db.prepare("INSERT INTO Category (id, name, isDefault, createdAt) VALUES (?, ?, 0, ?)").run(id, name, now);
    return row(db.prepare("SELECT * FROM Category WHERE id = ?").get(id));
  },

  delete(id: string) {
    const existing = db.prepare("SELECT * FROM Category WHERE id = ?").get(id);
    if (!existing) return false;
    const r = row(existing);
    if (r.isDefault) throw new Error("Cannot delete default categories");
    db.prepare("DELETE FROM Category WHERE id = ?").run(id);
    return true;
  },
};
