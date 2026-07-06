import { useEffect, useRef, useCallback } from "react";
import { useToast } from "@/hooks/use-toast";

interface AlertIncident {
  id: number;
  district: string;
  crimeType: string;
  severity: string;
  occurredAt: string;
}

export interface Alert {
  id: number;
  district: string;
  crimeType: string;
  severity: string;
  occurredAt: string;
  seenAt: number;
}

const POLL_INTERVAL_MS = 30_000;
const BASE_URL = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";

export function useAlertFeed(
  onNewAlerts: (alerts: Alert[]) => void,
  enabled = true
) {
  const seenIds = useRef<Set<number>>(new Set());
  const onNewAlertsRef = useRef(onNewAlerts);
  onNewAlertsRef.current = onNewAlerts;

  const poll = useCallback(async () => {
    try {
      const res = await fetch(`${BASE_URL}/api/incidents?severity=critical&limit=20`);
      if (!res.ok) return;
      const data: AlertIncident[] = await res.json();
      const fresh: Alert[] = [];
      for (const inc of data) {
        if (!seenIds.current.has(inc.id)) {
          seenIds.current.add(inc.id);
          fresh.push({ ...inc, seenAt: Date.now() });
        }
      }
      if (fresh.length > 0) {
        onNewAlertsRef.current(fresh);
      }
    } catch {
      // network error — silently skip
    }
  }, []);

  useEffect(() => {
    if (!enabled) return;
    // seed initial IDs without firing alerts (first run)
    fetch(`${BASE_URL}/api/incidents?severity=critical&limit=20`)
      .then((r) => r.json())
      .then((data: AlertIncident[]) => {
        for (const inc of data) seenIds.current.add(inc.id);
      })
      .catch(() => {});

    const id = setInterval(poll, POLL_INTERVAL_MS);
    return () => clearInterval(id);
  }, [enabled, poll]);
}
