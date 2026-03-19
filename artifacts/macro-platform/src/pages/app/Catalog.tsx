import { useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { useCatalog } from "@/hooks/use-api";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Globe, TrendingUp, Users, Ship, Landmark, BarChart3, Loader2, Bell, Mail, Radio, CheckCircle } from "lucide-react";
import { MOCK_REGIONS, MOCK_INDICATORS, MOCK_SOURCES, CatalogTemplate, TrackedSubscription } from "@/lib/mockData";
import { useScheduler } from "@/lib/scheduler";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";

const ICON_MAP: Record<string, any> = {
  globe: Globe, 'trending-up': TrendingUp, users: Users,
  ship: Ship, landmark: Landmark, 'bar-chart': BarChart3,
};

const CATEGORY_COLORS: Record<string, string> = {
  GDP: 'bg-blue-50 text-blue-700 border-blue-200',
  Inflation: 'bg-red-50 text-red-700 border-red-200',
  Labor: 'bg-amber-50 text-amber-700 border-amber-200',
  External: 'bg-teal-50 text-teal-700 border-teal-200',
  Fiscal: 'bg-purple-50 text-purple-700 border-purple-200',
  Financial: 'bg-indigo-50 text-indigo-700 border-indigo-200',
};

export default function Catalog() {
  const { data: catalog, isLoading } = useCatalog();
  const [selectedTemplate, setSelectedTemplate] = useState<CatalogTemplate | null>(null);
  const [wizardOpen, setWizardOpen] = useState(false);
  const [wizardStep, setWizardStep] = useState(0);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const addSubscription = useScheduler(s => s.addSubscription);

  const [config, setConfig] = useState({
    regions: [] as string[],
    indicators: [] as string[],
    dateType: 'rolling' as 'rolling' | 'fixed',
    rollingWindow: '5Y',
    fixedStart: '2020-01-01',
    fixedEnd: '2025-12-31',
    sourcePreference: 'auto' as 'auto' | 'locked',
    cadence: 'daily',
    onRelease: true,
    alertInApp: true,
    alertEmail: false,
  });

  const openWizard = (tpl: CatalogTemplate) => {
    setSelectedTemplate(tpl);
    setConfig(c => ({
      ...c,
      indicators: [...tpl.indicatorIds],
      regions: [],
    }));
    setWizardStep(0);
    setWizardOpen(true);
  };

  const toggleRegion = (id: string) => {
    setConfig(c => ({
      ...c,
      regions: c.regions.includes(id)
        ? c.regions.filter(r => r !== id)
        : [...c.regions, id],
    }));
  };

  const toggleIndicator = (id: string) => {
    setConfig(c => ({
      ...c,
      indicators: c.indicators.includes(id)
        ? c.indicators.filter(i => i !== id)
        : [...c.indicators, id],
    }));
  };

  const handleSubscribe = () => {
    if (!selectedTemplate) return;
    const newSub: TrackedSubscription = {
      id: `sub_${Math.random().toString(36).substring(2, 10)}`,
      templateId: selectedTemplate.id,
      name: `${selectedTemplate.name} — Custom`,
      regions: config.regions,
      indicatorIds: config.indicators,
      sources: selectedTemplate.supportedSources,
      sourcePreference: config.sourcePreference,
      datePolicy: config.dateType === 'rolling'
        ? { type: 'rolling', window: config.rollingWindow }
        : { type: 'fixed', start: config.fixedStart, end: config.fixedEnd },
      refreshPolicy: { cadence: config.cadence, onRelease: config.onRelease },
      alerts: { inApp: config.alertInApp, email: config.alertEmail },
      autoRefreshEnabled: true,
      status: 'fresh',
      createdAt: new Date().toISOString(),
      lastCheckedAt: new Date().toISOString(),
      lastUpdatedAt: new Date().toISOString(),
      nextCheckAt: new Date(Date.now() + 6 * 3600000).toISOString(),
      updateLog: [{
        id: Math.random().toString(36).substring(2, 10),
        timestamp: new Date().toISOString(),
        source: 'System',
        indicatorsUpdated: 0,
        type: 'CONFIG_UPDATED',
        message: 'Subscription created. Initial data fetch queued.',
      }],
      provenance: config.indicators.map(ind => {
        const indicator = MOCK_INDICATORS.find(i => i.id === ind);
        return {
          indicatorId: ind,
          indicatorName: indicator?.name || ind,
          chosenSource: MOCK_SOURCES[0].name,
          fallbackSource: MOCK_SOURCES[1]?.name || 'N/A',
          confidence: 0.85 + Math.random() * 0.1,
          lastUpdated: new Date().toISOString(),
        };
      }),
      chartData: [],
    };

    addSubscription(newSub);
    setWizardOpen(false);
    toast({ title: "Subscription Created", description: `Now tracking ${selectedTemplate.name}. Dashboard will auto-update.` });
    setLocation(`/app/subscriptions/${newSub.id}`);
  };

  const WIZARD_STEPS = ['Regions', 'Indicators', 'Date Range', 'Sources', 'Refresh', 'Alerts'];

  return (
    <AppShell>
      <div className="space-y-8">
        <div className="text-center max-w-3xl mx-auto">
          <h1 className="text-3xl font-bold font-display text-slate-900">Data Product Catalog</h1>
          <p className="text-slate-500 mt-2">
            Browse curated data product templates. Subscribe to track dashboards that auto-update whenever sources release new data.
          </p>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {catalog?.map(tpl => {
              const Icon = ICON_MAP[tpl.icon] || Globe;
              const colorClass = CATEGORY_COLORS[tpl.category] || 'bg-slate-50 text-slate-700 border-slate-200';
              const indicators = tpl.indicatorIds.map(id => MOCK_INDICATORS.find(i => i.id === id)).filter(Boolean);
              const sources = tpl.supportedSources.map(id => MOCK_SOURCES.find(s => s.id === id)).filter(Boolean);

              return (
                <Card key={tpl.id} className="border-slate-200/60 hover:border-indigo-200 hover:shadow-lg transition-all duration-300 flex flex-col">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className={`p-3 rounded-xl border ${colorClass}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <Badge variant="outline" className="text-[10px]">{tpl.typicalFrequency}</Badge>
                    </div>
                    <CardTitle className="text-lg font-display mt-3">{tpl.name}</CardTitle>
                    <p className="text-sm text-slate-500 mt-1">{tpl.description}</p>
                  </CardHeader>
                  <CardContent className="flex-1 space-y-3">
                    <div>
                      <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Indicators</p>
                      <div className="flex flex-wrap gap-1.5">
                        {indicators.map(ind => (
                          <Badge key={ind!.id} variant="secondary" className="text-[10px] font-normal">{ind!.name}</Badge>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Sources</p>
                      <div className="flex flex-wrap gap-1.5">
                        {sources.map(src => (
                          <Badge key={src!.id} variant="outline" className="text-[10px] font-normal">{src!.name}</Badge>
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-slate-400 italic">{tpl.coverageNotes}</p>
                  </CardContent>
                  <CardFooter className="pt-0">
                    <Button className="w-full bg-indigo-600 hover:bg-indigo-700" onClick={() => openWizard(tpl)}>
                      <Radio className="mr-2 w-4 h-4" /> Subscribe (Track Dashboard)
                    </Button>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      <Dialog open={wizardOpen} onOpenChange={setWizardOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-display">
              Configure Subscription — {selectedTemplate?.name}
            </DialogTitle>
            <div className="flex gap-1.5 mt-3">
              {WIZARD_STEPS.map((step, i) => (
                <button
                  key={step}
                  onClick={() => setWizardStep(i)}
                  className={`text-[10px] font-semibold px-3 py-1 rounded-full transition-colors ${
                    i === wizardStep
                      ? 'bg-indigo-600 text-white'
                      : i < wizardStep
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {i < wizardStep ? '✓' : ''} {step}
                </button>
              ))}
            </div>
          </DialogHeader>

          <div className="py-4 space-y-4 min-h-[200px]">
            {wizardStep === 0 && (
              <div>
                <Label className="text-sm font-semibold mb-3 block">Select Region(s)</Label>
                <div className="grid grid-cols-3 gap-2">
                  {MOCK_REGIONS.map(r => (
                    <button
                      key={r.id}
                      onClick={() => toggleRegion(r.id)}
                      className={`p-3 rounded-xl border text-sm text-left transition-all ${
                        config.regions.includes(r.id)
                          ? 'border-indigo-500 bg-indigo-50 text-indigo-900'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <span className="text-[10px] uppercase font-bold text-slate-400">{r.type}</span>
                      <p className="font-medium">{r.name}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {wizardStep === 1 && (
              <div>
                <Label className="text-sm font-semibold mb-3 block">Indicator Subset (optional — all selected by default)</Label>
                <div className="grid grid-cols-2 gap-2">
                  {selectedTemplate?.indicatorIds.map(id => {
                    const ind = MOCK_INDICATORS.find(i => i.id === id);
                    if (!ind) return null;
                    return (
                      <button
                        key={id}
                        onClick={() => toggleIndicator(id)}
                        className={`p-3 rounded-xl border text-sm text-left transition-all ${
                          config.indicators.includes(id)
                            ? 'border-indigo-500 bg-indigo-50 text-indigo-900'
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <p className="font-medium">{ind.name}</p>
                        <span className="text-[10px] text-slate-400">{ind.unit}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {wizardStep === 2 && (
              <div className="space-y-4">
                <Label className="text-sm font-semibold block">Date Range Policy</Label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setConfig(c => ({ ...c, dateType: 'rolling' }))}
                    className={`p-4 rounded-xl border text-left ${config.dateType === 'rolling' ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200'}`}
                  >
                    <p className="font-semibold text-sm">Rolling Window</p>
                    <p className="text-xs text-slate-500 mt-1">e.g., Last 5 years from today</p>
                  </button>
                  <button
                    onClick={() => setConfig(c => ({ ...c, dateType: 'fixed' }))}
                    className={`p-4 rounded-xl border text-left ${config.dateType === 'fixed' ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200'}`}
                  >
                    <p className="font-semibold text-sm">Fixed Range</p>
                    <p className="text-xs text-slate-500 mt-1">Specific start & end dates</p>
                  </button>
                </div>
                {config.dateType === 'rolling' && (
                  <div>
                    <Label className="text-xs mb-1 block">Window</Label>
                    <Select value={config.rollingWindow} onValueChange={v => setConfig(c => ({ ...c, rollingWindow: v }))}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1Y">Last 1 Year</SelectItem>
                        <SelectItem value="3Y">Last 3 Years</SelectItem>
                        <SelectItem value="5Y">Last 5 Years</SelectItem>
                        <SelectItem value="10Y">Last 10 Years</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>
            )}

            {wizardStep === 3 && (
              <div className="space-y-4">
                <Label className="text-sm font-semibold block">Source Preference</Label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setConfig(c => ({ ...c, sourcePreference: 'auto' }))}
                    className={`p-4 rounded-xl border text-left ${config.sourcePreference === 'auto' ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200'}`}
                  >
                    <p className="font-semibold text-sm">Auto-select Best</p>
                    <p className="text-xs text-slate-500 mt-1">System picks optimal source per indicator with fallbacks</p>
                  </button>
                  <button
                    onClick={() => setConfig(c => ({ ...c, sourcePreference: 'locked' }))}
                    className={`p-4 rounded-xl border text-left ${config.sourcePreference === 'locked' ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200'}`}
                  >
                    <p className="font-semibold text-sm">Lock to Single Source</p>
                    <p className="text-xs text-slate-500 mt-1">Use one source where possible, fallback otherwise</p>
                  </button>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-400 uppercase mb-2">Available Sources</p>
                  <div className="space-y-2">
                    {selectedTemplate?.supportedSources.map(sid => {
                      const src = MOCK_SOURCES.find(s => s.id === sid);
                      return src && (
                        <div key={sid} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                          <div>
                            <p className="text-sm font-medium">{src.name}</p>
                            <p className="text-xs text-slate-400">Reliability: {src.reliability} · Coverage: {src.coverage}%</p>
                          </div>
                          <CheckCircle className="w-4 h-4 text-emerald-500" />
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {wizardStep === 4 && (
              <div className="space-y-4">
                <Label className="text-sm font-semibold block">Refresh Policy</Label>
                <div>
                  <Label className="text-xs mb-1 block">Poll Cadence</Label>
                  <Select value={config.cadence} onValueChange={v => setConfig(c => ({ ...c, cadence: v }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="every 6h">Every 6 Hours</SelectItem>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
                  <div>
                    <p className="text-sm font-medium">Refresh on Release</p>
                    <p className="text-xs text-slate-400 mt-0.5">Trigger update when source agencies publish new data (where supported)</p>
                  </div>
                  <Switch checked={config.onRelease} onCheckedChange={v => setConfig(c => ({ ...c, onRelease: v }))} />
                </div>
              </div>
            )}

            {wizardStep === 5 && (
              <div className="space-y-4">
                <Label className="text-sm font-semibold block">Alert Preferences</Label>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
                    <div className="flex items-center gap-3">
                      <Bell className="w-4 h-4 text-slate-500" />
                      <div>
                        <p className="text-sm font-medium">In-app Notifications</p>
                        <p className="text-xs text-slate-400">Badge and toast when new data arrives</p>
                      </div>
                    </div>
                    <Switch checked={config.alertInApp} onCheckedChange={v => setConfig(c => ({ ...c, alertInApp: v }))} />
                  </div>
                  <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
                    <div className="flex items-center gap-3">
                      <Mail className="w-4 h-4 text-slate-500" />
                      <div>
                        <p className="text-sm font-medium">Email Alerts</p>
                        <p className="text-xs text-slate-400">Send digest email on data updates</p>
                      </div>
                    </div>
                    <Switch checked={config.alertEmail} onCheckedChange={v => setConfig(c => ({ ...c, alertEmail: v }))} />
                  </div>
                </div>
              </div>
            )}
          </div>

          <DialogFooter className="flex justify-between">
            <div>
              {wizardStep > 0 && (
                <Button variant="ghost" onClick={() => setWizardStep(s => s - 1)}>Back</Button>
              )}
            </div>
            <div>
              {wizardStep < WIZARD_STEPS.length - 1 ? (
                <Button onClick={() => setWizardStep(s => s + 1)}
                  disabled={wizardStep === 0 && config.regions.length === 0}>
                  Next
                </Button>
              ) : (
                <Button className="bg-indigo-600 hover:bg-indigo-700" onClick={handleSubscribe}>
                  <CheckCircle className="mr-2 w-4 h-4" /> Confirm & Subscribe
                </Button>
              )}
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
