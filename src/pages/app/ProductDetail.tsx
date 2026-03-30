import { useParams } from "wouter";
import { AppShell } from "@/components/layout/AppShell";
import { useProduct, useChartData } from "@/hooks/use-api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Legend } from "recharts";
import { VibeCard } from "@/components/ui/VibeCard";
import { Download, Share2, Code, History, AlertCircle, FileSpreadsheet } from "lucide-react";

export default function ProductDetail() {
  const { id } = useParams();
  const { data: product, isLoading: pLoading } = useProduct(id!);
  const { data: chartData, isLoading: cLoading } = useChartData(id!);

  if (pLoading) return <AppShell><div className="animate-pulse space-y-8"><div className="h-20 bg-slate-200 rounded-xl" /><div className="h-96 bg-slate-200 rounded-xl" /></div></AppShell>;
  if (!product) return <AppShell><div>Product not found</div></AppShell>;

  return (
    <AppShell>
      <div className="space-y-6">
        
        {/* Header Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-3xl border border-slate-200/60 shadow-sm">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Badge className="bg-primary/10 text-primary hover:bg-primary/20">{product.regions.join(', ').toUpperCase()}</Badge>
              <span className="text-sm text-slate-500 flex items-center gap-1"><History className="w-3 h-3"/> Updated 2h ago</span>
            </div>
            <h1 className="text-3xl font-bold font-display text-slate-900">{product.name}</h1>
            <p className="text-slate-500 mt-1 max-w-2xl">{product.description}</p>
          </div>
          
          <div className="flex gap-2 w-full md:w-auto">
            <Button variant="outline" className="rounded-xl flex-1 md:flex-none bg-slate-50 hover:bg-slate-100">
              <Share2 className="w-4 h-4 mr-2 text-slate-500" /> Share
            </Button>
            <Button className="rounded-xl flex-1 md:flex-none shadow-md">
              <Download className="w-4 h-4 mr-2" /> Export CSV
            </Button>
          </div>
        </div>

        {/* Vibe / Metrics Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <VibeCard title="Momentum Score" value={product.metrics.momentum.toFixed(2)} type="momentum" trend="up" description="Accelerating growth" />
          <VibeCard title="Volatility Index" value={product.metrics.volatility.toFixed(2)} type="volatility" trend="neutral" />
          <VibeCard title="Macro Regime" value={product.metrics.regime} type="regime" />
          <VibeCard title="Surprise Score" value={product.metrics.surpriseScore > 0 ? `+${product.metrics.surpriseScore.toFixed(2)}` : product.metrics.surpriseScore.toFixed(2)} type="surprise" trend={product.metrics.surpriseScore > 0 ? "up" : "down"} />
        </div>

        {/* Main Chart Area */}
        <div className="grid lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2 border-slate-200/60 shadow-sm rounded-3xl overflow-hidden">
            <CardHeader className="bg-slate-50/50 border-b border-slate-100 pb-4">
              <CardTitle className="font-display">Time Series Analysis</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              {cLoading ? (
                <div className="h-[400px] flex items-center justify-center text-slate-400">Loading chart...</div>
              ) : (
                <div className="h-[400px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                      <XAxis dataKey="date" tick={{fontSize: 12, fill: '#64748b'}} tickLine={false} axisLine={false} tickMargin={10} minTickGap={30} />
                      <YAxis tick={{fontSize: 12, fill: '#64748b'}} tickLine={false} axisLine={false} />
                      <RechartsTooltip 
                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px -5px rgb(0 0 0 / 0.1)', fontWeight: 500 }}
                      />
                      <Legend iconType="circle" wrapperStyle={{ fontSize: '14px', paddingTop: '20px' }} />
                      <Line type="monotone" dataKey="US" stroke="var(--chart-1)" strokeWidth={3} dot={false} activeDot={{r: 6, strokeWidth: 0}} />
                      <Line type="monotone" dataKey="EU" stroke="var(--chart-2)" strokeWidth={3} dot={false} />
                      <Line type="monotone" dataKey="UK" stroke="var(--chart-4)" strokeWidth={3} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Context Panel */}
          <div className="space-y-6">
            <Card className="border-slate-200/60 shadow-sm rounded-3xl">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg font-display">Integration</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button variant="outline" className="w-full justify-start h-12 rounded-xl border-slate-200">
                  <Code className="w-4 h-4 mr-3 text-indigo-500" /> REST API Endpoint
                </Button>
                <Button variant="outline" className="w-full justify-start h-12 rounded-xl border-slate-200">
                  <FileSpreadsheet className="w-4 h-4 mr-3 text-emerald-500" /> Excel Plugin Sync
                </Button>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 mt-4">
                  <p className="text-xs font-mono text-slate-500 break-all">
                    GET /api/v1/products/{id}/series
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-slate-200/60 shadow-sm rounded-3xl">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg font-display">Provenance</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-4">
                  <li className="flex gap-3">
                    <div className="w-2 h-2 mt-2 rounded-full bg-emerald-500 shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-slate-900">Data Sourced</p>
                      <p className="text-xs text-slate-500">World Bank, FRED via direct API.</p>
                    </div>
                  </li>
                  <li className="flex gap-3">
                    <div className="w-2 h-2 mt-2 rounded-full bg-blue-500 shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-slate-900">Harmonization</p>
                      <p className="text-xs text-slate-500">Linear interpolation applied to missing quarters.</p>
                    </div>
                  </li>
                  <li className="flex gap-3">
                    <div className="w-2 h-2 mt-2 rounded-full bg-amber-500 shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-slate-900">AI Summary Gen</p>
                      <p className="text-xs text-slate-500">GPT-4 Turbo applied to raw outputs.</p>
                    </div>
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
