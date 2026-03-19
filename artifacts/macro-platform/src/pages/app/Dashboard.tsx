import { useProducts } from "@/hooks/use-api";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { PlusCircle, Activity, Box, Clock, AlertTriangle, Zap, CheckCircle, Radio, RefreshCw } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { Badge } from "@/components/ui/badge";
import { useScheduler } from "@/lib/scheduler";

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

const STATUS_STYLES: Record<string, string> = {
  fresh: 'bg-emerald-100 text-emerald-700',
  updating: 'bg-blue-100 text-blue-700',
  stale: 'bg-amber-100 text-amber-700',
};

export default function Dashboard() {
  const { data: products, isLoading: prodLoading } = useProducts();
  const subscriptions = useScheduler(s => s.subscriptions);
  const { user } = useAuth();

  const freshCount = subscriptions.filter(s => s.status === 'fresh').length;
  const staleCount = subscriptions.filter(s => s.status === 'stale').length;

  return (
    <AppShell>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold font-display text-slate-900">Platform Overview</h1>
            <p className="text-slate-500 mt-1">Welcome back, {user?.name?.split(' ')[0]}. Here's your workspace summary.</p>
          </div>
          <Link href="/app/create">
            <Button className="rounded-xl shadow-lg shadow-primary/20 hover:-translate-y-0.5 transition-transform">
              <PlusCircle className="mr-2 w-4 h-4" /> New Data Product
            </Button>
          </Link>
        </div>

        {user?.kycStatus === 'pending' && (
          <div className="bg-orange-50 border border-orange-200 rounded-2xl p-4 flex gap-4 items-start">
            <AlertTriangle className="w-5 h-5 text-orange-500 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-orange-800 font-semibold">Account under review</h4>
              <p className="text-orange-700/80 text-sm mt-1">Your KYC application is pending. You currently have read-only access to generic datasets.</p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { title: "Data Products", value: prodLoading ? "-" : products?.length, icon: Box, color: "text-blue-500", bg: "bg-blue-50" },
            { title: "Tracked Dashboards", value: subscriptions.length, icon: Radio, color: "text-emerald-500", bg: "bg-emerald-50" },
            { title: "Fresh", value: freshCount, icon: CheckCircle, color: "text-purple-500", bg: "bg-purple-50" },
            { title: "Stale", value: staleCount, icon: AlertTriangle, color: "text-amber-500", bg: "bg-amber-50" },
          ].map((stat, i) => (
            <Card key={i} className="border-slate-200/60 shadow-sm">
              <CardContent className="p-6 flex items-center gap-4">
                <div className={`p-3 rounded-xl ${stat.bg} ${stat.color}`}>
                  <stat.icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-500">{stat.title}</p>
                  <p className="text-2xl font-bold font-display text-slate-900">{stat.value}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <Card className="lg:col-span-2 border-slate-200/60 shadow-sm flex flex-col">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-lg font-display">Recent Data Products</CardTitle>
              <Link href="/app/products"><Button variant="ghost" size="sm">View All</Button></Link>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col">
              {prodLoading ? (
                <div className="space-y-4">
                  {[1,2,3].map(i => <div key={i} className="h-16 bg-slate-100 rounded-xl animate-pulse" />)}
                </div>
              ) : (
                <div className="space-y-3">
                  {products?.slice(0,4).map(p => (
                    <Link key={p.id} href={`/app/products/${p.id}`}>
                      <div className="group p-4 rounded-xl border border-slate-100 bg-white hover:border-indigo-200 hover:shadow-md transition-all cursor-pointer flex items-center justify-between">
                        <div>
                          <h4 className="font-semibold text-slate-900 group-hover:text-primary transition-colors">{p.name}</h4>
                          <p className="text-xs text-slate-500 mt-1">{p.indicators.length} indicators · {p.regions.length} regions</p>
                        </div>
                        <Badge variant={p.status === 'active' ? 'default' : 'secondary'} className={p.status==='active' ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-100' : ''}>
                          {p.status}
                        </Badge>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border-slate-200/60 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg font-display">Tracked Dashboards</CardTitle>
            </CardHeader>
            <CardContent>
              {subscriptions.length === 0 ? (
                <div className="text-center py-6">
                  <p className="text-sm text-slate-400">No tracked dashboards yet.</p>
                  <Link href="/app/catalog">
                    <Button variant="outline" className="mt-3" size="sm">Browse Catalog</Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {subscriptions.slice(0, 4).map(s => (
                    <Link key={s.id} href={`/app/subscriptions/${s.id}`}>
                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex justify-between items-center hover:border-indigo-200 transition-colors cursor-pointer">
                        <div>
                          <p className="text-sm font-semibold text-slate-900">{s.name}</p>
                          <p className="text-[10px] text-slate-400 mt-0.5">Updated {relativeTime(s.lastUpdatedAt)}</p>
                        </div>
                        <Badge className={`${STATUS_STYLES[s.status]} text-[10px] capitalize`}>
                          {s.status}
                        </Badge>
                      </div>
                    </Link>
                  ))}
                  <Link href="/app/subscriptions">
                    <Button variant="outline" className="w-full mt-2" size="sm">View All Tracked</Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
