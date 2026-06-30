import { Router } from "express";
import { db, incidentsTable } from "@workspace/db";
import { eq, and, gte, lte, sql } from "drizzle-orm";

const router = Router();

// Simple K-Means-style clustering: group nearby incidents into hotspot zones
function clusterIncidents(incidents: any[], epsilon = 0.015) {
  const clusters: any[][] = [];
  const visited = new Set<number>();

  for (let i = 0; i < incidents.length; i++) {
    if (visited.has(i)) continue;
    const cluster = [incidents[i]];
    visited.add(i);

    for (let j = 0; j < incidents.length; j++) {
      if (visited.has(j)) continue;
      const dist = Math.sqrt(
        Math.pow(incidents[i].latitude - incidents[j].latitude, 2) +
          Math.pow(incidents[i].longitude - incidents[j].longitude, 2)
      );
      if (dist < epsilon) {
        cluster.push(incidents[j]);
        visited.add(j);
      }
    }

    if (cluster.length >= 2) clusters.push(cluster);
  }

  return clusters;
}

router.get("/hotspots", async (req, res) => {
  try {
    const crimeType = req.query.crimeType as string | undefined;
    const riskLevel = req.query.riskLevel as string | undefined;

    const conditions: any[] = [];
    if (crimeType) conditions.push(eq(incidentsTable.crimeType, crimeType as any));

    const incidents = await db
      .select()
      .from(incidentsTable)
      .where(conditions.length > 0 ? conditions[0] : undefined)
      .limit(1000);

    const clusters = clusterIncidents(incidents);

    const hotspots = clusters
      .map((cluster, idx) => {
        const centroidLat = cluster.reduce((s, r) => s + r.latitude, 0) / cluster.length;
        const centroidLng = cluster.reduce((s, r) => s + r.longitude, 0) / cluster.length;
        const crimeTypes = [...new Set(cluster.map((r) => r.crimeType))];
        const district = cluster[0].district;

        let riskLvl: string;
        if (cluster.length >= 12) riskLvl = "critical";
        else if (cluster.length >= 7) riskLvl = "high";
        else if (cluster.length >= 4) riskLvl = "medium";
        else riskLvl = "low";

        return {
          id: idx + 1,
          centroidLat,
          centroidLng,
          radius: Math.min(600 + cluster.length * 40, 1200),
          riskLevel: riskLvl,
          incidentCount: cluster.length,
          crimeTypes,
          district,
          label: `${district} Cluster ${idx + 1}`,
        };
      })
      .filter((h) => !riskLevel || h.riskLevel === riskLevel)
      .sort((a, b) => b.incidentCount - a.incidentCount);

    res.json(hotspots);
  } catch (err) {
    req.log.error({ err }, "Failed to get hotspots");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/hotspots/heatmap", async (req, res) => {
  try {
    const crimeType = req.query.crimeType as string | undefined;
    const startDate = req.query.startDate as string | undefined;
    const endDate = req.query.endDate as string | undefined;

    const conditions: any[] = [];
    if (crimeType) conditions.push(eq(incidentsTable.crimeType, crimeType as any));
    if (startDate) conditions.push(gte(incidentsTable.occurredAt, new Date(startDate)));
    if (endDate) conditions.push(lte(incidentsTable.occurredAt, new Date(endDate)));

    const incidents = await db
      .select({
        latitude: incidentsTable.latitude,
        longitude: incidentsTable.longitude,
        severity: incidentsTable.severity,
      })
      .from(incidentsTable)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .limit(2000);

    const severityWeight: Record<string, number> = {
      low: 0.25,
      medium: 0.5,
      high: 0.75,
      critical: 1.0,
    };

    const points = incidents.map((r) => ({
      lat: r.latitude,
      lng: r.longitude,
      intensity: severityWeight[r.severity] ?? 0.5,
    }));

    res.json(points);
  } catch (err) {
    req.log.error({ err }, "Failed to get heatmap data");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
