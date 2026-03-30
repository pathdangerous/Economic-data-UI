import { useState } from "react";
import { useParams, Link } from "wouter";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { motion } from "framer-motion";
import {
  ArrowLeft, ArrowUpRight, ArrowDownRight, Minus, FileText, MapPin, Calendar,
  Shield, Flame, TrendingDown, Stethoscope, Droplets, LinkIcon, ExternalLink, AlertCircle
} from "lucide-react";
import {
  MOCK_EVENTS, EVENT_TYPE_LABELS, EVENT_TYPE_COLORS, EventType,
  getEvidenceForEvent, MOCK_EVIDENCE
} from "@/lib/eventData";
import { MOCK_REGIONS, MOCK_INDICATORS } from "@/lib/mockData";
import { useScheduler } from "@/lib/scheduler";
import { useToast } from "@/hooks/use-toast";

const TYPE_ICONS: Record<EventType, any> = {
  war_conflict: Shield,
  natural_calamity: Flame,
  policy_regulation: FileText,
  financial_crisis: TrendingDown,
  pandemic_health: Stethoscope,
  commodity_shock: Droplets,
};

const SEVERITY_LABELS = ['', 'Minor', 'Low', 'Moderate', 'High', 'Critical'];
const DIRECTION_ICONS: Record<string, any> = { up: ArrowUpRight, down: ArrowDownRight, neutral: Minus };

