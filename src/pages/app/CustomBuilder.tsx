import { useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { useMetadata } from "@/hooks/use-api";
import { motion, AnimatePresence } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useLocation, Link } from "wouter";
import { Loader2, CheckCircle2, Globe, Database, Calendar, Link as LinkIcon, FileOutput, Radio, ArrowLeft, Bell, Mail, Zap, Search, Shield } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { MOCK_REGIONS, MOCK_INDICATORS, MOCK_SOURCES, TrackedSubscription, RunRecord, makeChartData } from "@/lib/mockData";
import { useScheduler } from "@/lib/scheduler";
import { EVENT_TYPE_LABELS, EventType, EVENT_EVIDENCE_SOURCES, MOCK_EVENTS, getEventsForRegion } from "@/lib/eventData";

const STEPS = [
  { id: 'region', title: 'Regions', icon: Globe },
  { id: 'indicators', title: 'Indicators', icon: Database },
  { id: 'time', title: 'Date Range', icon: Calendar },
  { id: 'events', title: 'Events', icon: Zap },
  { id: 'sources', title: 'Sources', icon: LinkIcon },
  { id: 'output', title: 'Output Type', icon: FileOutput },
  { id: 'review', title: 'Review', icon: CheckCircle2 },
];

const INDICATOR_CATEGORIES = ['GDP', 'Inflation', 'Labor', 'External', 'Fiscal', 'Financial'];

