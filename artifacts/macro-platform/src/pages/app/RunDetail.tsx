import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useScheduler } from "@/lib/scheduler";
import { useRoute, Link } from "wouter";
import { ArrowLeft, Download, FileJson, FileSpreadsheet, CheckCircle2, Calendar, Globe, Database, Clock } from "lucide-react";
import { MOCK_REGIONS, MOCK_INDICATORS, MOCK_SOURCES } from "@/lib/mockData";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { useToast } from "@/hooks/use-toast";

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

export default function RunDetail() {
  const [, params] = useRoute("/app/create/run/:id");
  const runs = useScheduler(s => s.runs);
  const run = runs.find(r => r.id === params?.id);
  const { toast } = useToast();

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
      </div>
    </AppShell>
  );
}
