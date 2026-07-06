import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { pgTable, serial, text, real, timestamp, pgEnum } from "drizzle-orm/pg-core";

const crimeTypeEnum = pgEnum("crime_type", ["robbery", "theft", "burglary", "assault"]);
const severityEnum = pgEnum("severity", ["low", "medium", "high", "critical"]);
const statusEnum = pgEnum("incident_status", ["reported", "investigating", "resolved", "closed"]);

const incidentsTable = pgTable("incidents", {
  id: serial("id").primaryKey(),
  crimeType: crimeTypeEnum("crime_type").notNull(),
  description: text("description"),
  latitude: real("latitude").notNull(),
  longitude: real("longitude").notNull(),
  district: text("district").notNull(),
  location: text("location"),
  severity: severityEnum("severity").notNull(),
  status: statusEnum("status").notNull().default("reported"),
  occurredAt: timestamp("occurred_at").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool);

const districts = [
  { name: "Harare CBD", lat: -17.8292, lng: 31.0534 },
  { name: "Avondale", lat: -17.8052, lng: 31.0356 },
  { name: "Borrowdale", lat: -17.762, lng: 31.0889 },
  { name: "Budiriro", lat: -17.901, lng: 30.997 },
  { name: "Chitungwiza", lat: -17.9906, lng: 31.0534 },
  { name: "Glen Norah", lat: -17.898, lng: 31.01 },
  { name: "Highfield", lat: -17.874, lng: 31.02 },
  { name: "Kuwadzana", lat: -17.842, lng: 30.951 },
  { name: "Mabvuku", lat: -17.84, lng: 31.14 },
  { name: "Mbare", lat: -17.862, lng: 31.038 },
  { name: "Mount Pleasant", lat: -17.789, lng: 31.045 },
  { name: "Msasa", lat: -17.834, lng: 31.094 },
  { name: "Newlands", lat: -17.799, lng: 31.081 },
  { name: "Rugare", lat: -17.858, lng: 31.005 },
  { name: "Warren Park", lat: -17.852, lng: 30.98 },
];

const crimeTypes = ["robbery", "theft", "burglary", "assault"] as const;
const severities = ["low", "medium", "high", "critical"] as const;
const statuses = ["reported", "investigating", "resolved", "closed"] as const;

const descriptions: Record<string, string[]> = {
  robbery: ["Armed robbery at ATM point", "Street robbery targeting pedestrians", "Vehicle robbery on main road", "Shop robbery with violence", "Handbag snatching in busy area", "Phone robbery by armed group"],
  theft: ["Vehicle break-in and theft", "Shoplifting from retail store", "Bicycle theft outside market", "Petty theft at bus terminus", "Laptop stolen from office", "Theft of building materials"],
  burglary: ["Residential break-in overnight", "Commercial premises burglary", "Warehouse break-in", "School premises burglary", "Church property stolen", "Garage and car parts stolen"],
  assault: ["Physical assault in market area", "Domestic violence incident", "Bar fight resulting in injuries", "Assault during road rage", "Gang-related assault", "Assault and battery near bus stop"],
};

const districtWeights = [12, 6, 3, 8, 10, 9, 10, 7, 6, 15, 3, 4, 3, 7, 7];
const crimeWeights   = [20, 35, 25, 20];
const sevWeights     = [40, 35, 18, 7];
const statWeights    = [25, 20, 35, 20];

function pick<T>(items: readonly T[], weights: number[]): T {
  const total = weights.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < items.length; i++) { r -= weights[i]; if (r <= 0) return items[i]; }
  return items[items.length - 1];
}

function randDate(start: Date, end: Date) {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

const start = new Date("2022-01-01");
const end   = new Date("2026-06-01");
const rows: (typeof incidentsTable.$inferInsert)[] = [];

for (let i = 0; i < 400; i++) {
  const district  = pick(districts, districtWeights);
  const crimeType = pick(crimeTypes, crimeWeights);
  const severity  = pick(severities, sevWeights);
  const status    = pick(statuses, statWeights);
  rows.push({
    crimeType,
    description: descriptions[crimeType][Math.floor(Math.random() * descriptions[crimeType].length)],
    latitude:  district.lat + (Math.random() - 0.5) * 0.036,
    longitude: district.lng + (Math.random() - 0.5) * 0.036,
    district:  district.name,
    location:  `${district.name} area`,
    severity,
    status,
    occurredAt: randDate(start, end),
  });
}

for (let b = 0; b < rows.length; b += 50) {
  await db.insert(incidentsTable).values(rows.slice(b, b + 50));
}

console.log(`Seeded ${rows.length} incidents into Neon successfully.`);
await pool.end();
