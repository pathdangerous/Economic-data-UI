import { useState, useMemo } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { useCatalog } from "@/hooks/use-api";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Globe, TrendingUp, Users, Ship, Landmark, BarChart3, Loader2, Bell, Mail, Radio, CheckCircle, Search, ArrowLeft, FileOutput, Zap } from "lucide-react";
import { MOCK_REGIONS, MOCK_INDICATORS, MOCK_SOURCES, CatalogTemplate, TrackedSubscription, RunRecord, makeChartData } from "@/lib/mockData";
import { EVENT_TYPE_LABELS, EventType, EVENT_EVIDENCE_SOURCES, getEventsForRegion } from "@/lib/eventData";
import { useScheduler } from "@/lib/scheduler";
import { useLocation, Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";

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

const ALL_CATEGORIES = ['GDP', 'Inflation', 'Labor', 'External', 'Fiscal', 'Financial'];
const ALL_FREQUENCIES = ['daily', 'weekly', 'monthly', 'quarterly'];

export default function TemplatePicker() {
  const { data: catalog, isLoading } = useCatalog();
  const [selectedTemplate, setSelectedTemplate] = useState<CatalogTemplate | null>(null);
  const [wizardOpen, setWizardOpen] = useState(false);
  const [wizardStep, setWizardStep] = useState(0);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const addSubscription = useScheduler(s => s.addSubscription);
  const addRun = useScheduler(s => s.addRun);

  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterSource, setFilterSource] = useState('all');
  const [filterFrequency, setFilterFrequency] = useState('all');

  const filteredCatalog = useMemo(() => {
    if (!catalog) return [];
    return catalog.filter(tpl => {
      if (searchQuery && !tpl.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
          !tpl.description.toLowerCase().includes(searchQuery.toLowerCase())) return false;
      if (filterCategory !== 'all' && tpl.category !== filterCategory) return false;
      if (filterSource !== 'all' && !tpl.supportedSources.includes(filterSource)) return false;
      if (filterFrequency !== 'all' && tpl.typicalFrequency !== filterFrequency) return false;
      return true;
    });
  }, [catalog, searchQuery, filterCategory, filterSource, filterFrequency]);

  const [config, setConfig] = useState({
    regions: [] as string[],
    indicators: [] as string[],
    dateType: 'rolling' as 'rolling' | 'fixed',
    rollingWindow: '5Y',
    fixedStart: '2020-01-01',
    fixedEnd: '2025-12-31',
    sourcePreference: 'auto' as 'auto' | 'locked',
    outputType: 'subscribe' as 'subscribe' | 'oneoff',
    cadence: 'daily',
    onRelease: true,
    alertInApp: true,
    alertEmail: false,
    eventAnalysisEnabled: false,
    eventAutoDetect: true,
    eventTypes: [] as EventType[],
  });

  const openWizard = (tpl: CatalogTemplate) => {
    setSelectedTemplate(tpl);
    setConfig(c => ({
      ...c,
      indicators: [...tpl.indicatorIds],
      regions: [],
      outputType: 'subscribe',
    }));
    setWizardStep(0);
    setWizardOpen(true);
  };

  const toggleRegion = (id: string) => {
    setConfig(c => ({
      ...c,
      regions: c.regions.includes(id) ? c.regions.filter(r => r !== id) : [...c.regions, id],
    }));
  };

  const toggleIndicator = (id: string) => {
    setConfig(c => ({
      ...c,
      indicators: c.indicators.includes(id) ? c.indicators.filter(i => i !== id) : [...c.indicators, id],
    }));
  };

  const handleConfirm = () => {
    if (!selectedTemplate) return;
    const id = Math.random().toString(36).substring(2, 10);

    if (config.outputType === 'subscribe') {
      const newSub: TrackedSubscription = {
        id: `sub_${id}`,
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
          message: 'Subscription created from template. Initial data fetch queued.',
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
    } else {
      const newRun: RunRecord = {
        id: `run_${id}`,
        name: `${selectedTemplate.name} — One-off Export`,
        regions: config.regions,
        indicatorIds: config.indicators,
        sources: selectedTemplate.supportedSources,
        dateRange: config.dateType === 'rolling'
          ? { start: new Date(Date.now() - parseInt(config.rollingWindow) * 365 * 24 * 3600000).toISOString().split('T')[0], end: new Date().toISOString().split('T')[0] }
          : { start: config.fixedStart, end: config.fixedEnd },
        frequency: selectedTemplate.typicalFrequency,
        createdAt: new Date().toISOString(),
        status: 'completed',
        chartData: makeChartData(config.indicators, 20),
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
      };
      addRun(newRun);
      setWizardOpen(false);
      toast({ title: "Export Generated", description: `One-off data product "${newRun.name}" is ready.` });
      setLocation(`/app/create/run/${newRun.id}`);
    }
  };

  const WIZARD_STEPS = ['Regions', 'Indicators', 'Date Range', 'Events', 'Sources', 'Output Type', 'Review'];

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex items-center gap-3 mb-2">
          <Link href="/app/new">
            <Button variant="ghost" size="icon" className="rounded-xl">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold font-display text-slate-900">Choose a Template</h1>
            <p className="text-slate-500 text-sm">
              Select a data product template, then configure and choose your output type.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input
              placeholder="Search templates..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="pl-9 rounded-xl"
            />
          </div>
          <Select value={filterCategory} onValueChange={setFilterCategory}>
            <SelectTrigger className="w-40 rounded-xl"><SelectValue placeholder="Category" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {ALL_CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={filterSource} onValueChange={setFilterSource}>
            <SelectTrigger className="w-40 rounded-xl"><SelectValue placeholder="Source" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Sources</SelectItem>
              {MOCK_SOURCES.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={filterFrequency} onValueChange={setFilterFrequency}>
            <SelectTrigger className="w-40 rounded-xl"><SelectValue placeholder="Frequency" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Frequencies</SelectItem>
              {ALL_FREQUENCIES.map(f => <SelectItem key={f} value={f}>{f}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCatalog.map(tpl => {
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
                      Use this template
                    </Button>
                  </CardFooter>
                </Card>
              );
            })}
            {filteredCatalog.length === 0 && (
              <div className="col-span-full text-center py-12 text-slate-400">
                No templates match your filters. Try adjusting your search.
              </div>
            )}
          </div>
        )}
      </div>

      <Dialog open={wizardOpen} onOpenChange={setWizardOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-display">
              Configure — {selectedTemplate?.name}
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
            <AnimatePresence mode="wait">
              <motion.div key={wizardStep} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }}>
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
                    <Label className="text-sm font-semibold mb-3 block">Indicator Subset (all selected by default)</Label>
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
                        className={`p-4 rounded-xl border text-left transition-all ${config.dateType === 'rolling' ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200 hover:border-slate-300'}`}
                      >
                        <p className="font-semibold text-sm">Rolling Window</p>
                        <p className="text-xs text-slate-500 mt-1">e.g., Last 5 years from today</p>
                      </button>
                      <button
                        onClick={() => setConfig(c => ({ ...c, dateType: 'fixed' }))}
                        className={`p-4 rounded-xl border text-left transition-all ${config.dateType === 'fixed' ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200 hover:border-slate-300'}`}
                      >
                        <p className="font-semibold text-sm">Fixed Range</p>
                        <p className="text-xs text-slate-500 mt-1">Specific start & end dates</p>
                      </button>
                    </div>
                    {config.dateType === 'rolling' ? (
                      <div>
                        <Label className="text-xs mb-1 block">Window</Label>
                        <Select value={config.rollingWindow} onValueChange={v => setConfig(c => ({ ...c, rollingWindow: v }))}>
                          <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="1Y">Last 1 Year</SelectItem>
                            <SelectItem value="3Y">Last 3 Years</SelectItem>
                            <SelectItem value="5Y">Last 5 Years</SelectItem>
                            <SelectItem value="10Y">Last 10 Years</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <Label className="text-xs mb-1 block">Start</Label>
                          <Input type="date" value={config.fixedStart} onChange={e => setConfig(c => ({ ...c, fixedStart: e.target.value }))} className="rounded-xl" />
                        </div>
                        <div>
                          <Label className="text-xs mb-1 block">End</Label>
                          <Input type="date" value={config.fixedEnd} onChange={e => setConfig(c => ({ ...c, fixedEnd: e.target.value }))} className="rounded-xl" />
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {wizardStep === 3 && (
                  <div className="space-y-4">
                    <Label className="text-sm font-semibold block">Event-based Analysis <span className="font-normal text-slate-400">(optional)</span></Label>
                    <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200">
                      <div>
                        <p className="text-sm font-medium">Include Event Impact Summary</p>
                        <p className="text-xs text-slate-400">Agent will analyze macro events for your data product</p>
                      </div>
                      <Switch
                        checked={config.eventAnalysisEnabled}
                        onCheckedChange={v => setConfig(c => ({ ...c, eventAnalysisEnabled: v }))}
                      />
                    </div>
                    {config.eventAnalysisEnabled && (
                      <div className="space-y-3 pt-2">
                        <div>
                          <p className="text-xs font-semibold text-slate-400 uppercase mb-2">Event Types</p>
                          <div className="flex flex-wrap gap-1.5">
                            {(Object.keys(EVENT_TYPE_LABELS) as EventType[]).map(t => (
                              <Badge
                                key={t}
                                variant={config.eventTypes.includes(t) ? 'default' : 'outline'}
                                className={`text-xs px-2.5 py-1 cursor-pointer ${config.eventTypes.includes(t) ? 'bg-primary text-white' : 'hover:bg-slate-100'}`}
                                onClick={() => setConfig(c => ({
                                  ...c,
                                  eventTypes: c.eventTypes.includes(t) ? c.eventTypes.filter(x => x !== t) : [...c.eventTypes, t]
                                }))}
                              >
                                {EVENT_TYPE_LABELS[t]}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                          <div>
                            <p className="text-sm font-medium">Auto-detect in date range</p>
                            <p className="text-xs text-slate-400">Agent scans for events automatically</p>
                          </div>
                          <Switch checked={config.eventAutoDetect} onCheckedChange={v => setConfig(c => ({ ...c, eventAutoDetect: v }))} />
                        </div>
                        <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-3">
                          <ul className="text-xs text-indigo-700 space-y-1 list-disc list-inside">
                            <li>Top relevant events with predicted impacts</li>
                            <li>Confidence scores and rationale</li>
                            <li>Evidence links to source documents</li>
                          </ul>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {wizardStep === 4 && (
                  <div className="space-y-4">
                    <Label className="text-sm font-semibold block">Source Preference</Label>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        onClick={() => setConfig(c => ({ ...c, sourcePreference: 'auto' }))}
                        className={`p-4 rounded-xl border text-left transition-all ${config.sourcePreference === 'auto' ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200 hover:border-slate-300'}`}
                      >
                        <p className="font-semibold text-sm">Auto-select Best</p>
                        <p className="text-xs text-slate-500 mt-1">Optimal source per indicator with fallbacks</p>
                      </button>
                      <button
                        onClick={() => setConfig(c => ({ ...c, sourcePreference: 'locked' }))}
                        className={`p-4 rounded-xl border text-left transition-all ${config.sourcePreference === 'locked' ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200 hover:border-slate-300'}`}
                      >
                        <p className="font-semibold text-sm">Lock to Single Source</p>
                        <p className="text-xs text-slate-500 mt-1">Use one source where possible</p>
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

                {wizardStep === 5 && (
                  <div className="space-y-4">
                    <Label className="text-sm font-semibold block">Output Type</Label>
                    <div className="grid grid-cols-2 gap-4">
                      <button
                        onClick={() => setConfig(c => ({ ...c, outputType: 'subscribe' }))}
                        className={`p-5 rounded-xl border text-left transition-all ${config.outputType === 'subscribe' ? 'border-indigo-500 bg-indigo-50 ring-2 ring-indigo-200' : 'border-slate-200 hover:border-slate-300'}`}
                      >
                        <Radio className={`w-5 h-5 mb-2 ${config.outputType === 'subscribe' ? 'text-indigo-600' : 'text-slate-400'}`} />
                        <p className="font-semibold text-sm">Subscribe</p>
                        <p className="text-xs text-slate-500 mt-1">Create a tracked dashboard that auto-refreshes when sources publish new data.</p>
                      </button>
                      <button
                        onClick={() => setConfig(c => ({ ...c, outputType: 'oneoff' }))}
                        className={`p-5 rounded-xl border text-left transition-all ${config.outputType === 'oneoff' ? 'border-violet-500 bg-violet-50 ring-2 ring-violet-200' : 'border-slate-200 hover:border-slate-300'}`}
                      >
                        <FileOutput className={`w-5 h-5 mb-2 ${config.outputType === 'oneoff' ? 'text-violet-600' : 'text-slate-400'}`} />
                        <p className="font-semibold text-sm">One-off Export</p>
                        <p className="text-xs text-slate-500 mt-1">Generate data once. Download as CSV/JSON. No auto-updates.</p>
                      </button>
                    </div>
                    {config.outputType === 'subscribe' && (
                      <div className="space-y-3 pt-2 border-t border-slate-100">
                        <div>
                          <Label className="text-xs mb-1 block">Refresh Cadence</Label>
                          <Select value={config.cadence} onValueChange={v => setConfig(c => ({ ...c, cadence: v }))}>
                            <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="every 6h">Every 6 Hours</SelectItem>
                              <SelectItem value="daily">Daily</SelectItem>
                              <SelectItem value="weekly">Weekly</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                          <div>
                            <p className="text-sm font-medium">Refresh on Release</p>
                            <p className="text-xs text-slate-400">Auto-trigger when sources publish</p>
                          </div>
                          <Switch checked={config.onRelease} onCheckedChange={v => setConfig(c => ({ ...c, onRelease: v }))} />
                        </div>
                        <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                          <div className="flex items-center gap-2">
                            <Bell className="w-4 h-4 text-slate-400" />
                            <p className="text-sm font-medium">In-app Alerts</p>
                          </div>
                          <Switch checked={config.alertInApp} onCheckedChange={v => setConfig(c => ({ ...c, alertInApp: v }))} />
                        </div>
                        <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                          <div className="flex items-center gap-2">
                            <Mail className="w-4 h-4 text-slate-400" />
                            <p className="text-sm font-medium">Email Alerts</p>
                          </div>
                          <Switch checked={config.alertEmail} onCheckedChange={v => setConfig(c => ({ ...c, alertEmail: v }))} />
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {wizardStep === 6 && (
                  <div className="space-y-4">
                    <Label className="text-sm font-semibold block">Review Configuration</Label>
                    <div className="space-y-3">
                      <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                        <p className="text-xs text-slate-400 uppercase font-semibold mb-1">Template</p>
                        <p className="text-sm font-semibold">{selectedTemplate?.name}</p>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                          <p className="text-xs text-slate-400 uppercase font-semibold mb-1">Regions</p>
                          <p className="text-sm font-semibold">{config.regions.length > 0 ? config.regions.map(r => MOCK_REGIONS.find(rr => rr.id === r)?.name).join(', ') : 'None selected'}</p>
                        </div>
                        <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                          <p className="text-xs text-slate-400 uppercase font-semibold mb-1">Indicators</p>
                          <p className="text-sm font-semibold">{config.indicators.length}</p>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                          <p className="text-xs text-slate-400 uppercase font-semibold mb-1">Date Policy</p>
                          <p className="text-sm font-semibold">{config.dateType === 'rolling' ? `Rolling ${config.rollingWindow}` : `${config.fixedStart} → ${config.fixedEnd}`}</p>
                        </div>
                        <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                          <p className="text-xs text-slate-400 uppercase font-semibold mb-1">Sources</p>
                          <p className="text-sm font-semibold capitalize">{config.sourcePreference}</p>
                        </div>
                      </div>
                      <div className={`p-4 rounded-xl border ${config.outputType === 'subscribe' ? 'bg-indigo-50 border-indigo-200' : 'bg-violet-50 border-violet-200'}`}>
                        <p className="text-xs text-slate-400 uppercase font-semibold mb-1">Output</p>
                        <div className="flex items-center gap-2">
                          {config.outputType === 'subscribe' ? <Radio className="w-4 h-4 text-indigo-600" /> : <FileOutput className="w-4 h-4 text-violet-600" />}
                          <p className="text-sm font-semibold">{config.outputType === 'subscribe' ? 'Tracked Dashboard (auto-updates)' : 'One-off Export (static)'}</p>
                        </div>
                      </div>
                      <div className={`p-4 rounded-xl border ${config.eventAnalysisEnabled ? 'bg-amber-50 border-amber-200' : 'bg-slate-50 border-slate-100'}`}>
                        <p className="text-xs text-slate-400 uppercase font-semibold mb-1">Event Intelligence</p>
                        <div className="flex items-center gap-2">
                          <Zap className={`w-4 h-4 ${config.eventAnalysisEnabled ? 'text-amber-600' : 'text-slate-400'}`} />
                          <p className="text-sm font-semibold">{config.eventAnalysisEnabled ? 'Enabled' : 'Disabled'}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          <DialogFooter className="flex justify-between">
            <div>
              {wizardStep > 0 && (
                <Button variant="ghost" onClick={() => setWizardStep(s => s - 1)}>Back</Button>
              )}
            </div>
            <div>
              {wizardStep < WIZARD_STEPS.length - 1 ? (
                <Button onClick={() => setWizardStep(s => s + 1)} disabled={wizardStep === 0 && config.regions.length === 0}>
                  Next
                </Button>
              ) : (
                <Button
                  className={config.outputType === 'subscribe' ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-violet-600 hover:bg-violet-700'}
                  onClick={handleConfirm}
                >
                  {config.outputType === 'subscribe' ? (
                    <><Radio className="mr-2 w-4 h-4" /> Confirm & Subscribe</>
                  ) : (
                    <><FileOutput className="mr-2 w-4 h-4" /> Generate Export</>
                  )}
                </Button>
              )}
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
