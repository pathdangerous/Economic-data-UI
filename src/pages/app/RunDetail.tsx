import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useScheduler } from "@/lib/scheduler";
import { useRoute, Link } from "wouter";
import { ArrowLeft, Download, FileJson, FileSpreadsheet, CheckCircle2, Calendar, Globe, Database, Clock, Zap, ArrowUpRight, ArrowDownRight, Minus, FileText, AlertCircle } from "lucide-react";
import { MOCK_REGIONS, MOCK_INDICATORS } from "@/lib/mockData";
import { getTopEventsForProduct, getEvidenceForEvent, EVENT_TYPE_LABELS, EVENT_TYPE_COLORS } from "@/lib/eventData";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { FeedbackDrawer } from "@/components/feedback/FeedbackDrawer";
import { ExportFeedbackCard } from "@/components/feedback/ExportFeedbackCard";
import { MessageSquareText } from "lucide-react";

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

export default function RunDetail() {
  const [, params] = useRoute("/app/create/run/:id");
  const runs = useScheduler(s => s.runs);
  const run = runs.find(r => r.id === params?.id);
  const { toast } = useToast();
  const [feedbackOpen, setFeedbackOpen] = useState(false);

  if (!run) {
    return (
      <AppShell>
        <div className="text-center py-20">
          <h2 className="text-xl font-bold text-slate-900">Run not found</h2>
          <p className="text-slate-500 mt-2">This one-off export doesn't exist.</p>
          <Link href="/app/new">
            <Button className="mt-4">Back to New Product</Button>
          </Link>
        </div>
      </AppShell>
    );
  }

  const handleDownload = (format: string) => {
    toast({ title: `${format.toUpperCase()} Download`, description: `Downloading "${run.name}" as ${format.toUpperCase()}. (Simulated)` });
  };

  const regionNames = run.regions.map(r => MOCK_REGIONS.find(rr => rr.id === r)?.name || r).join(', ');
  const indicatorNames = run.indicatorIds.map(id => MOCK_INDICATORS.find(i => i.id === id)?.name || id);
  const topEvents = getTopEventsForProduct(run.regions, run.indicatorIds, 3);
  const DIRECTION_ICONS: Record<string, any> = { up: ArrowUpRight, down: ArrowDownRight, neutral: Minus };

  return (
    <AppShell>
      <div className="space-y-6 pb-12">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <Link href="/app/new">
              <Button variant="ghost" size="icon" className="rounded-xl">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold font-display text-slate-900">{run.name}</h1>
                <Badge className="bg-emerald-100 text-emerald-700">
                  <CheckCircle2 className="w-3 h-3 mr-1" /> {run.status}
                </Badge>
              </div>
              <p className="text-slate-500 text-sm mt-1">
                {regionNames} · {run.indicatorIds.length} indicators · {run.frequency}
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="rounded-xl" onClick={() => handleDownload('csv')}>
              <FileSpreadsheet className="w-4 h-4 mr-2" /> CSV
            </Button>
            <Button variant="outline" className="rounded-xl" onClick={() => handleDownload('json')}>
              <FileJson className="w-4 h-4 mr-2" /> JSON
            </Button>
            <Button className="rounded-xl bg-indigo-600 hover:bg-indigo-700" onClick={() => handleDownload('xlsx')}>
              <Download className="w-4 h-4 mr-2" /> Download All
            </Button>
            <Button variant="outline" className="rounded-xl" onClick={() => setFeedbackOpen(true)}>
              <MessageSquareText className="w-4 h-4 mr-2" /> Give Feedback
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="border-slate-200/60">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-slate-400 mb-1">
                <Calendar className="w-4 h-4" />
                <span className="text-xs font-semibold uppercase">Date Range</span>
              </div>
              <p className="text-sm font-semibold text-slate-900">{run.dateRange.start} → {run.dateRange.end}</p>
            </CardContent>
          </Card>
          <Card className="border-slate-200/60">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-slate-400 mb-1">
                <Globe className="w-4 h-4" />
                <span className="text-xs font-semibold uppercase">Regions</span>
              </div>
              <p className="text-sm font-semibold text-slate-900">{regionNames}</p>
            </CardContent>
          </Card>
          <Card className="border-slate-200/60">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-slate-400 mb-1">
                <Database className="w-4 h-4" />
                <span className="text-xs font-semibold uppercase">Indicators</span>
              </div>
              <p className="text-sm font-semibold text-slate-900">{run.indicatorIds.length} tracked</p>
            </CardContent>
          </Card>
          <Card className="border-slate-200/60">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-slate-400 mb-1">
                <Clock className="w-4 h-4" />
                <span className="text-xs font-semibold uppercase">Generated</span>
              </div>
              <p className="text-sm font-semibold text-slate-900">{new Date(run.createdAt).toLocaleDateString()}</p>
            </CardContent>
          </Card>
        </div>

        <Card className="border-slate-200/60">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-display">Time Series</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[400px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={run.chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} stroke="#94a3b8" />
                  <YAxis tick={{ fontSize: 11 }} stroke="#94a3b8" />
                  <Tooltip
                    contentStyle={{ borderRadius: 12, borderColor: '#e2e8f0', fontSize: 12 }}
                    labelStyle={{ fontWeight: 600 }}
                  />
                  <Legend />
                  {run.indicatorIds.map((id, i) => {
                    const ind = MOCK_INDICATORS.find(ii => ii.id === id);
                    return (
                      <Line
                        key={id}
                        type="monotone"
                        dataKey={id}
                        name={ind?.name || id}
                        stroke={COLORS[i % COLORS.length]}
                        strokeWidth={2}
                        dot={false}
                      />
                    );
                  })}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200/60">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-display">Provenance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="border rounded-xl overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b">
                    <th className="text-left p-3 text-xs font-semibold text-slate-500">Indicator</th>
                    <th className="text-left p-3 text-xs font-semibold text-slate-500">Source</th>
                    <th className="text-left p-3 text-xs font-semibold text-slate-500">Fallback</th>
                    <th className="text-left p-3 text-xs font-semibold text-slate-500">Confidence</th>
                  </tr>
                </thead>
                <tbody>
                  {run.provenance.map(p => (
                    <tr key={p.indicatorId} className="border-b last:border-0">
                      <td className="p-3 font-medium">{p.indicatorName}</td>
                      <td className="p-3 text-slate-600">{p.chosenSource}</td>
                      <td className="p-3 text-slate-400">{p.fallbackSource}</td>
                      <td className="p-3">
                        <Badge variant="secondary" className={`text-xs ${p.confidence >= 0.9 ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                          {Math.round(p.confidence * 100)}%
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {topEvents.length > 0 && (
          <Card className="border-amber-200/60 bg-amber-50/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg font-display flex items-center gap-2">
                <Zap className="w-5 h-5 text-amber-600" />
                Event-based Impact Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-3 gap-3">
                {topEvents.map(evt => (
                  <Link key={evt.id} href={`/app/events/${evt.id}`}>
                    <div className="p-4 bg-white rounded-xl border border-amber-200/60 hover:border-amber-300 hover:shadow-md transition-all cursor-pointer">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant="outline" className={`text-[9px] ${EVENT_TYPE_COLORS[evt.type]}`}>
                          {EVENT_TYPE_LABELS[evt.type]}
                        </Badge>
                      </div>
                      <p className="text-sm font-semibold text-slate-900">{evt.title}</p>
                      <p className="text-xs text-slate-400 mt-1">{evt.startDate}{evt.endDate ? ` → ${evt.endDate}` : ' → ongoing'}</p>
                      <div className="flex gap-1 mt-2 flex-wrap">
                        {evt.predictedImpacts.map(imp => {
                          const DirIcon = DIRECTION_ICONS[imp.direction];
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
                    </div>
                  </Link>
                ))}
              </div>

              <div className="border rounded-xl overflow-hidden bg-white">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b">
                      <th className="text-left p-3 text-xs font-semibold text-slate-500">Indicator Group</th>
                      <th className="text-left p-3 text-xs font-semibold text-slate-500">Direction</th>
                      <th className="text-left p-3 text-xs font-semibold text-slate-500">Confidence</th>
                      <th className="text-left p-3 text-xs font-semibold text-slate-500">Rationale</th>
                      <th className="text-left p-3 text-xs font-semibold text-slate-500">Evidence</th>
                    </tr>
                  </thead>
                  <tbody>
                    {topEvents.flatMap(evt =>
                      evt.predictedImpacts.map(imp => {
                        const DirIcon = DIRECTION_ICONS[imp.direction];
                        const docCount = getEvidenceForEvent(evt.id).length;
                        return (
                          <tr key={`${evt.id}-${imp.indicatorGroup}`} className="border-b last:border-0">
                            <td className="p-3 font-medium text-slate-900">{imp.indicatorGroup}</td>
                            <td className="p-3">
                              <span className={`inline-flex items-center gap-1 text-xs font-semibold ${
                                imp.direction === 'up' ? 'text-emerald-600' :
                                imp.direction === 'down' ? 'text-red-600' : 'text-slate-500'
                              }`}>
                                <DirIcon className="w-3.5 h-3.5" /> {imp.direction.toUpperCase()} ({imp.magnitude})
                              </span>
                            </td>
                            <td className="p-3">
                              <span className={`font-mono text-xs ${imp.confidence >= 0.8 ? 'text-emerald-600' : imp.confidence >= 0.6 ? 'text-amber-600' : 'text-red-600'}`}>
                                {(imp.confidence * 100).toFixed(0)}%
                              </span>
                            </td>
                            <td className="p-3 text-xs text-slate-600 max-w-xs">{imp.rationale}</td>
                            <td className="p-3">
                              <Link href={`/app/events/${evt.id}`}>
                                <span className="text-xs text-indigo-600 hover:text-indigo-800 cursor-pointer flex items-center gap-1">
                                  <FileText className="w-3 h-3" /> {docCount} docs
                                </span>
                              </Link>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              <div className="flex items-start gap-2 p-3 bg-slate-50 rounded-xl border border-slate-100">
                <AlertCircle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <p className="text-xs text-slate-500">
                  Predictions are model-generated and should be validated against primary sources before use in decision-making.
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        <ExportFeedbackCard
          productId={run.id}
          productName={run.name}
          runId={run.id}
          indicatorIds={run.indicatorIds}
        />
      </div>

      <FeedbackDrawer
        open={feedbackOpen}
        onOpenChange={setFeedbackOpen}
        productId={run.id}
        productName={run.name}
        runId={run.id}
        indicatorIds={run.indicatorIds}
      />
    </AppShell>
  );
}
