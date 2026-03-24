import { useParams, Link } from "wouter";
import { AppShell } from "@/components/layout/AppShell";
import { useScheduler } from "@/lib/scheduler";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip,
  ResponsiveContainer, Legend, ReferenceLine
} from "recharts";
import {
  RefreshCw, CheckCircle, AlertTriangle, ArrowUpRight,
  ArrowDownRight, Minus, Loader2, FileJson, FileSpreadsheet, Settings, Activity,
  Zap, FileText, Eye, EyeOff
} from "lucide-react";
import { MOCK_REGIONS, MOCK_INDICATORS } from "@/lib/mockData";
import { getTopEventsForProduct, getEvidenceForEvent, EVENT_TYPE_LABELS, EVENT_TYPE_COLORS } from "@/lib/eventData";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { FeedbackDrawer } from "@/components/feedback/FeedbackDrawer";
import { SummaryFeedback } from "@/components/feedback/SummaryFeedback";
import { MessageSquareText } from "lucide-react";

const STATUS_STYLES: Record<string, { bg: string; icon: any }> = {
  fresh: { bg: 'bg-emerald-100 text-emerald-700', icon: CheckCircle },
  updating: { bg: 'bg-blue-100 text-blue-700', icon: RefreshCw },
  stale: { bg: 'bg-amber-100 text-amber-700', icon: AlertTriangle },
};

const LOG_TYPE_STYLES: Record<string, string> = {
  NEW_DATA: 'bg-emerald-100 text-emerald-700',
  REVISION: 'bg-amber-100 text-amber-700',
  CONFIG_UPDATED: 'bg-blue-100 text-blue-700',
  SOURCE_SWITCH: 'bg-purple-100 text-purple-700',
};

const LINE_COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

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

function formatDate(iso: string) {
  return new Date(iso).toLocaleString('en-US', {
    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
  });
}

