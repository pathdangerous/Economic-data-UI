import { useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { useMetadata, useCreateProduct } from "@/hooks/use-api";
import { motion, AnimatePresence } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { useLocation } from "wouter";
import { Loader2, CheckCircle2, Globe, Database, Calendar, Link as LinkIcon, Settings2, FileOutput } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const STEPS = [
  { id: 'region', title: 'Region & Universe', icon: Globe },
  { id: 'indicators', title: 'Indicators', icon: Database },
  { id: 'time', title: 'Date Range', icon: Calendar },
  { id: 'sources', title: 'Data Sources', icon: LinkIcon },
  { id: 'config', title: 'Configuration', icon: Settings2 },
  { id: 'generate', title: 'Generate', icon: FileOutput },
];

export default function CreateProduct() {
  const { data: metadata, isLoading } = useMetadata();
  const createMut = useCreateProduct();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const [step, setStep] = useState(0);
  const [selections, setSelections] = useState({
    name: '',
    regions: [] as string[],
    indicators: [] as string[],
    sources: [] as string[],
    startDate: '',
    endDate: '',
    frequency: 'monthly',
    fillMissing: 'linear'
  });

  const toggleArray = (key: 'regions' | 'indicators' | 'sources', id: string) => {
    setSelections(prev => ({
      ...prev,
      [key]: prev[key].includes(id) 
        ? prev[key].filter(x => x !== id)
        : [...prev[key], id]
    }));
  };

  const handleGenerate = async () => {
    try {
      const res = await createMut.mutateAsync(selections);
      toast({ title: "Product Created", description: "Your data product is ready." });
      setLocation(`/app/products/${res.id}`);
    } catch (e) {
      toast({ title: "Generation failed", variant: "destructive" });
    }
  };

  if (isLoading) return <AppShell><div className="flex h-64 items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div></AppShell>;

  return (
    <AppShell>
      <div className="max-w-4xl mx-auto space-y-8 pb-20">
        <div className="mb-8">
          <h1 className="text-3xl font-bold font-display text-slate-900">Build Data Product</h1>
          <p className="text-slate-500">Configure parameters to generate a custom harmonized dataset.</p>
        </div>

        {/* Wizard Progress */}
        <div className="flex justify-between relative mb-12">
          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-slate-100 -z-10 rounded-full" />
          <div 
            className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-primary -z-10 transition-all duration-500 rounded-full" 
            style={{ width: `${(step / (STEPS.length - 1)) * 100}%` }}
          />
          {STEPS.map((s, i) => (
            <div key={s.id} className="flex flex-col items-center gap-2">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-300 shadow-sm ${i === step ? 'bg-primary text-white scale-110 shadow-primary/30' : i < step ? 'bg-indigo-100 text-primary border-2 border-primary' : 'bg-white text-slate-400 border border-slate-200'}`}>
                <s.icon className="w-5 h-5" />
              </div>
              <span className={`text-xs font-semibold hidden sm:block ${i === step ? 'text-primary' : 'text-slate-500'}`}>{s.title}</span>
            </div>
          ))}
        </div>

        <Card className="min-h-[500px] border-slate-200/60 shadow-xl shadow-slate-200/40 rounded-3xl flex flex-col">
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
                    <h2 className="text-xl font-bold font-display">Define Geographic Universe</h2>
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
                    <h2 className="text-xl font-bold font-display">Select Macro Indicators</h2>
                    <div className="space-y-6">
                      {['GDP', 'Inflation', 'Labor', 'Financial'].map(cat => (
                        <div key={cat}>
                          <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-3">{cat}</h3>
                          <div className="flex flex-wrap gap-2">
                            {metadata?.indicators.filter(i => i.category === cat).map(ind => (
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
                      ))}
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div className="space-y-6">
                    <h2 className="text-xl font-bold font-display">Temporal Scope</h2>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label>Start Date</Label>
                        <Input type="date" value={selections.startDate} onChange={e => setSelections(s=>({...s, startDate: e.target.value}))} className="h-12 rounded-xl" />
                      </div>
                      <div className="space-y-2">
                        <Label>End Date</Label>
                        <Input type="date" value={selections.endDate} onChange={e => setSelections(s=>({...s, endDate: e.target.value}))} className="h-12 rounded-xl" />
                      </div>
                      <div className="space-y-2 md:col-span-2 mt-4 p-4 bg-amber-50 border border-amber-200 rounded-xl">
                        <p className="text-sm text-amber-800 font-medium">Note on historical data:</p>
                        <p className="text-xs text-amber-700/80 mt-1">Data availability varies by source. Most indicators have 5+ years of history. Some sources support data back to 1980.</p>
                      </div>
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <div className="space-y-6">
                    <h2 className="text-xl font-bold font-display">Data Sources & Provenance</h2>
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
                  </div>
                )}

                {step === 4 && (
                  <div className="space-y-6">
                    <h2 className="text-xl font-bold font-display">Final Configuration</h2>
                    <div className="space-y-6 max-w-md">
                      <div className="space-y-2">
                        <Label>Product Name</Label>
                        <Input 
                          placeholder="e.g. EM Sovereign Monitor" 
                          value={selections.name}
                          onChange={e => setSelections(s=>({...s, name: e.target.value}))}
                          className="h-12 rounded-xl"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Frequency Alignment</Label>
                        <select 
                          className="flex h-12 w-full rounded-xl border border-input bg-transparent px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-ring"
                          value={selections.frequency}
                          onChange={e => setSelections(s=>({...s, frequency: e.target.value}))}
                        >
                          <option value="daily">Daily (Interpolated)</option>
                          <option value="monthly">Monthly (Aggregated)</option>
                          <option value="quarterly">Quarterly</option>
                        </select>
                      </div>
                      <div className="space-y-2">
                        <Label>Missing Value Imputation</Label>
                        <select 
                          className="flex h-12 w-full rounded-xl border border-input bg-transparent px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-ring"
                          value={selections.fillMissing}
                          onChange={e => setSelections(s=>({...s, fillMissing: e.target.value}))}
                        >
                          <option value="none">None (Leave Null)</option>
                          <option value="forward">Forward Fill (LOCF)</option>
                          <option value="linear">Linear Interpolation</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                {step === 5 && (
                  <div className="flex flex-col items-center justify-center text-center py-12 space-y-6">
                    {createMut.isPending ? (
                      <>
                        <div className="relative w-24 h-24">
                          <div className="absolute inset-0 border-4 border-slate-100 rounded-full"></div>
                          <div className="absolute inset-0 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                          <Database className="absolute inset-0 m-auto w-8 h-8 text-primary animate-pulse" />
                        </div>
                        <div>
                          <h3 className="text-xl font-bold font-display text-slate-900">Compiling Matrix...</h3>
                          <p className="text-slate-500 mt-2">Harmonizing series, running imputation, and calculating momentum scores.</p>
                        </div>
                        <div className="w-full max-w-sm bg-slate-900 rounded-xl p-4 text-left font-mono text-xs text-emerald-400 h-32 overflow-hidden shadow-inner">
                          <p>&gt; Fetching from FRED...</p>
                          <p className="delay-100">&gt; Aligning calendars to monthly...</p>
                          <p className="delay-300">&gt; Computing YoY transforms...</p>
                          <p className="delay-500 animate-pulse">_</p>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center">
                          <CheckCircle2 className="w-10 h-10 text-primary" />
                        </div>
                        <div>
                          <h3 className="text-2xl font-bold font-display text-slate-900">Ready to Generate</h3>
                          <p className="text-slate-500 mt-2 max-w-md mx-auto">
                            You've selected {selections.indicators.length} indicators across {selections.regions.length} regions. Click generate to build the pipeline.
                          </p>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="p-6 border-t border-slate-100 bg-slate-50/50 flex justify-between rounded-b-3xl">
            <Button variant="outline" onClick={() => setStep(s=>s-1)} disabled={step === 0 || createMut.isPending} className="rounded-xl px-6">
              Back
            </Button>
            {step < STEPS.length - 1 ? (
              <Button onClick={() => setStep(s=>s+1)} className="rounded-xl px-8 shadow-md">
                Next Step
              </Button>
            ) : (
              <Button 
                onClick={handleGenerate} 
                disabled={createMut.isPending}
                className="rounded-xl px-8 bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-200"
              >
                {createMut.isPending ? "Generating..." : "Generate Product"}
              </Button>
            )}
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
