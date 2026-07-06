import { Router } from "express";

const router = Router();

const STATIC_REPORTS = [
  { id: "R-1091", title: "Daily briefing · Harare Metro", type: "24-hour", format: "PDF", sizeKb: 482, district: null, createdAt: "2026-07-06T06:00:00.000Z" },
  { id: "R-1090", title: "Weekly hotspot digest", type: "7-day", format: "PDF", sizeKb: 1229, district: null, createdAt: "2026-07-05T06:00:00.000Z" },
  { id: "R-1089", title: "Model performance memo", type: "Monthly", format: "PDF", sizeKb: 890, district: null, createdAt: "2026-07-01T06:00:00.000Z" },
  { id: "R-1088", title: "Incident export · Chitungwiza", type: "30-day", format: "CSV", sizeKb: 214, district: "Chitungwiza", createdAt: "2026-06-30T06:00:00.000Z" },
  { id: "R-1087", title: "Moran's I autocorrelation surface", type: "Provincial", format: "PDF", sizeKb: 1638, district: null, createdAt: "2026-06-28T06:00:00.000Z" },
];

router.get("/reports", (_req, res) => {
  res.json(STATIC_REPORTS);
});

router.post("/reports", (req, res) => {
  const { type = "24-hour", district } = req.body ?? {};
  const titles: Record<string, string> = {
    "24-hour": "Daily briefing · Harare Metro",
    "7-day": "Weekly hotspot digest",
    "monthly": "Model performance memo",
    "csv": "Incident CSV export",
    "district": `District risk profile · ${district ?? "Harare"}`,
  };
  const newReport = {
    id: `R-${1092 + Math.floor(Math.random() * 100)}`,
    title: titles[type] ?? "Custom report",
    type,
    format: type === "csv" ? "CSV" : "PDF",
    sizeKb: 300 + Math.floor(Math.random() * 900),
    district: district ?? null,
    createdAt: new Date().toISOString(),
  };
  res.status(201).json(newReport);
});

export default router;