export default function SubscriptionDetail() {
  const { id } = useParams();
  const sub = useScheduler(s => s.subscriptions.find(x => x.id === id));
  const checkNow = useScheduler(s => s.checkNow);
  const toggleAutoRefresh = useScheduler(s => s.toggleAutoRefresh);
  const { toast } = useToast();
  const [checking, setChecking] = useState(false);
  const [showEventMarkers, setShowEventMarkers] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const topEvents = sub ? getTopEventsForProduct(sub.regions, sub.indicatorIds, 3) : [];

  if (!sub) {
    return (
      <AppShell>
        <div className="text-center py-20">
          <p className="text-slate-400 text-lg">Subscription not found.</p>
        </div>
      </AppShell>
    );
  }

  const handleCheckNow = async () => {
    setChecking(true);
    await checkNow(sub.id);
    setChecking(false);
    toast({ title: "Check Complete", description: "Dashboard refreshed with latest data." });
  };

  const regions = sub.regions.map(rid => MOCK_REGIONS.find(r => r.id === rid)?.name || rid).join(', ');
  const statusInfo = STATUS_STYLES[sub.status];
  const StatusIcon = statusInfo.icon;

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-2xl font-bold font-display text-slate-900">{sub.name}</h1>
              <Badge className={`${statusInfo.bg} capitalize`}>
                <StatusIcon className="w-3 h-3 mr-1" />
                {sub.status}
              </Badge>
            </div>
            <p className="text-sm text-slate-500">
              {regions} · {sub.indicatorIds.length} indicators · Refresh: {sub.refreshPolicy.cadence}
              {sub.refreshPolicy.onRelease && ' + on release'}
            </p>
          </div>
          <div className="flex gap-2 shrink-0">
            <Button variant="outline" size="sm" onClick={handleCheckNow} disabled={checking}>
              {checking
                ? <><Loader2 className="mr-2 w-4 h-4 animate-spin" /> Checking...</>
                : <><RefreshCw className="mr-2 w-4 h-4" /> Check Now</>
              }
            </Button>
            <Button variant="outline" size="sm">
              <FileSpreadsheet className="mr-2 w-4 h-4" /> CSV
            </Button>
            <Button variant="outline" size="sm">
              <FileJson className="mr-2 w-4 h-4" /> JSON
            </Button>
            <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700" onClick={() => setFeedbackOpen(true)}>
              <MessageSquareText className="mr-2 w-4 h-4" /> Give Feedback
            </Button>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <Card className="border-slate-200/60 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold text-slate-500 flex items-center gap-2">
                <Activity className="w-4 h-4" /> Data Freshness
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-50 rounded-xl p-3">
                  <p className="text-[10px] uppercase font-bold text-slate-400">Last Checked</p>
                  <p className="text-sm font-semibold mt-0.5">{relativeTime(sub.lastCheckedAt)}</p>
                </div>
                <div className="bg-slate-50 rounded-xl p-3">
                  <p className="text-[10px] uppercase font-bold text-slate-400">Last Updated</p>
                  <p className="text-sm font-semibold mt-0.5">{relativeTime(sub.lastUpdatedAt)}</p>
                </div>
                <div className="bg-slate-50 rounded-xl p-3">
                  <p className="text-[10px] uppercase font-bold text-slate-400">Next Check</p>
                  <p className="text-sm font-semibold mt-0.5">
                    {new Date(sub.nextCheckAt) > new Date() ? `in ${Math.ceil((new Date(sub.nextCheckAt).getTime() - Date.now()) / 3600000)}h` : 'overdue'}
                  </p>
                </div>
                <div className="bg-slate-50 rounded-xl p-3">
                  <p className="text-[10px] uppercase font-bold text-slate-400">Status</p>
                  <Badge className={`${statusInfo.bg} text-[10px] mt-1 capitalize`}>{sub.status}</Badge>
                </div>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <Label className="text-sm">Auto refresh enabled</Label>
                <Switch
                  checked={sub.autoRefreshEnabled}
                  onCheckedChange={() => toggleAutoRefresh(sub.id)}
                />
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-2 border-slate-200/60 shadow-sm">
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-semibold text-slate-500">Time Series</CardTitle>
              <button
                onClick={() => setShowEventMarkers(!showEventMarkers)}
                className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full transition-colors ${showEventMarkers ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
              >
                {showEventMarkers ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                Event Markers
              </button>
            </CardHeader>
            <CardContent>
              {sub.chartData.length === 0 ? (
                <div className="h-64 flex items-center justify-center text-slate-400">
                  No chart data yet. Run a check to populate.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={280}>
                  <LineChart data={sub.chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="date" tick={{ fontSize: 10 }} stroke="#94a3b8" />
                    <YAxis tick={{ fontSize: 10 }} stroke="#94a3b8" />
                    <RechartsTooltip contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 }} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    {showEventMarkers && topEvents.map(evt => (
                      <ReferenceLine
                        key={evt.id}
                        x={evt.startDate.substring(0, 7) + '-01'}
                        stroke="#f59e0b"
                        strokeDasharray="4 4"
                        strokeWidth={1.5}
                        label={{ value: evt.title.substring(0, 20), position: 'top', fontSize: 9, fill: '#92400e' }}
                      />
                    ))}
                    {sub.indicatorIds.map((ind, i) => {
                      const name = MOCK_INDICATORS.find(x => x.id === ind)?.name || ind;
                      return (
                        <Line
                          key={ind}
                          type="monotone"
                          dataKey={ind}
                          name={name}
                          stroke={LINE_COLORS[i % LINE_COLORS.length]}
                          strokeWidth={2}
                          dot={false}
                        />
                      );
                    })}
                  </LineChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </div>

        {topEvents.length > 0 && (
          <Card className="border-amber-200/60 shadow-sm bg-amber-50/30">
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-semibold text-amber-700 flex items-center gap-2">
                <Zap className="w-4 h-4" /> Event Impact
              </CardTitle>
              <Link href="/app/events">
                <Button variant="ghost" size="sm" className="text-amber-700 hover:text-amber-900 text-xs">
                  View All Events →
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-3">
                {topEvents.map(evt => (
                  <Link key={evt.id} href={`/app/events/${evt.id}`}>
                    <div className="p-3 bg-white rounded-xl border border-amber-200/60 hover:border-amber-300 hover:shadow-sm transition-all cursor-pointer">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant="outline" className={`text-[9px] ${EVENT_TYPE_COLORS[evt.type]}`}>
                          {EVENT_TYPE_LABELS[evt.type]}
                        </Badge>
                        <span className="text-[10px] text-slate-400">{evt.startDate}</span>
                      </div>
                      <p className="text-sm font-medium text-slate-900 line-clamp-1">{evt.title}</p>
                      <div className="flex gap-1 mt-2 flex-wrap">
                        {evt.predictedImpacts.slice(0, 2).map(imp => {
                          const DirIcon = imp.direction === 'up' ? ArrowUpRight : imp.direction === 'down' ? ArrowDownRight : Minus;
                          return (
                            <span key={imp.indicatorGroup} className={`inline-flex items-center gap-0.5 text-[9px] font-medium px-1.5 py-0.5 rounded ${
                              imp.direction === 'up' ? 'bg-emerald-50 text-emerald-700' :
                              imp.direction === 'down' ? 'bg-red-50 text-red-700' : 'bg-slate-100 text-slate-600'
                            }`}>
                              {imp.indicatorGroup} <DirIcon className="w-2.5 h-2.5" />
                            </span>
                          );
                        })}
                      </div>
                      <div className="flex items-center gap-1 mt-1.5">
                        <FileText className="w-3 h-3 text-slate-400" />
                        <span className="text-[10px] text-slate-400">{getEvidenceForEvent(evt.id).length} docs</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid lg:grid-cols-2 gap-6">
          <Card className="border-slate-200/60 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold text-slate-500">Update Log</CardTitle>
            </CardHeader>
            <CardContent>
              {sub.updateLog.length === 0 ? (
                <p className="text-sm text-slate-400 py-4">No updates yet.</p>
              ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {sub.updateLog.map((entry, i) => (
                    <div key={entry.id} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <div className={`w-2 h-2 rounded-full mt-2 ${
                          entry.type === 'NEW_DATA' ? 'bg-emerald-500' :
                          entry.type === 'REVISION' ? 'bg-amber-500' :
                          entry.type === 'CONFIG_UPDATED' ? 'bg-blue-500' : 'bg-purple-500'
                        }`} />
                        {i < sub.updateLog.length - 1 && <div className="w-px flex-1 bg-slate-200 mt-1" />}
                      </div>
                      <div className="pb-4 flex-1">
                        <div className="flex items-center gap-2 mb-0.5">
                          <Badge className={`${LOG_TYPE_STYLES[entry.type]} text-[9px]`}>
                            {entry.type.replace('_', ' ')}
                          </Badge>
                          <span className="text-[10px] text-slate-400">{formatDate(entry.timestamp)}</span>
                        </div>
                        <p className="text-sm text-slate-700">{entry.message}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">
                          Source: {entry.source} · {entry.indicatorsUpdated} indicator(s) affected
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border-slate-200/60 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold text-slate-500">Provenance per Indicator</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-100">
                      <th className="text-left py-2 text-[10px] uppercase font-bold text-slate-400">Indicator</th>
                      <th className="text-left py-2 text-[10px] uppercase font-bold text-slate-400">Source</th>
                      <th className="text-left py-2 text-[10px] uppercase font-bold text-slate-400">Fallback</th>
                      <th className="text-left py-2 text-[10px] uppercase font-bold text-slate-400">Conf.</th>
                      <th className="text-left py-2 text-[10px] uppercase font-bold text-slate-400">Updated</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sub.provenance.map(prov => (
                      <tr key={prov.indicatorId} className="border-b border-slate-50">
                        <td className="py-2.5 font-medium text-slate-700">{prov.indicatorName}</td>
                        <td className="py-2.5 text-slate-600">{prov.chosenSource}</td>
                        <td className="py-2.5 text-slate-400">{prov.fallbackSource}</td>
                        <td className="py-2.5">
                          <span className={`font-mono text-xs ${
                            prov.confidence > 0.9 ? 'text-emerald-600' : prov.confidence > 0.8 ? 'text-amber-600' : 'text-red-600'
                          }`}>
                            {(prov.confidence * 100).toFixed(0)}%
                          </span>
                        </td>
                        <td className="py-2.5 text-slate-400 text-xs">{relativeTime(prov.lastUpdated)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="border-slate-200/60 shadow-sm">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-semibold text-slate-500">
              <Settings className="w-4 h-4 inline mr-2" />
              Subscription Configuration
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="bg-slate-50 rounded-xl p-4">
                <p className="text-[10px] uppercase font-bold text-slate-400 mb-1">Date Policy</p>
                <p className="text-sm font-medium text-slate-700">
                  {sub.datePolicy.type === 'rolling'
                    ? `Rolling ${sub.datePolicy.window}`
                    : `${sub.datePolicy.start} → ${sub.datePolicy.end}`
                  }
                </p>
              </div>
              <div className="bg-slate-50 rounded-xl p-4">
                <p className="text-[10px] uppercase font-bold text-slate-400 mb-1">Source Preference</p>
                <p className="text-sm font-medium text-slate-700 capitalize">{sub.sourcePreference === 'auto' ? 'Auto-select best' : 'Locked to single source'}</p>
              </div>
              <div className="bg-slate-50 rounded-xl p-4">
                <p className="text-[10px] uppercase font-bold text-slate-400 mb-1">Alerts</p>
                <p className="text-sm font-medium text-slate-700">
                  {[sub.alerts.inApp && 'In-app', sub.alerts.email && 'Email'].filter(Boolean).join(', ') || 'None'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <SummaryFeedback
          productId={sub.id}
          productName={sub.name}
          indicatorIds={sub.indicatorIds}
        />
      </div>

      <FeedbackDrawer
        open={feedbackOpen}
        onOpenChange={setFeedbackOpen}
        productId={sub.id}
        productName={sub.name}
        indicatorIds={sub.indicatorIds}
      />
    </AppShell>
  );
}
