import { Router } from "express";

const router = Router();

const USERS = [
  { id: "U-01", name: "Insp. T. Ncube", role: "District Commander", station: "Harare Central", status: "active", lastActiveMinutes: 5 },
  { id: "U-02", name: "Sgt. R. Moyo", role: "Analyst", station: "Provincial HQ", status: "active", lastActiveMinutes: 12 },
  { id: "U-03", name: "Const. F. Dube", role: "Patrol Supervisor", station: "Mbare", status: "active", lastActiveMinutes: 60 },
  { id: "U-04", name: "Dr. S. Masimba", role: "Researcher", station: "External", status: "active", lastActiveMinutes: 180 },
  { id: "U-05", name: "Ofc. P. Chirwa", role: "Analyst", station: "Chitungwiza", status: "suspended", lastActiveMinutes: 4320 },
  { id: "U-06", name: "Sup. M. Kunaka", role: "Admin", station: "Provincial HQ", status: "active", lastActiveMinutes: 8 },
];

const AUDIT_LOG = [
  { id: "A-001", action: "Approved patrol recommendation", actor: "Insp. T. Ncube · District Commander", target: "PR-2041", timestamp: "2026-07-06T05:12:00.000Z" },
  { id: "A-002", action: "Exported 24h forecast", actor: "Sgt. R. Moyo · Analyst", target: "forecast_24h_2026-07-06.pdf", timestamp: "2026-07-06T04:41:00.000Z" },
  { id: "A-003", action: "Retrained model", actor: "system · Scheduler", target: "LSTM v2.6", timestamp: "2026-07-06T02:00:00.000Z" },
  { id: "A-004", action: "Acknowledged incident cluster", actor: "Const. F. Dube · Patrol Supervisor", target: "Mbare / Mupedzanhamo", timestamp: "2026-07-05T18:14:00.000Z" },
  { id: "A-005", action: "Queried Moran's I surface", actor: "Dr. S. Masimba · Researcher", target: "province_scale", timestamp: "2026-07-05T14:03:00.000Z" },
  { id: "A-006", action: "Suspended user account", actor: "Sup. M. Kunaka · Admin", target: "U-05 Ofc. P. Chirwa", timestamp: "2026-07-03T09:30:00.000Z" },
  { id: "A-007", action: "Generated weekly hotspot digest", actor: "system · Scheduler", target: "R-1090", timestamp: "2026-07-05T06:00:00.000Z" },
  { id: "A-008", action: "Exported incident CSV", actor: "Sgt. R. Moyo · Analyst", target: "Chitungwiza 30-day", timestamp: "2026-06-30T11:22:00.000Z" },
];

router.get("/admin/users", (_req, res) => {
  res.json(USERS);
});

router.get("/admin/audit-log", (_req, res) => {
  res.json(AUDIT_LOG);
});

export default router;
