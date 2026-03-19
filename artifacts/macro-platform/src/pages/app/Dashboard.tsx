import { useProducts, useSubscriptions } from "@/hooks/use-api";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { PlusCircle, Activity, Box, Lock, Clock, AlertTriangle, Zap, CheckCircle } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { Badge } from "@/components/ui/badge";

export default function Dashboard() {
  const { data: products, isLoading: prodLoading } = useProducts();
  const { data: subs, isLoading: subLoading } = useSubscriptions();
  const { user } = useAuth();

  return (
    <AppShell>
      <div className="space-y-8">
        
        {/* Header Section */}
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

        {/* KYC Warning if pending */}
        {user?.kycStatus === 'pending' && (
          <div className="bg-orange-50 border border-orange-200 rounded-2xl p-4 flex gap-4 items-start">
            <AlertTriangle className="w-5 h-5 text-orange-500 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-orange-800 font-semibold">Account under review</h4>
              <p className="text-orange-700/80 text-sm mt-1">Your KYC application is pending. You currently have read-only access to generic datasets. Enterprise features are locked.</p>
            </div>
          </div>
        )}

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { title: "Active Products", value: prodLoading ? "-" : products?.length, icon: Box, color: "text-blue-500", bg: "bg-blue-50" },
            { title: "Active Subs", value: subLoading ? "-" : subs?.filter(s => s.active).length, icon: Activity, color: "text-emerald-500", bg: "bg-emerald-50" },
            { title: "API Requests (30d)", value: "1.2M", icon: ZapIcon, color: "text-purple-500", bg: "bg-purple-50" },
            { title: "Last Sync", value: "2h ago", icon: Clock, color: "text-slate-500", bg: "bg-slate-100" },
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
          {/* Recent Products */}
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
                          <p className="text-xs text-slate-500 mt-1">{p.indicators.length} indicators • {p.regions.length} regions</p>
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

          {/* Subscriptions Widget */}
          <Card className="border-slate-200/60 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg font-display">Marketplace Subscriptions</CardTitle>
            </CardHeader>
            <CardContent>
               {subLoading ? (
                  <div className="h-40 bg-slate-100 rounded-xl animate-pulse" />
               ) : (
                 <div className="space-y-4">
                   {subs?.slice(0,3).map(s => (
                     <div key={s.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex justify-between items-center">
                       <div>
                         <p className="text-sm font-semibold text-slate-900">{s.title}</p>
                         <p className="text-xs text-slate-500">{s.active ? 'Active' : 'Available'}</p>
                       </div>
                       {s.active ? (
                         <CheckCircle className="w-5 h-5 text-emerald-500" />
                       ) : (
                         <Lock className="w-4 h-4 text-slate-400" />
                       )}
                     </div>
                   ))}
                   <Link href="/app/subscriptions">
                     <Button variant="outline" className="w-full mt-2">Explore Marketplace</Button>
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

function ZapIcon(props: any) { return <Zap {...props} /> }
