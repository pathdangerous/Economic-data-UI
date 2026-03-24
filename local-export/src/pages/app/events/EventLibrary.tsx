import { useState, useMemo } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Link } from "wouter";
import { motion } from "framer-motion";
import {
  Search, LayoutList, LayoutGrid, ArrowUpDown, ArrowUpRight, ArrowDownRight, Minus,
  FileText, Shield, Flame, TrendingDown, Stethoscope, Droplets, MapPin, ArrowLeft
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
const DIRECTION_ICONS: Record<string, any> = { up: ArrowUpRight, down: ArrowDownRight, neutral: Minus };

type SortKey = 'newest' | 'severity' | 'relevance';

export default function EventLibrary() {
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [sort, setSort] = useState<SortKey>('newest');
  const [view, setView] = useState<'list' | 'grid'>('list');

  const filtered = useMemo(() => {
    let results = MOCK_EVENTS.filter(e => {
      if (search && !e.title.toLowerCase().includes(search.toLowerCase()) &&
          !e.summary.toLowerCase().includes(search.toLowerCase()) &&
          !e.tags.some(t => t.toLowerCase().includes(search.toLowerCase()))) return false;
      if (filterType !== 'all' && e.type !== filterType) return false;
      return true;
    });
    if (sort === 'newest') results.sort((a, b) => b.startDate.localeCompare(a.startDate));
    else if (sort === 'severity') results.sort((a, b) => b.severity - a.severity);
    else results.sort((a, b) => b.linkedIndicators.length - a.linkedIndicators.length);
    return results;
  }, [search, filterType, sort]);

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Link href="/app/events">
            <Button variant="ghost" size="icon" className="rounded-xl">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold font-display text-slate-900">Event Library</h1>
            <p className="text-slate-500 text-sm">Search, browse, and analyze historical macro events.</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input
              placeholder="Search events, tags, summaries..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9 rounded-xl"
            />
          </div>
          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger className="w-48 rounded-xl"><SelectValue placeholder="Type" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              {(Object.keys(EVENT_TYPE_LABELS) as EventType[]).map(t => (
                <SelectItem key={t} value={t}>{EVENT_TYPE_LABELS[t]}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={sort} onValueChange={v => setSort(v as SortKey)}>
            <SelectTrigger className="w-40 rounded-xl">
              <ArrowUpDown className="w-3 h-3 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest</SelectItem>
              <SelectItem value="severity">Severity</SelectItem>
              <SelectItem value="relevance">Relevance</SelectItem>
            </SelectContent>
          </Select>
          <div className="flex border rounded-xl overflow-hidden">
            <Button
              variant={view === 'list' ? 'default' : 'ghost'}
              size="icon"
              className="rounded-none h-10"
              onClick={() => setView('list')}
            >
              <LayoutList className="w-4 h-4" />
            </Button>
            <Button
              variant={view === 'grid' ? 'default' : 'ghost'}
              size="icon"
              className="rounded-none h-10"
              onClick={() => setView('grid')}
            >
              <LayoutGrid className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <p className="text-sm text-slate-500">{filtered.length} event{filtered.length !== 1 ? 's' : ''} found</p>

        {view === 'list' ? (
          <div className="border rounded-xl overflow-hidden bg-white">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b">
                  <th className="text-left p-3 text-xs font-semibold text-slate-400">Event</th>
                  <th className="text-left p-3 text-xs font-semibold text-slate-400">Type</th>
                  <th className="text-left p-3 text-xs font-semibold text-slate-400">Severity</th>
                  <th className="text-left p-3 text-xs font-semibold text-slate-400">Regions</th>
                  <th className="text-left p-3 text-xs font-semibold text-slate-400">Date</th>
                  <th className="text-left p-3 text-xs font-semibold text-slate-400">Impacts</th>
                  <th className="text-left p-3 text-xs font-semibold text-slate-400">Docs</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((evt, i) => {
                  const docCount = getEvidenceForEvent(evt.id).length;
                  return (
                    <motion.tr
                      key={evt.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.03 }}
                      className="border-b last:border-0 hover:bg-slate-50 transition-colors"
                    >
                      <td className="p-3">
                        <Link href={`/app/events/${evt.id}`}>
                          <span className="font-medium text-indigo-600 hover:text-indigo-800 cursor-pointer">{evt.title}</span>
                        </Link>
                      </td>
                      <td className="p-3">
                        <Badge variant="outline" className={`text-[10px] ${EVENT_TYPE_COLORS[evt.type]}`}>
                          {EVENT_TYPE_LABELS[evt.type]}
                        </Badge>
                      </td>
                      <td className="p-3">
                        <div className="flex gap-0.5">
                          {[...Array(5)].map((_, i) => (
                            <div key={i} className={`w-1.5 h-3 rounded-full ${i < evt.severity ? 'bg-red-400' : 'bg-slate-200'}`} />
                          ))}
                        </div>
                      </td>
                      <td className="p-3 text-slate-500 text-xs">
                        {evt.regions.map(r => MOCK_REGIONS.find(rr => rr.id === r)?.name || r).join(', ')}
                      </td>
                      <td className="p-3 text-xs text-slate-500">{evt.startDate}</td>
                      <td className="p-3">
                        <div className="flex gap-1 flex-wrap">
                          {evt.predictedImpacts.slice(0, 2).map(imp => {
                            const DirIcon = DIRECTION_ICONS[imp.direction];
                            return (
                              <Badge key={imp.indicatorGroup} variant="secondary" className={`text-[9px] gap-0.5 ${
                                imp.direction === 'up' ? 'bg-emerald-50 text-emerald-700' :
                                imp.direction === 'down' ? 'bg-red-50 text-red-700' : 'bg-slate-100 text-slate-600'
                              }`}>
                                {imp.indicatorGroup} <DirIcon className="w-2.5 h-2.5" />
                              </Badge>
                            );
                          })}
                        </div>
                      </td>
                      <td className="p-3 text-xs text-slate-400">{docCount}</td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((evt, i) => {
              const Icon = TYPE_ICONS[evt.type];
              const docCount = getEvidenceForEvent(evt.id).length;
              return (
                <motion.div
                  key={evt.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Link href={`/app/events/${evt.id}`}>
                    <Card className="border-slate-200/60 hover:border-indigo-200 hover:shadow-lg transition-all duration-300 cursor-pointer h-full">
                      <CardContent className="p-5 flex flex-col h-full">
                        <div className="flex items-start justify-between mb-3">
                          <div className={`p-2 rounded-xl border ${EVENT_TYPE_COLORS[evt.type]}`}>
                            <Icon className="w-4 h-4" />
                          </div>
                          <div className="flex gap-0.5">
                            {[...Array(5)].map((_, i) => (
                              <div key={i} className={`w-1.5 h-3 rounded-full ${i < evt.severity ? 'bg-red-400' : 'bg-slate-200'}`} />
                            ))}
                          </div>
                        </div>
                        <h3 className="font-semibold text-slate-900 mb-1">{evt.title}</h3>
                        <p className="text-xs text-slate-400 mb-2">{evt.startDate} · {evt.regions.map(r => MOCK_REGIONS.find(rr => rr.id === r)?.name || r).join(', ')}</p>
                        <p className="text-sm text-slate-500 line-clamp-2 flex-1">{evt.summary}</p>
                        <div className="flex items-center gap-2 mt-3 flex-wrap">
                          {evt.predictedImpacts.slice(0, 3).map(imp => {
                            const DirIcon = DIRECTION_ICONS[imp.direction];
                            return (
                              <Badge key={imp.indicatorGroup} variant="secondary" className={`text-[9px] gap-0.5 ${
                                imp.direction === 'up' ? 'bg-emerald-50 text-emerald-700' :
                                imp.direction === 'down' ? 'bg-red-50 text-red-700' : 'bg-slate-100 text-slate-600'
                              }`}>
                                {imp.indicatorGroup} <DirIcon className="w-2.5 h-2.5" />
                              </Badge>
                            );
                          })}
                          <span className="text-[10px] text-slate-400">{docCount} docs</span>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
