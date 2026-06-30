import { Router } from "express";
import { db, incidentsTable } from "@workspace/db";
import { sql, desc } from "drizzle-orm";

const router = Router();

const PATROL_REASONING: Record<string, string> = {
  robbery: "High robbery concentration; visible patrol presence reduces opportunistic crime",
  theft: "Elevated theft incidents near commercial zones; patrol to deter repeat offenders",
  burglary: "Residential burglary cluster; night patrol and community surveillance recommended",
  assault: "Assault hotspot near entertainment venues; weekend evening coverage critical",
};

router.get("/patrols", async (req, res) => {
  try {
    const rows = await db
      .select({
        district: incidentsTable.district,
        latitude: sql<number>`AVG(${incidentsTable.latitude})`,
        longitude: sql<number>`AVG(${incidentsTable.longitude})`,
        crimeType: incidentsTable.crimeType,
        count: sql<number>`count(*)`,
      })
      .from(incidentsTable)
      .groupBy(incidentsTable.district, incidentsTable.crimeType)
      .orderBy(sql`count(*) DESC`)
      .limit(12);

    const zones = rows.map((r, idx) => {
      const count = Number(r.count);
      let priority: string;
      if (count >= 15) priority = "critical";
      else if (count >= 10) priority = "high";
      else if (count >= 5) priority = "medium";
      else priority = "low";

      const timeSlots: Record<string, string> = {
        robbery: "18:00 - 02:00",
        theft: "09:00 - 18:00",
        burglary: "22:00 - 06:00",
        assault: "20:00 - 04:00",
      };

      return {
        id: idx + 1,
        latitude: parseFloat(Number(r.latitude).toFixed(6)),
        longitude: parseFloat(Number(r.longitude).toFixed(6)),
        priority,
        district: r.district,
        reasoning: PATROL_REASONING[r.crimeType] ?? "High crime concentration area",
        assignedUnits: priority === "critical" ? 4 : priority === "high" ? 3 : priority === "medium" ? 2 : 1,
        coverageRadius: priority === "critical" ? 800 : priority === "high" ? 600 : 400,
        timeSlot: timeSlots[r.crimeType] ?? null,
      };
    });

    res.json(zones);
  } catch (err) {
    req.log.error({ err }, "Failed to get patrol recommendations");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
