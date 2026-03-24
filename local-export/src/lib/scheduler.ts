import { create } from 'zustand';
import { TrackedSubscription, UpdateLogEntry, RunRecord, MOCK_TRACKED_SUBSCRIPTIONS, MOCK_RUNS } from './mockData';

interface SchedulerState {
  subscriptions: TrackedSubscription[];
  runs: RunRecord[];
  isRunningCycle: boolean;
  addSubscription: (sub: TrackedSubscription) => void;
  addRun: (run: RunRecord) => void;
  updateSubscription: (id: string, updates: Partial<TrackedSubscription>) => void;
  checkNow: (id: string) => Promise<void>;
  runUpdateCycle: () => Promise<void>;
  toggleAutoRefresh: (id: string) => void;
  pauseSubscription: (id: string) => void;
}

function randomId() {
  return Math.random().toString(36).substring(2, 10);
}

function hoursFromNow(h: number) {
  return new Date(Date.now() + h * 3600000).toISOString();
}

const SOURCES = ['FRED', 'IMF', 'World Bank', 'UNData'];
const NEW_DATA_MESSAGES = [
  'New monthly data point added for all tracked indicators.',
  'Latest quarterly release ingested across selected regions.',
  'Updated figures released by source agency.',
  'New data period available, values populated.',
];
const REVISION_MESSAGES = [
  'Previous period value revised slightly by source.',
  'Minor statistical revision applied to last data point.',
  'Seasonal adjustment factors updated, values revised.',
];

function simulateCheck(sub: TrackedSubscription): { updated: boolean; entry: UpdateLogEntry } | null {
  const hasNewData = Math.random() > 0.4;
  if (!hasNewData) return null;

  const isRevision = Math.random() > 0.6;
  const type = isRevision ? 'REVISION' as const : 'NEW_DATA' as const;
  const messages = isRevision ? REVISION_MESSAGES : NEW_DATA_MESSAGES;
  const source = sub.sources.length > 0
    ? SOURCES.find(s => sub.sources.some(sid => s.toLowerCase().includes(sid))) || SOURCES[0]
    : SOURCES[Math.floor(Math.random() * SOURCES.length)];

  return {
    updated: true,
    entry: {
      id: randomId(),
      timestamp: new Date().toISOString(),
      source,
      indicatorsUpdated: Math.min(sub.indicatorIds.length, Math.ceil(Math.random() * sub.indicatorIds.length)),
      type,
      message: messages[Math.floor(Math.random() * messages.length)],
    }
  };
}

function seedChartData(sub: TrackedSubscription): TrackedSubscription['chartData'] {
  const points: Record<string, any>[] = [];
  const now = new Date();
  for (let i = 11; i >= 0; i--) {
    const d = new Date(now);
    d.setMonth(d.getMonth() - i);
    const row: Record<string, any> = { date: d.toISOString().split('T')[0] };
    sub.indicatorIds.forEach(ind => {
      row[ind] = Number((2 + Math.random() * 4).toFixed(2));
    });
    points.push(row);
  }
  return points;
}

function addChartDataPoint(sub: TrackedSubscription): TrackedSubscription['chartData'] {
  if (sub.chartData.length === 0) return seedChartData(sub);
  const lastRow = sub.chartData[sub.chartData.length - 1];
  const lastDate = new Date(lastRow.date);
  const nextDate = new Date(lastDate);
  nextDate.setMonth(nextDate.getMonth() + 1);
  const newRow: Record<string, any> = { date: nextDate.toISOString().split('T')[0] };
  sub.indicatorIds.forEach(ind => {
    const prev = typeof lastRow[ind] === 'number' ? lastRow[ind] : 2;
    newRow[ind] = Number((prev + (Math.random() - 0.5) * 0.4).toFixed(2));
  });
  return [...sub.chartData, newRow];
}

function reviseLastDataPoint(sub: TrackedSubscription): TrackedSubscription['chartData'] {
  if (sub.chartData.length === 0) return seedChartData(sub);
  const data = [...sub.chartData];
  const lastRow = { ...data[data.length - 1] };
  sub.indicatorIds.forEach(ind => {
    if (typeof lastRow[ind] === 'number') {
      lastRow[ind] = Number((lastRow[ind] + (Math.random() - 0.5) * 0.2).toFixed(2));
    }
  });
  data[data.length - 1] = lastRow;
  return data;
}

export const useScheduler = create<SchedulerState>((set, get) => ({
  subscriptions: [...MOCK_TRACKED_SUBSCRIPTIONS],
  runs: [...MOCK_RUNS],
  isRunningCycle: false,

  addSubscription: (sub) => {
    set(state => ({ subscriptions: [...state.subscriptions, sub] }));
  },

  addRun: (run) => {
    set(state => ({ runs: [...state.runs, run] }));
  },

  updateSubscription: (id, updates) => {
    set(state => ({
      subscriptions: state.subscriptions.map(s =>
        s.id === id ? { ...s, ...updates } : s
      ),
    }));
  },

  toggleAutoRefresh: (id) => {
    set(state => ({
      subscriptions: state.subscriptions.map(s =>
        s.id === id ? { ...s, autoRefreshEnabled: !s.autoRefreshEnabled } : s
      ),
    }));
  },

  pauseSubscription: (id) => {
    set(state => ({
      subscriptions: state.subscriptions.map(s =>
        s.id === id ? { ...s, autoRefreshEnabled: false, status: 'stale' as const } : s
      ),
    }));
  },

  checkNow: async (id) => {
    const sub = get().subscriptions.find(s => s.id === id);
    if (!sub) return;

    set(state => ({
      subscriptions: state.subscriptions.map(s =>
        s.id === id ? { ...s, status: 'updating' as const } : s
      ),
    }));

    await new Promise(resolve => setTimeout(resolve, 1500));

    const result = simulateCheck(sub);
    const now = new Date().toISOString();

    set(state => ({
      subscriptions: state.subscriptions.map(s => {
        if (s.id !== id) return s;
        if (result) {
          return {
            ...s,
            status: 'fresh' as const,
            lastCheckedAt: now,
            lastUpdatedAt: now,
            nextCheckAt: hoursFromNow(6),
            updateLog: [result.entry, ...s.updateLog],
            chartData: result.entry.type === 'NEW_DATA' ? addChartDataPoint(s) : reviseLastDataPoint(s),
          };
        }
        return {
          ...s,
          status: 'fresh' as const,
          lastCheckedAt: now,
          nextCheckAt: hoursFromNow(6),
        };
      }),
    }));
  },

  runUpdateCycle: async () => {
    set({ isRunningCycle: true });
    const subs = get().subscriptions.filter(s => s.autoRefreshEnabled);

    for (const sub of subs) {
      await get().checkNow(sub.id);
    }

    set({ isRunningCycle: false });
  },
}));
