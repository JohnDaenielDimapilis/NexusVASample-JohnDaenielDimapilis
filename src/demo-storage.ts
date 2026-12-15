import type { Workspace } from "./types";
import { emptyTimeStore } from "./time-engine";
import type { TimeStore } from "./time-engine";
import { createReportingDemo } from "./reporting-demo";
import { addPortfolioAttendance, addPortfolioDataset } from "./portfolio-demo";

export const DEMO_DATA_KEY = "nexus-va-prototype-v1";
export const DEMO_TIME_KEY = "nexusva.time.v1.3.4.1";
export const DEMO_BACKUP_KEY = `${DEMO_DATA_KEY}.before-portfolio-v1`;
export const TIME_BACKUP_KEY = `${DEMO_TIME_KEY}.before-portfolio-v1`;
type DemoStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

// Runs only for browser-local demo mode, before records are filtered by role.
// Retain a backup and roll back all writes if a storage limit is reached.
export function prepareDemoStorage(
  storage: DemoStorage,
  now = new Date(),
): Workspace {
  const keys = [DEMO_DATA_KEY, DEMO_TIME_KEY, DEMO_BACKUP_KEY, TIME_BACKUP_KEY];
  const before = new Map(keys.map((key) => [key, storage.getItem(key)]));
  const raw = before.get(DEMO_DATA_KEY)!;
  const previous: Workspace | null = raw ? JSON.parse(raw) : null;
  const workspace = previous
    ? addPortfolioDataset(previous, now)
    : createReportingDemo(now);
  const timeRaw = before.get(DEMO_TIME_KEY)!;
  const time: TimeStore = timeRaw ? JSON.parse(timeRaw) : emptyTimeStore();
  if (
    !Array.isArray(time.entries) ||
    !Array.isArray(time.audit) ||
    ![5, 10, 15].includes(time.idleMinutes)
  )
    throw new Error(
      "Saved attendance could not be read. Keep a backup before changing browser data.",
    );
  const nextTime = addPortfolioAttendance(time, workspace);
  if (workspace === previous && nextTime === time) return workspace;
  const touched: string[] = [];
  const write = (key: string, value: string) => {
    touched.push(key);
    storage.setItem(key, value);
  };
  try {
    if (raw && workspace !== previous && !before.get(DEMO_BACKUP_KEY))
      write(DEMO_BACKUP_KEY, raw);
    if (timeRaw && nextTime !== time && !before.get(TIME_BACKUP_KEY))
      write(TIME_BACKUP_KEY, timeRaw);
    if (nextTime !== time) write(DEMO_TIME_KEY, JSON.stringify(nextTime));
    if (workspace !== previous) write(DEMO_DATA_KEY, JSON.stringify(workspace));
  } catch {
    for (const key of touched) storage.removeItem(key);
    for (const key of touched) {
      const value = before.get(key);
      if (value !== null && value !== undefined) storage.setItem(key, value);
    }
    throw new Error(
      "The sample dataset could not fit in this browser's storage. Existing records were restored. Export your saved work before freeing browser storage.",
    );
  }
  return workspace;
}