export default function EventDetail() {
  const { id } = useParams();
  const event = MOCK_EVENTS.find(e => e.id === id);
  const evidence = event ? getEvidenceForEvent(event.id) : [];
  const subs = useScheduler(s => s.subscriptions);
  const { toast } = useToast();
  const [linkDialogOpen, setLinkDialogOpen] = useState(false);
  const [selectedSub, setSelectedSub] = useState('');

  if (!event) {
    return (
      <AppShell>
        <div className="text-center py-20">
          <AlertCircle className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-500 font-medium">Event not found.</p>
          <Link href="/app/events">
            <Button className="mt-4">Back to Event Feed</Button>
          </Link>
        </div>
      </AppShell>
    );
  }

  const Icon = TYPE_ICONS[event.type];
  const colorClass = EVENT_TYPE_COLORS[event.type];
  const regionNames = event.regions.map(r => MOCK_REGIONS.find(rr => rr.id === r)?.name || r);

  const handleLinkToProduct = () => {
    if (selectedSub) {
      toast({ title: "Event Linked", description: `"${event.title}" has been linked to your subscription.` });
      setLinkDialogOpen(false);
      setSelectedSub('');
    }
  };

  return (
    <AppShell>
      <div className="space-y-6 pb-12">
        <div className="flex items-start gap-3">
          <Link href="/app/events">
            <Button variant="ghost" size="icon" className="rounded-xl">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div className="flex-1">
            <div className="flex items-center gap-3 flex-wrap">
              <div className={`p-2.5 rounded-xl border ${colorClass}`}>
                <Icon className="w-5 h-5" />
              </div>
              <h1 className="text-2xl font-bold font-display text-slate-900">{event.title}</h1>
              <Badge variant="outline" className={`${colorClass}`}>{EVENT_TYPE_LABELS[event.type]}</Badge>
              <div className="flex items-center gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className={`w-2 h-5 rounded-full ${i < event.severity ? 'bg-red-400' : 'bg-slate-200'}`} />
                ))}
                <span className="text-xs text-slate-400 ml-1">{SEVERITY_LABELS[event.severity]}</span>
              </div>
            </div>
            <div className="flex items-center gap-4 mt-2 text-sm text-slate-500 flex-wrap">
              <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {regionNames.join(', ')}</span>
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                {event.startDate}{event.endDate ? ` → ${event.endDate}` : ' → ongoing'}
              </span>
            </div>
          </div>
          <Button onClick={() => setLinkDialogOpen(true)} className="shrink-0 rounded-xl bg-indigo-600 hover:bg-indigo-700">
            <LinkIcon className="w-4 h-4 mr-2" /> Link to Product
          </Button>
        </div>

        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList className="bg-slate-100 rounded-xl p-1">
            <TabsTrigger value="overview" className="rounded-lg">Overview</TabsTrigger>
            <TabsTrigger value="evidence" className="rounded-lg">Evidence ({evidence.length})</TabsTrigger>
            <TabsTrigger value="linkage" className="rounded-lg">Indicator Linkage</TabsTrigger>
            <TabsTrigger value="impacts" className="rounded-lg">Predicted Impacts</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
              <Card className="border-slate-200/60">
                <CardContent className="p-6">
                  <p className="text-slate-700 leading-relaxed">{event.summary}</p>
                  <div className="flex flex-wrap gap-2 mt-4">
                    {event.tags.map(tag => (
                      <Badge key={tag} variant="secondary" className="text-xs bg-slate-100">{tag}</Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
              <div className="grid md:grid-cols-3 gap-4">
                <Card className="border-slate-200/60">
                  <CardContent className="p-4">
                    <p className="text-[10px] uppercase font-bold text-slate-400 mb-1">Linked Indicators</p>
                    <p className="text-2xl font-bold text-slate-900">{event.linkedIndicators.length}</p>
                  </CardContent>
                </Card>
                <Card className="border-slate-200/60">
                  <CardContent className="p-4">
                    <p className="text-[10px] uppercase font-bold text-slate-400 mb-1">Evidence Documents</p>
                    <p className="text-2xl font-bold text-slate-900">{evidence.length}</p>
                  </CardContent>
                </Card>
                <Card className="border-slate-200/60">
                  <CardContent className="p-4">
                    <p className="text-[10px] uppercase font-bold text-slate-400 mb-1">Impact Groups</p>
                    <p className="text-2xl font-bold text-slate-900">{event.predictedImpacts.length}</p>
                  </CardContent>
                </Card>
              </div>
            </motion.div>
          </TabsContent>

          <TabsContent value="evidence">
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
              {evidence.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-2xl border">
                  <FileText className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                  <p className="text-slate-500">No evidence documents linked to this event yet.</p>
                </div>
              ) : evidence.map(doc => (
                <Card key={doc.id} className="border-slate-200/60 hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge variant="outline" className="text-[10px]">{doc.source}</Badge>
                          <span className="text-[10px] text-slate-400">{new Date(doc.publishedAt).toLocaleDateString()}</span>
                        </div>
                        <h4 className="font-medium text-slate-900">{doc.title}</h4>
                        <p className="text-sm text-slate-500 mt-1">{doc.snippet}</p>
                        <div className="flex flex-wrap gap-1 mt-2">
                          {doc.extractedEntities.map(entity => (
                            <Badge key={entity} variant="secondary" className="text-[9px] bg-slate-100">{entity}</Badge>
                          ))}
                        </div>
                      </div>
                      <Button variant="ghost" size="icon" className="shrink-0">
                        <ExternalLink className="w-4 h-4 text-slate-400" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </motion.div>
          </TabsContent>

          <TabsContent value="linkage">
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
              <Card className="border-slate-200/60">
                <CardContent className="p-0">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-slate-50 border-b">
                        <th className="text-left p-4 text-xs font-semibold text-slate-400">Indicator</th>
                        <th className="text-left p-4 text-xs font-semibold text-slate-400">Category</th>
                        <th className="text-left p-4 text-xs font-semibold text-slate-400">Link Confidence</th>
                      </tr>
                    </thead>
                    <tbody>
                      {event.linkedIndicators.map(li => {
                        const ind = MOCK_INDICATORS.find(i => i.id === li.indicatorId);
                        return (
                          <tr key={li.indicatorId} className="border-b last:border-0 hover:bg-slate-50 transition-colors">
                            <td className="p-4 font-medium text-slate-900">{li.indicatorName}</td>
                            <td className="p-4 text-slate-500">{ind?.category || '—'}</td>
                            <td className="p-4">
                              <div className="flex items-center gap-2">
                                <div className="w-20 h-2 bg-slate-100 rounded-full overflow-hidden">
                                  <div
                                    className={`h-full rounded-full ${li.linkConfidence >= 0.9 ? 'bg-emerald-500' : li.linkConfidence >= 0.75 ? 'bg-amber-500' : 'bg-red-400'}`}
                                    style={{ width: `${li.linkConfidence * 100}%` }}
                                  />
                                </div>
                                <span className={`font-mono text-xs ${li.linkConfidence >= 0.9 ? 'text-emerald-600' : li.linkConfidence >= 0.75 ? 'text-amber-600' : 'text-red-600'}`}>
                                  {(li.linkConfidence * 100).toFixed(0)}%
                                </span>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </CardContent>
              </Card>
            </motion.div>
          </TabsContent>

          <TabsContent value="impacts">
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="grid md:grid-cols-2 gap-4">
              {event.predictedImpacts.map(imp => {
                const DirIcon = DIRECTION_ICONS[imp.direction];
                return (
                  <Card key={imp.indicatorGroup} className="border-slate-200/60">
                    <CardContent className="p-5">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-semibold text-slate-900">{imp.indicatorGroup}</h4>
                        <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-semibold ${
                          imp.direction === 'up' ? 'bg-emerald-50 text-emerald-700' :
                          imp.direction === 'down' ? 'bg-red-50 text-red-700' :
                          'bg-slate-100 text-slate-600'
                        }`}>
                          <DirIcon className="w-4 h-4" />
                          {imp.direction.toUpperCase()}
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-3 mb-3">
                        <div className="bg-slate-50 rounded-xl p-3">
                          <p className="text-[10px] uppercase font-bold text-slate-400">Magnitude</p>
                          <p className="text-sm font-semibold text-slate-700 capitalize mt-0.5">{imp.magnitude}</p>
                        </div>
                        <div className="bg-slate-50 rounded-xl p-3">
                          <p className="text-[10px] uppercase font-bold text-slate-400">Confidence</p>
                          <p className={`text-sm font-semibold mt-0.5 ${imp.confidence >= 0.8 ? 'text-emerald-600' : imp.confidence >= 0.6 ? 'text-amber-600' : 'text-red-600'}`}>
                            {(imp.confidence * 100).toFixed(0)}%
                          </p>
                        </div>
                      </div>
                      <p className="text-sm text-slate-600">{imp.rationale}</p>
                    </CardContent>
                  </Card>
                );
              })}
            </motion.div>
          </TabsContent>
        </Tabs>
      </div>

      <Dialog open={linkDialogOpen} onOpenChange={setLinkDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display">Link to Subscription / Product</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <p className="text-sm text-slate-500">Choose which tracked dashboard to attach this event to:</p>
            {subs.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-4">No active subscriptions to link to.</p>
            ) : subs.map(sub => (
              <label
                key={sub.id}
                className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                  selectedSub === sub.id ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <input
                  type="radio"
                  name="linkSub"
                  value={sub.id}
                  checked={selectedSub === sub.id}
                  onChange={() => setSelectedSub(sub.id)}
                  className="sr-only"
                />
                <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${selectedSub === sub.id ? 'border-indigo-500' : 'border-slate-300'}`}>
                  {selectedSub === sub.id && <div className="w-2 h-2 rounded-full bg-indigo-500" />}
                </div>
                <div>
                  <p className="text-sm font-medium">{sub.name}</p>
                  <p className="text-xs text-slate-400">{sub.indicatorIds.length} indicators</p>
                </div>
              </label>
            ))}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setLinkDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleLinkToProduct} disabled={!selectedSub} className="bg-indigo-600 hover:bg-indigo-700">Confirm Link</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
