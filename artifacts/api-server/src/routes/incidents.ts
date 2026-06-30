import { Router } from "express";
import { db, incidentsTable, insertIncidentSchema, updateIncidentSchema } from "@workspace/db";
import { eq, and, gte, lte, sql } from "drizzle-orm";
import { CreateIncidentBody, ListIncidentsQueryParams, UpdateIncidentBody } from "@workspace/api-zod";

const router = Router();

router.get("/incidents", async (req, res) => {
  try {
    const query = req.query as Record<string, string>;
    const conditions = [];

    if (query.crimeType) {
      conditions.push(eq(incidentsTable.crimeType, query.crimeType as any));
    }
    if (query.district) {
      conditions.push(eq(incidentsTable.district, query.district));
    }
    if (query.severity) {
      conditions.push(eq(incidentsTable.severity, query.severity as any));
    }
    if (query.startDate) {
      conditions.push(gte(incidentsTable.occurredAt, new Date(query.startDate)));
    }
    if (query.endDate) {
      conditions.push(lte(incidentsTable.occurredAt, new Date(query.endDate)));
    }

    const limit = query.limit ? parseInt(query.limit) : 500;
    const offset = query.offset ? parseInt(query.offset) : 0;

    const rows = await db
      .select()
      .from(incidentsTable)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .limit(limit)
      .offset(offset)
      .orderBy(sql`${incidentsTable.occurredAt} DESC`);

    const result = rows.map((r) => ({
      ...r,
      occurredAt: r.occurredAt.toISOString(),
      createdAt: r.createdAt.toISOString(),
      updatedAt: r.updatedAt.toISOString(),
    }));

    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Failed to list incidents");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/incidents", async (req, res) => {
  try {
    const parsed = CreateIncidentBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }

    const body = parsed.data;
    const [row] = await db
      .insert(incidentsTable)
      .values({
        crimeType: body.crimeType as any,
        description: body.description ?? null,
        latitude: body.latitude,
        longitude: body.longitude,
        district: body.district,
        location: body.location ?? null,
        severity: body.severity as any,
        status: (body.status as any) ?? "reported",
        occurredAt: new Date(body.occurredAt),
      })
      .returning();

    res.status(201).json({
      ...row,
      occurredAt: row.occurredAt.toISOString(),
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to create incident");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/incidents/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [row] = await db.select().from(incidentsTable).where(eq(incidentsTable.id, id));
    if (!row) {
      res.status(404).json({ error: "Not found" });
      return;
    }
    res.json({
      ...row,
      occurredAt: row.occurredAt.toISOString(),
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get incident");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/incidents/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const parsed = UpdateIncidentBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }

    const updates: Record<string, any> = { updatedAt: new Date() };
    const body = parsed.data;
    if (body.crimeType) updates.crimeType = body.crimeType;
    if (body.description !== undefined) updates.description = body.description;
    if (body.severity) updates.severity = body.severity;
    if (body.status) updates.status = body.status;

    const [row] = await db
      .update(incidentsTable)
      .set(updates)
      .where(eq(incidentsTable.id, id))
      .returning();

    if (!row) {
      res.status(404).json({ error: "Not found" });
      return;
    }

    res.json({
      ...row,
      occurredAt: row.occurredAt.toISOString(),
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to update incident");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/incidents/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(incidentsTable).where(eq(incidentsTable.id, id));
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to delete incident");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