export default function CustomBuilder() {
  const { data: metadata, isLoading } = useMetadata();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const addSubscription = useScheduler(s => s.addSubscription);
  const addRun = useScheduler(s => s.addRun);

  const [step, setStep] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [indicatorSearch, setIndicatorSearch] = useState('');
  const [selections, setSelections] = useState({
    name: '',
    regions: [] as string[],
    indicators: [] as string[],
    sources: [] as string[],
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
    eventTypes: [] as EventType[],
    eventAutoDetect: true,
    eventSources: [] as string[],
    selectedEventIds: [] as string[],
  });

  const toggleArray = (key: 'regions' | 'indicators' | 'sources', id: string) => {
    setSelections(prev => ({
      ...prev,
      [key]: prev[key].includes(id)
        ? prev[key].filter(x => x !== id)
        : [...prev[key], id]
    }));
  };

  const filteredIndicators = metadata?.indicators.filter(i =>
    !indicatorSearch || i.name.toLowerCase().includes(indicatorSearch.toLowerCase()) || i.category.toLowerCase().includes(indicatorSearch.toLowerCase())
  );

  const handleConfirm = async () => {
    setIsGenerating(true);
    await new Promise(resolve => setTimeout(resolve, 2000));
    setIsGenerating(false);

    const id = Math.random().toString(36).substring(2, 10);
    const productName = selections.name || 'Custom Data Product';

    if (selections.outputType === 'subscribe') {
      const newSub: TrackedSubscription = {
        id: `sub_${id}`,
        templateId: 'custom',
        name: productName,
        regions: selections.regions,
        indicatorIds: selections.indicators,
        sources: selections.sources,
        sourcePreference: selections.sourcePreference,
        datePolicy: selections.dateType === 'rolling'
          ? { type: 'rolling', window: selections.rollingWindow }
          : { type: 'fixed', start: selections.fixedStart, end: selections.fixedEnd },
        refreshPolicy: { cadence: selections.cadence, onRelease: selections.onRelease },
        alerts: { inApp: selections.alertInApp, email: selections.alertEmail },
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
          message: 'Custom subscription created. Initial data fetch queued.',
        }],
        provenance: selections.indicators.map(ind => {
          const indicator = MOCK_INDICATORS.find(i => i.id === ind);
          const src = MOCK_SOURCES.find(s => selections.sources.includes(s.id));
          return {
            indicatorId: ind,
            indicatorName: indicator?.name || ind,
            chosenSource: src?.name || 'Auto',
            fallbackSource: MOCK_SOURCES.find(s => s.id !== src?.id)?.name || 'N/A',
            confidence: 0.80 + Math.random() * 0.15,
            lastUpdated: new Date().toISOString(),
          };
        }),
        chartData: [],
      };
      addSubscription(newSub);
      toast({ title: "Subscription Created", description: `Tracking "${productName}". Dashboard will auto-update.` });
      setLocation(`/app/subscriptions/${newSub.id}`);
    } else {
      const newRun: RunRecord = {
        id: `run_${id}`,
        name: `${productName} — One-off`,
        regions: selections.regions,
        indicatorIds: selections.indicators,
        sources: selections.sources,
        dateRange: selections.dateType === 'rolling'
          ? { start: new Date(Date.now() - parseInt(selections.rollingWindow) * 365 * 24 * 3600000).toISOString().split('T')[0], end: new Date().toISOString().split('T')[0] }
          : { start: selections.fixedStart, end: selections.fixedEnd },
        frequency: 'monthly',
        createdAt: new Date().toISOString(),
        status: 'completed',
        chartData: makeChartData(selections.indicators, 20),
        provenance: selections.indicators.map(ind => {
          const indicator = MOCK_INDICATORS.find(i => i.id === ind);
          const src = MOCK_SOURCES.find(s => selections.sources.includes(s.id));
          return {
            indicatorId: ind,
            indicatorName: indicator?.name || ind,
            chosenSource: src?.name || 'Auto',
            fallbackSource: MOCK_SOURCES.find(s => s.id !== src?.id)?.name || 'N/A',
            confidence: 0.80 + Math.random() * 0.15,
            lastUpdated: new Date().toISOString(),
          };
        }),
      };
      addRun(newRun);
      toast({ title: "Export Generated", description: `"${productName}" is ready for download.` });
      setLocation(`/app/create/run/${newRun.id}`);
    }
  };

  if (isLoading) return <AppShell><div className="flex h-64 items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div></AppShell>;

  return (
    <AppShell>
      <div className="max-w-4xl mx-auto space-y-8 pb-20">
        <div className="flex items-center gap-3 mb-2">
          <Link href="/app/new">
            <Button variant="ghost" size="icon" className="rounded-xl">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold font-display text-slate-900">Custom Data Product</h1>
            <p className="text-slate-500 text-sm">Build from scratch — choose any indicators, regions, and sources.</p>
          </div>
        </div>

        <div className="flex justify-between relative mb-12">
          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-slate-100 -z-10 rounded-full" />
          <motion.div
            className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-primary -z-10 rounded-full"
            animate={{ width: `${(step / (STEPS.length - 1)) * 100}%` }}
            transition={{ duration: 0.4, ease: "easeInOut" }}
          />
          {STEPS.map((s, i) => (
            <button key={s.id} onClick={() => i < step && setStep(i)} className="flex flex-col items-center gap-2">
              <motion.div
                animate={i === step ? { scale: 1.1 } : { scale: 1 }}
                className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors shadow-sm ${
                  i === step ? 'bg-primary text-white shadow-primary/30' :
                  i < step ? 'bg-indigo-100 text-primary border-2 border-primary cursor-pointer' :
                  'bg-white text-slate-400 border border-slate-200'
                }`}
              >
                <s.icon className="w-5 h-5" />
              </motion.div>
              <span className={`text-xs font-semibold hidden sm:block ${i === step ? 'text-primary' : 'text-slate-500'}`}>{s.title}</span>
            </button>
          ))}
        </div>

        <Card className="min-h-[480px] border-slate-200/60 shadow-xl shadow-slate-200/40 rounded-3xl flex flex-col">
          <div className="flex-1 p-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                {step === 0 && (
                  <div className="space-y-6">
                    <h2 className="text-xl font-bold font-display">Select Regions</h2>
                    <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3">
                      {metadata?.regions.map(r => (
                        <div
                          key={r.id}
                          onClick={() => toggleArray('regions', r.id)}
                          className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${selections.regions.includes(r.id) ? 'border-primary bg-indigo-50/50' : 'border-slate-100 hover:border-slate-300 bg-white'}`}
                        >
                          <div className="flex justify-between items-start mb-2">
                            <Badge variant="outline" className="text-[10px] uppercase tracking-wider">{r.type}</Badge>
                            {selections.regions.includes(r.id) && <CheckCircle2 className="w-4 h-4 text-primary" />}
                          </div>
                          <span className="font-semibold text-slate-800">{r.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {step === 1 && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h2 className="text-xl font-bold font-display">Select Indicators</h2>
                      <Badge variant="secondary">{selections.indicators.length} selected</Badge>
                    </div>
                    <div className="relative">
                      <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <Input
                        placeholder="Search indicators..."
                        value={indicatorSearch}
                        onChange={e => setIndicatorSearch(e.target.value)}
                        className="pl-9 rounded-xl"
                      />
                    </div>
                    <div className="space-y-5 max-h-[350px] overflow-y-auto pr-2">
                      {INDICATOR_CATEGORIES.map(cat => {
                        const catIndicators = filteredIndicators?.filter(i => i.category === cat) || [];
                        if (catIndicators.length === 0) return null;
                        return (
                          <div key={cat}>
                            <div className="flex items-center justify-between mb-2">
                              <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider">{cat}</h3>
                              <button
                                className="text-xs text-indigo-600 hover:text-indigo-800 font-medium"
                                onClick={() => {
                                  const catIds = catIndicators.map(i => i.id);
                                  const allSelected = catIds.every(id => selections.indicators.includes(id));
                                  setSelections(prev => ({
                                    ...prev,
                                    indicators: allSelected
                                      ? prev.indicators.filter(id => !catIds.includes(id))
                                      : [...new Set([...prev.indicators, ...catIds])],
                                  }));
                                }}
                              >
                                {catIndicators.every(i => selections.indicators.includes(i.id)) ? 'Deselect all' : 'Select all'}
                              </button>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {catIndicators.map(ind => (
                                <Badge
                                  key={ind.id}
                                  variant={selections.indicators.includes(ind.id) ? 'default' : 'outline'}
                                  className={`px-4 py-2 cursor-pointer text-sm transition-all ${selections.indicators.includes(ind.id) ? 'bg-primary text-white' : 'hover:bg-slate-100 border-slate-200 text-slate-700'}`}
                                  onClick={() => toggleArray('indicators', ind.id)}
                                >
                                  {ind.name}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div className="space-y-6">
                    <h2 className="text-xl font-bold font-display">Date Range</h2>
                    <div className="grid grid-cols-2 gap-4">
                      <button
                        onClick={() => setSelections(s => ({ ...s, dateType: 'rolling' }))}
                        className={`p-5 rounded-xl border-2 text-left transition-all ${selections.dateType === 'rolling' ? 'border-primary bg-indigo-50/50' : 'border-slate-100 hover:border-slate-300'}`}
                      >
                        <p className="font-semibold">Rolling Window</p>
                        <p className="text-xs text-slate-500 mt-1">e.g., Last 5 years from today</p>
                      </button>
                      <button
                        onClick={() => setSelections(s => ({ ...s, dateType: 'fixed' }))}
                        className={`p-5 rounded-xl border-2 text-left transition-all ${selections.dateType === 'fixed' ? 'border-primary bg-indigo-50/50' : 'border-slate-100 hover:border-slate-300'}`}
                      >
                        <p className="font-semibold">Fixed Range</p>
                        <p className="text-xs text-slate-500 mt-1">Specific start & end dates</p>
                      </button>
                    </div>
                    {selections.dateType === 'rolling' ? (
                      <div className="max-w-xs">
                        <Label className="text-xs mb-1 block">Window</Label>
                        <Select value={selections.rollingWindow} onValueChange={v => setSelections(s => ({ ...s, rollingWindow: v }))}>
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
                      <div className="grid grid-cols-2 gap-4 max-w-md">
                        <div>
                          <Label className="text-xs mb-1 block">Start Date</Label>
                          <Input type="date" value={selections.fixedStart} onChange={e => setSelections(s => ({ ...s, fixedStart: e.target.value }))} className="h-12 rounded-xl" />
                        </div>
                        <div>
                          <Label className="text-xs mb-1 block">End Date</Label>
                          <Input type="date" value={selections.fixedEnd} onChange={e => setSelections(s => ({ ...s, fixedEnd: e.target.value }))} className="h-12 rounded-xl" />
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {step === 3 && (
                  <div className="space-y-6">
                    <h2 className="text-xl font-bold font-display">Event-based Analysis <span className="text-sm font-normal text-slate-400">(optional)</span></h2>
                    <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-200">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">Include Event-based Impact Summary in my data product</p>
                        <p className="text-xs text-slate-500 mt-0.5">Agent will analyze macro events and predict indicator impacts</p>
                      </div>
                      <Switch
                        checked={selections.eventAnalysisEnabled}
                        onCheckedChange={v => setSelections(s => ({ ...s, eventAnalysisEnabled: v }))}
                      />
                    </div>
                    <AnimatePresence>
                      {selections.eventAnalysisEnabled && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3 }}
                          className="overflow-hidden space-y-5"
                        >
                          <div>
                            <Label className="text-xs font-semibold text-slate-400 uppercase mb-2 block">Event Types</Label>
                            <div className="flex flex-wrap gap-2">
                              {(Object.keys(EVENT_TYPE_LABELS) as EventType[]).map(t => (
                                <Badge
                                  key={t}
                                  variant={selections.eventTypes.includes(t) ? 'default' : 'outline'}
                                  className={`px-3 py-1.5 cursor-pointer transition-all text-sm ${selections.eventTypes.includes(t) ? 'bg-primary text-white' : 'hover:bg-slate-100 border-slate-200 text-slate-700'}`}
                                  onClick={() => setSelections(s => ({
                                    ...s,
                                    eventTypes: s.eventTypes.includes(t) ? s.eventTypes.filter(x => x !== t) : [...s.eventTypes, t]
                                  }))}
                                >
                                  {EVENT_TYPE_LABELS[t]}
                                </Badge>
                              ))}
                            </div>
                          </div>
                          <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                            <div>
                              <p className="text-sm font-medium">Auto-detect events in my date range</p>
                              <p className="text-xs text-slate-400">Agent scans for relevant events automatically</p>
                            </div>
                            <Switch
                              checked={selections.eventAutoDetect}
                              onCheckedChange={v => setSelections(s => ({ ...s, eventAutoDetect: v }))}
                            />
                          </div>
                          {!selections.eventAutoDetect && (
                            <div>
                              <Label className="text-xs font-semibold text-slate-400 uppercase mb-2 block">Select Events Manually</Label>
                              <div className="space-y-2 max-h-48 overflow-y-auto">
                                {getEventsForRegion(selections.regions).map(evt => (
                                  <label key={evt.id} className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${selections.selectedEventIds.includes(evt.id) ? 'border-primary bg-indigo-50' : 'border-slate-200 hover:border-slate-300'}`}>
                                    <Checkbox
                                      checked={selections.selectedEventIds.includes(evt.id)}
                                      onCheckedChange={() => setSelections(s => ({
                                        ...s,
                                        selectedEventIds: s.selectedEventIds.includes(evt.id) ? s.selectedEventIds.filter(x => x !== evt.id) : [...s.selectedEventIds, evt.id]
                                      }))}
                                    />
                                    <div className="flex-1">
                                      <p className="text-sm font-medium">{evt.title}</p>
                                      <p className="text-xs text-slate-400">{evt.startDate} · Severity: {evt.severity}/5</p>
                                    </div>
                                  </label>
                                ))}
                              </div>
                            </div>
                          )}
                          <div>
                            <Label className="text-xs font-semibold text-slate-400 uppercase mb-2 block">Evidence Sources</Label>
                            <div className="space-y-2">
                              {EVENT_EVIDENCE_SOURCES.map(src => (
                                <label key={src} className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-slate-50 cursor-pointer">
                                  <Checkbox
                                    checked={selections.eventSources.includes(src)}
                                    onCheckedChange={() => setSelections(s => ({
                                      ...s,
                                      eventSources: s.eventSources.includes(src) ? s.eventSources.filter(x => x !== src) : [...s.eventSources, src]
                                    }))}
                                  />
                                  <span className="text-sm text-slate-700">{src}</span>
                                </label>
                              ))}
                            </div>
                          </div>
                          <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4 space-y-2">
                            <p className="text-xs font-semibold text-indigo-800 uppercase">What you will get in summary</p>
                            <ul className="text-sm text-indigo-700 space-y-1 list-disc list-inside">
                              <li>Top relevant events in your date range & region</li>
                              <li>Predicted impact per indicator group (direction, magnitude, confidence)</li>
                              <li>Evidence links to supporting documents & reports</li>
                            </ul>
                            <p className="text-[10px] text-indigo-500 mt-1 italic">Evidence links will be included in the final summary.</p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}

                {step === 4 && (
                  <div className="space-y-6">
                    <h2 className="text-xl font-bold font-display">Data Sources</h2>
                    <div className="grid grid-cols-2 gap-3 mb-4">
                      <button
                        onClick={() => setSelections(s => ({ ...s, sourcePreference: 'auto' }))}
                        className={`p-4 rounded-xl border-2 text-left transition-all ${selections.sourcePreference === 'auto' ? 'border-primary bg-indigo-50/50' : 'border-slate-100 hover:border-slate-300'}`}
                      >
                        <p className="font-semibold text-sm">Auto-select Best</p>
                        <p className="text-xs text-slate-500 mt-1">System picks optimal source per indicator</p>
                      </button>
                      <button
                        onClick={() => setSelections(s => ({ ...s, sourcePreference: 'locked' }))}
                        className={`p-4 rounded-xl border-2 text-left transition-all ${selections.sourcePreference === 'locked' ? 'border-primary bg-indigo-50/50' : 'border-slate-100 hover:border-slate-300'}`}
                      >
                        <p className="font-semibold text-sm">Manual Priority</p>
                        <p className="text-xs text-slate-500 mt-1">Choose preferred sources in order</p>
                      </button>
                    </div>
                    <div className="space-y-3">
                      {metadata?.sources.map(s => (
                        <div key={s.id} className="flex items-center justify-between p-4 border border-slate-200 rounded-xl bg-white hover:bg-slate-50 transition-colors">
                          <div className="flex items-center gap-3">
                            <Checkbox
                              id={`src_${s.id}`}
                              checked={selections.sources.includes(s.id)}
                              onCheckedChange={() => toggleArray('sources', s.id)}
                            />
                            <label htmlFor={`src_${s.id}`} className="font-medium text-slate-900 cursor-pointer">{s.name}</label>
                          </div>
                          <div className="flex gap-2">
                            <Badge variant="secondary" className="bg-slate-100 text-slate-600 font-mono text-xs">{s.coverage}% Cov.</Badge>
                            <Badge variant="outline" className="border-emerald-200 text-emerald-700 bg-emerald-50">Verified</Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                    {selections.indicators.length > 0 && (
                      <div className="mt-4">
                        <p className="text-xs font-semibold text-slate-400 uppercase mb-2">Provenance Preview</p>
                        <div className="border rounded-xl overflow-hidden">
                          <table className="w-full text-sm">
                            <thead>
                              <tr className="bg-slate-50 border-b">
                                <th className="text-left p-3 text-xs font-semibold text-slate-500">Indicator</th>
                                <th className="text-left p-3 text-xs font-semibold text-slate-500">Primary Source</th>
                                <th className="text-left p-3 text-xs font-semibold text-slate-500">Fallback</th>
                              </tr>
                            </thead>
                            <tbody>
                              {selections.indicators.slice(0, 5).map(indId => {
                                const ind = MOCK_INDICATORS.find(i => i.id === indId);
                                const primary = selections.sources[0] ? MOCK_SOURCES.find(s => s.id === selections.sources[0]) : MOCK_SOURCES[0];
                                const fallback = selections.sources[1] ? MOCK_SOURCES.find(s => s.id === selections.sources[1]) : MOCK_SOURCES[1];
                                return (
                                  <tr key={indId} className="border-b last:border-0">
                                    <td className="p-3 font-medium">{ind?.name}</td>
                                    <td className="p-3 text-slate-600">{primary?.name || 'Auto'}</td>
                                    <td className="p-3 text-slate-400">{fallback?.name || 'N/A'}</td>
                                  </tr>
                                );
                              })}
                              {selections.indicators.length > 5 && (
                                <tr><td colSpan={3} className="p-3 text-center text-xs text-slate-400">+{selections.indicators.length - 5} more indicators</td></tr>
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {step === 5 && (
                  <div className="space-y-6">
                    <h2 className="text-xl font-bold font-display">Output Type</h2>
                    <div className="grid grid-cols-2 gap-4">
                      <button
                        onClick={() => setSelections(s => ({ ...s, outputType: 'subscribe' }))}
                        className={`p-6 rounded-xl border-2 text-left transition-all ${selections.outputType === 'subscribe' ? 'border-indigo-500 bg-indigo-50 ring-2 ring-indigo-200' : 'border-slate-100 hover:border-slate-300'}`}
                      >
                        <Radio className={`w-6 h-6 mb-3 ${selections.outputType === 'subscribe' ? 'text-indigo-600' : 'text-slate-400'}`} />
                        <p className="font-semibold">Subscribe</p>
                        <p className="text-xs text-slate-500 mt-1">Create a tracked dashboard that auto-refreshes when sources publish new data.</p>
                      </button>
                      <button
                        onClick={() => setSelections(s => ({ ...s, outputType: 'oneoff' }))}
                        className={`p-6 rounded-xl border-2 text-left transition-all ${selections.outputType === 'oneoff' ? 'border-violet-500 bg-violet-50 ring-2 ring-violet-200' : 'border-slate-100 hover:border-slate-300'}`}
                      >
                        <FileOutput className={`w-6 h-6 mb-3 ${selections.outputType === 'oneoff' ? 'text-violet-600' : 'text-slate-400'}`} />
                        <p className="font-semibold">One-off Export</p>
                        <p className="text-xs text-slate-500 mt-1">Generate data once. Download as CSV/JSON. No auto-updates.</p>
                      </button>
                    </div>
                    {selections.outputType === 'subscribe' && (
                      <div className="space-y-3 pt-3 border-t border-slate-100">
                        <div className="max-w-xs">
                          <Label className="text-xs mb-1 block">Refresh Cadence</Label>
                          <Select value={selections.cadence} onValueChange={v => setSelections(s => ({ ...s, cadence: v }))}>
                            <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="every 6h">Every 6 Hours</SelectItem>
                              <SelectItem value="daily">Daily</SelectItem>
                              <SelectItem value="weekly">Weekly</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                          <div><p className="text-sm font-medium">Refresh on Release</p><p className="text-xs text-slate-400">Auto-trigger when sources publish</p></div>
                          <Switch checked={selections.onRelease} onCheckedChange={v => setSelections(s => ({ ...s, onRelease: v }))} />
                        </div>
                        <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                          <div className="flex items-center gap-2"><Bell className="w-4 h-4 text-slate-400" /><p className="text-sm font-medium">In-app Alerts</p></div>
                          <Switch checked={selections.alertInApp} onCheckedChange={v => setSelections(s => ({ ...s, alertInApp: v }))} />
                        </div>
                        <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                          <div className="flex items-center gap-2"><Mail className="w-4 h-4 text-slate-400" /><p className="text-sm font-medium">Email Alerts</p></div>
                          <Switch checked={selections.alertEmail} onCheckedChange={v => setSelections(s => ({ ...s, alertEmail: v }))} />
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {step === 6 && (
                  <div className="space-y-6">
                    {isGenerating ? (
                      <div className="flex flex-col items-center justify-center text-center py-8 space-y-6">
                        <div className="relative w-24 h-24">
                          <div className="absolute inset-0 border-4 border-slate-100 rounded-full"></div>
                          <div className="absolute inset-0 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                          <Database className="absolute inset-0 m-auto w-8 h-8 text-primary animate-pulse" />
                        </div>
                        <div>
                          <h3 className="text-xl font-bold font-display text-slate-900">
                            {selections.outputType === 'subscribe' ? 'Setting up tracked dashboard...' : 'Generating export...'}
                          </h3>
                          <p className="text-slate-500 mt-2">Harmonizing series, running imputation, and building data pipeline.</p>
                        </div>
                        <div className="w-full max-w-sm bg-slate-900 rounded-xl p-4 text-left font-mono text-xs text-emerald-400 h-28 overflow-hidden shadow-inner">
                          <p>&gt; Fetching from {selections.sources.length > 0 ? MOCK_SOURCES.find(s => s.id === selections.sources[0])?.name : 'sources'}...</p>
                          <p>&gt; Aligning calendars...</p>
                          <p>&gt; Computing transforms...</p>
                          <p className="animate-pulse">_</p>
                        </div>
                      </div>
                    ) : (
                      <>
                        <h2 className="text-xl font-bold font-display">Review & Confirm</h2>
                        <div className="space-y-2">
                          <div>
                            <Label className="text-xs mb-1 block">Product Name</Label>
                            <Input
                              placeholder="e.g. EM Sovereign Monitor"
                              value={selections.name}
                              onChange={e => setSelections(s => ({ ...s, name: e.target.value }))}
                              className="h-12 rounded-xl max-w-md"
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                            <p className="text-xs text-slate-400 uppercase font-semibold mb-1">Regions</p>
                            <p className="text-sm font-semibold">{selections.regions.map(r => MOCK_REGIONS.find(rr => rr.id === r)?.name).join(', ') || 'None'}</p>
                          </div>
                          <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                            <p className="text-xs text-slate-400 uppercase font-semibold mb-1">Indicators</p>
                            <p className="text-sm font-semibold">{selections.indicators.length} selected</p>
                          </div>
                          <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                            <p className="text-xs text-slate-400 uppercase font-semibold mb-1">Date Range</p>
                            <p className="text-sm font-semibold">{selections.dateType === 'rolling' ? `Rolling ${selections.rollingWindow}` : `${selections.fixedStart} → ${selections.fixedEnd}`}</p>
                          </div>
                          <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                            <p className="text-xs text-slate-400 uppercase font-semibold mb-1">Sources</p>
                            <p className="text-sm font-semibold">{selections.sources.length > 0 ? selections.sources.map(s => MOCK_SOURCES.find(ss => ss.id === s)?.name).join(', ') : 'Auto'}</p>
                          </div>
                        </div>
                        <div className={`p-4 rounded-xl border ${selections.outputType === 'subscribe' ? 'bg-indigo-50 border-indigo-200' : 'bg-violet-50 border-violet-200'}`}>
                          <div className="flex items-center gap-2">
                            {selections.outputType === 'subscribe' ? <Radio className="w-4 h-4 text-indigo-600" /> : <FileOutput className="w-4 h-4 text-violet-600" />}
                            <p className="text-sm font-semibold">{selections.outputType === 'subscribe' ? 'Tracked Dashboard (auto-updates)' : 'One-off Export (static)'}</p>
                          </div>
                        </div>
                        <div className={`p-4 rounded-xl border ${selections.eventAnalysisEnabled ? 'bg-amber-50 border-amber-200' : 'bg-slate-50 border-slate-100'}`}>
                          <div className="flex items-center gap-2">
                            <Zap className={`w-4 h-4 ${selections.eventAnalysisEnabled ? 'text-amber-600' : 'text-slate-400'}`} />
                            <p className="text-sm font-semibold">
                              Event Intelligence: {selections.eventAnalysisEnabled ? 'ON' : 'OFF'}
                            </p>
                          </div>
                          {selections.eventAnalysisEnabled && (
                            <p className="text-xs text-amber-700 mt-1 ml-6">
                              {selections.eventTypes.length > 0 ? selections.eventTypes.map(t => EVENT_TYPE_LABELS[t]).join(', ') : 'All types'} · {selections.eventAutoDetect ? 'Auto-detect' : `${selections.selectedEventIds.length} events selected`}
                            </p>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="p-6 border-t border-slate-100 bg-slate-50/50 flex justify-between rounded-b-3xl">
            <Button variant="outline" onClick={() => setStep(s => s - 1)} disabled={step === 0 || isGenerating} className="rounded-xl px-6">
              Back
            </Button>
            {step < STEPS.length - 1 ? (
              <Button onClick={() => setStep(s => s + 1)} className="rounded-xl px-8 shadow-md">
                Next Step
              </Button>
            ) : (
              <Button
                onClick={handleConfirm}
                disabled={isGenerating}
                className={`rounded-xl px-8 shadow-md ${selections.outputType === 'subscribe' ? 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-200' : 'bg-violet-600 hover:bg-violet-700 shadow-violet-200'}`}
              >
                {isGenerating ? 'Processing...' : selections.outputType === 'subscribe' ? 'Confirm & Subscribe' : 'Generate Export'}
              </Button>
            )}
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
