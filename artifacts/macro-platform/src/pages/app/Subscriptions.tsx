import { Link } from "wouter";
import { AppShell } from "@/components/layout/AppShell";
import { useScheduler } from "@/lib/scheduler";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RefreshCw, Play, Pause, Settings, ArrowRight, Loader2, Eye, Clock, Radio, Zap } from "lucide-react";
import { MOCK_REGIONS, MOCK_SOURCES } from "@/lib/mockData";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

const STATUS_STYLES: Record<string, string> = {
  fresh: 'bg-emerald-100 text-emerald-700',
  updating: 'bg-blue-100 text-blue-700',
  stale: 'bg-amber-100 text-amber-700',
};

function relativeTime(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export default function Subscriptions() {
  const subscriptions = useScheduler(s => s.subscriptions);
  const checkNow = useScheduler(s => s.checkNow);
  const runUpdateCycle = useScheduler(s => s.runUpdateCycle);
  const isRunningCycle = useScheduler(s => s.isRunningCycle);
  const pauseSubscription = useScheduler(s => s.pauseSubscription);
  const { toast } = useToast();

  const [filterRegion, setFilterRegion] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [search, setSearch] = useState('');

  const filtered = subscriptions.filter(sub => {
    if (filterRegion !== 'all' && !sub.regions.includes(filterRegion)) return false;
    if (filterStatus !== 'all' && sub.status !== filterStatus) return false;
    if (search && !sub.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const handleCheckNow = async (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    await checkNow(id);
    toast({ title: "Check Complete", description: "Dashboard data has been refreshed." });
  };

  const handlePause = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    pauseSubscription(id);
    toast({ title: "Subscription Paused", description: "Auto-refresh has been disabled." });
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold font-display text-slate-900">Tracked Dashboards</h1>
            <p className="text-slate-500 mt-1">Your auto-updating subscriptions. Dashboards refresh when sources publish new data.</p>
          </div>
          <div className="flex gap-2">
            <Link href="/app/catalog">
              <Button variant="outline">
                <Radio className="mr-2 w-4 h-4" /> Browse Catalog
              </Button>
            </Link>
            <Button
              variant="outline"
              onClick={() => runUpdateCycle()}
              disabled={isRunningCycle}
            >
              {isRunningCycle ? <Loader2 className="mr-2 w-4 h-4 animate-spin" /> : <Zap className="mr-2 w-4 h-4" />}
              Run Update Cycle
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <Input
            placeholder="Search subscriptions..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-60"
          />
          <Select value={filterRegion} onValueChange={setFilterRegion}>
            <SelectTrigger className="w-40"><SelectValue placeholder="Region" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Regions</SelectItem>
              {MOCK_REGIONS.map(r => <SelectItem key={r.id} value={r.id}>{r.name}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-36"><SelectValue placeholder="Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="fresh">Fresh</SelectItem>
              <SelectItem value="updating">Updating</SelectItem>
              <SelectItem value="stale">Stale</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-slate-400 text-lg">No tracked dashboards yet.</p>
            <Link href="/app/catalog">
              <Button className="mt-4 bg-indigo-600 hover:bg-indigo-700">Browse Catalog</Button>
            </Link>
          </div>
        ) : (
          <div className="grid gap-4">
            {filtered.map(sub => {
              const regions = sub.regions.map(rid => MOCK_REGIONS.find(r => r.id === rid)?.name || rid).join(', ');
              const sources = sub.sources.map(sid => MOCK_SOURCES.find(s => s.id === sid)?.name || sid).join(', ');

              return (
                <Link key={sub.id} href={`/app/subscriptions/${sub.id}`}>
                  <Card className="hover:shadow-md hover:border-indigo-200 transition-all cursor-pointer">
                    <CardContent className="p-5">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold text-slate-900 truncate">{sub.name}</h3>
                            <Badge className={`${STATUS_STYLES[sub.status]} text-[10px] capitalize`}>
                              {sub.status}
                            </Badge>
                            {sub.autoRefreshEnabled && (
                              <Badge variant="outline" className="text-[10px] text-emerald-600 border-emerald-200">
                                Auto
                              </Badge>
                            )}
                          </div>
                          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 mt-1">
                            <span>{regions}</span>
                            <span>{sub.indicatorIds.length} indicators</span>
                            <span>{sources}</span>
                            <span>Refresh: {sub.refreshPolicy.cadence}</span>
                          </div>
                          <div className="flex gap-4 text-xs text-slate-400 mt-2">
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" /> Updated {relativeTime(sub.lastUpdatedAt)}
                            </span>
                            <span>Checked {relativeTime(sub.lastCheckedAt)}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={(e) => handleCheckNow(sub.id, e)}>
                            {sub.status === 'updating'
                              ? <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
                              : <RefreshCw className="w-4 h-4 text-slate-400" />
                            }
                          </Button>
                          {sub.autoRefreshEnabled ? (
                            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={(e) => handlePause(sub.id, e)}>
                              <Pause className="w-4 h-4 text-slate-400" />
                            </Button>
                          ) : (
                            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}>
                              <Play className="w-4 h-4 text-slate-400" />
                            </Button>
                          )}
                          <ArrowRight className="w-4 h-4 text-slate-300 ml-1" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
