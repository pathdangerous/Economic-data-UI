import { useState, useMemo } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, Filter, ArrowUpRight, ArrowDownRight, Minus, FileText,
  AlertTriangle, Flame, Shield, TrendingDown, Stethoscope, Droplets, MapPin
} from "lucide-react";
import {
  MOCK_EVENTS, EVENT_TYPE_LABELS, EVENT_TYPE_COLORS, MacroEvent, EventType,
  getEvidenceForEvent
} from "@/lib/eventData";
import { MOCK_REGIONS } from "@/lib/mockData";

const TYPE_ICONS: Record<EventType, any> = {
  war_conflict: Shield,
  natural_calamity: Flame,
  policy_regulation: FileText,
  financial_crisis: TrendingDown,
  pandemic_health: Stethoscope,
  commodity_shock: Droplets,
};

const SEVERITY_LABELS = ['', 'Minor', 'Low', 'Moderate', 'High', 'Critical'];

const DIRECTION_ICONS: Record<string, any> = {
  up: ArrowUpRight,
  down: ArrowDownRight,
  neutral: Minus,
};

export default function EventFeed() {
  const [search, setSearch] = useState('');
  const [filterRegion, setFilterRegion] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [filterSeverity, setFilterSeverity] = useState('all');

  const filtered = useMemo(() => {
    return MOCK_EVENTS.filter(e => {
      if (search && !e.title.toLowerCase().includes(search.toLowerCase()) &&
          !e.summary.toLowerCase().includes(search.toLowerCase())) return false;
      if (filterRegion !== 'all' && !e.regions.includes(filterRegion)) return false;
      if (filterType !== 'all' && e.type !== filterType) return false;
      if (filterSeverity !== 'all' && e.severity !== parseInt(filterSeverity)) return false;
      return true;
    });
  }, [search, filterRegion, filterType, filterSeverity]);

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold font-display text-slate-900">Event Feed</h1>
          <p className="text-slate-500 text-sm mt-1">
            Real-time macro events impacting your tracked indicators and regions.
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          <aside className="lg:w-64 shrink-0 space-y-4">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input
                placeholder="Search events..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="pl-9 rounded-xl"
              />
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase mb-1 block">Region</label>
                <Select value={filterRegion} onValueChange={setFilterRegion}>
                  <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Regions</SelectItem>
                    {MOCK_REGIONS.map(r => <SelectItem key={r.id} value={r.id}>{r.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase mb-1 block">Event Type</label>
                <Select value={filterType} onValueChange={setFilterType}>
                  <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    {(Object.keys(EVENT_TYPE_LABELS) as EventType[]).map(t => (
                      <SelectItem key={t} value={t}>{EVENT_TYPE_LABELS[t]}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase mb-1 block">Severity</label>
                <Select value={filterSeverity} onValueChange={setFilterSeverity}>
                  <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Levels</SelectItem>
                    {[1, 2, 3, 4, 5].map(s => (
                      <SelectItem key={s} value={String(s)}>{s} — {SEVERITY_LABELS[s]}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="pt-2 border-t border-slate-100">
              <Button variant="outline" size="sm" className="w-full rounded-xl" onClick={() => { setSearch(''); setFilterRegion('all'); setFilterType('all'); setFilterSeverity('all'); }}>
                <Filter className="w-3 h-3 mr-2" /> Reset Filters
              </Button>
            </div>
          </aside>

          <div className="flex-1 space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">{filtered.length} event{filtered.length !== 1 ? 's' : ''}</p>
              <Link href="/app/events/library">
                <Button variant="ghost" size="sm" className="text-indigo-600 hover:text-indigo-800">
                  Explore Library →
                </Button>
              </Link>
            </div>

            <AnimatePresence mode="popLayout">
              {filtered.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-16 bg-white rounded-2xl border border-slate-200/60"
                >
                  <AlertTriangle className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                  <p className="text-slate-500 font-medium">No events match your filters.</p>
                  <div className="flex gap-2 justify-center mt-4">
                    <Button variant="outline" size="sm" onClick={() => { setSearch(''); setFilterRegion('all'); setFilterType('all'); setFilterSeverity('all'); }}>
                      Adjust Filters
                    </Button>
                    <Link href="/app/events/library">
                      <Button variant="outline" size="sm">Explore Library</Button>
                    </Link>
                  </div>
                </motion.div>
              ) : (
                filtered.map((evt, i) => (
                  <EventCard key={evt.id} event={evt} index={i} />
                ))
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

function EventCard({ event, index }: { event: MacroEvent; index: number }) {
  const Icon = TYPE_ICONS[event.type];
  const colorClass = EVENT_TYPE_COLORS[event.type];
  const docCount = getEvidenceForEvent(event.id).length;
  const regionNames = event.regions.map(r => MOCK_REGIONS.find(rr => rr.id === r)?.name || r);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.2, delay: index * 0.05 }}
    >
      <Link href={`/app/events/${event.id}`}>
        <Card className="border-slate-200/60 hover:border-indigo-200 hover:shadow-lg transition-all duration-300 cursor-pointer group">
          <CardContent className="p-5">
            <div className="flex items-start gap-4">
              <div className={`p-2.5 rounded-xl border shrink-0 ${colorClass}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-semibold text-slate-900 group-hover:text-indigo-700 transition-colors">
                      {event.title}
                    </h3>
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      <Badge variant="outline" className={`text-[10px] ${colorClass}`}>
                        {EVENT_TYPE_LABELS[event.type]}
                      </Badge>
                      <span className="text-[10px] text-slate-400">
                        {event.startDate}{event.endDate ? ` → ${event.endDate}` : ' → ongoing'}
                      </span>
                      <span className="text-[10px] text-slate-400 flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {regionNames.join(', ')}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {[...Array(5)].map((_, i) => (
                      <div
                        key={i}
                        className={`w-1.5 h-4 rounded-full ${i < event.severity ? 'bg-red-400' : 'bg-slate-200'}`}
                      />
                    ))}
                  </div>
                </div>
                <p className="text-sm text-slate-500 mt-2 line-clamp-2">{event.summary}</p>
                <div className="flex items-center gap-3 mt-3 flex-wrap">
                  {event.predictedImpacts.slice(0, 3).map(imp => {
                    const DirIcon = DIRECTION_ICONS[imp.direction];
                    return (
                      <Badge
                        key={imp.indicatorGroup}
                        variant="secondary"
                        className={`text-[10px] gap-1 ${
                          imp.direction === 'up' ? 'bg-emerald-50 text-emerald-700' :
                          imp.direction === 'down' ? 'bg-red-50 text-red-700' :
                          'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {imp.indicatorGroup}
                        <DirIcon className="w-3 h-3" />
                      </Badge>
                    );
                  })}
                  {docCount > 0 && (
                    <span className="text-[10px] text-slate-400 flex items-center gap-1">
                      <FileText className="w-3 h-3" /> {docCount} doc{docCount !== 1 ? 's' : ''}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </Link>
    </motion.div>
  );
}
