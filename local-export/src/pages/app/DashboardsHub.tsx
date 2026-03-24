import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { LineChart, BarChart, Globe, DollarSign, Activity, PieChart } from "lucide-react";

const TEMPLATES = [
  { title: "Global Macro Overview", icon: Globe, desc: "High-level summary of GDP, Inflation, and Rates for G7+BRICS.", color: "text-blue-500", bg: "bg-blue-50" },
  { title: "Inflation Monitor", icon: Activity, desc: "Deep dive into core vs headline inflation, PPI, and wage dynamics.", color: "text-red-500", bg: "bg-red-50" },
  { title: "Labor Markets", icon: PieChart, desc: "Unemployment, participation rates, and JOLTS data analysis.", color: "text-amber-500", bg: "bg-amber-50" },
  { title: "Fiscal & Debt", icon: DollarSign, desc: "Government debt issuance, yield curves, and fiscal balances.", color: "text-emerald-500", bg: "bg-emerald-50" },
];

export default function DashboardsHub() {
  return (
    <AppShell>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold font-display text-slate-900">Dashboard Templates</h1>
          <p className="text-slate-500 mt-1 max-w-2xl">Deploy pre-built analytical views using your subscribed data products.</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Create Custom */}
          <Card className="border-dashed border-2 border-slate-200 bg-slate-50/50 hover:bg-slate-50 hover:border-primary/50 transition-colors cursor-pointer flex flex-col items-center justify-center min-h-[250px] rounded-3xl">
            <div className="w-16 h-16 rounded-full bg-white shadow-sm flex items-center justify-center mb-4">
              <BarChart className="w-8 h-8 text-primary" />
            </div>
            <h3 className="font-display font-bold text-lg text-slate-900">Blank Canvas</h3>
            <p className="text-sm text-slate-500 mt-1">Build from scratch</p>
          </Card>

          {TEMPLATES.map((t, i) => (
            <Card key={i} className="border-slate-200/60 shadow-sm hover:shadow-md transition-shadow rounded-3xl flex flex-col">
              <CardHeader className="pb-2">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${t.bg} ${t.color}`}>
                  <t.icon className="w-6 h-6" />
                </div>
                <CardTitle className="font-display text-xl">{t.title}</CardTitle>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col justify-between">
                <p className="text-slate-600 text-sm mb-6 leading-relaxed">{t.desc}</p>
                <Button className="w-full rounded-xl" variant="outline">Use Template</Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
