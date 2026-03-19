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
  ArrowLeft, Search, FileText, ExternalLink, X, Calendar, Tag, Link2,
  BookOpen
} from "lucide-react";
import { MOCK_EVIDENCE, MOCK_EVENTS, EvidenceDocument } from "@/lib/eventData";

const SOURCE_OPTIONS = ['NSO', 'UN', 'Central Bank', 'News', 'Disaster DB'] as const;

export default function EvidenceVault() {
  const [search, setSearch] = useState('');
  const [filterSource, setFilterSource] = useState('all');
  const [selectedDoc, setSelectedDoc] = useState<EvidenceDocument | null>(null);

  const filtered = useMemo(() => {
    return MOCK_EVIDENCE.filter(d => {
      if (search && !d.title.toLowerCase().includes(search.toLowerCase()) &&
          !d.snippet.toLowerCase().includes(search.toLowerCase()) &&
          !d.extractedEntities.some(e => e.toLowerCase().includes(search.toLowerCase()))) return false;
      if (filterSource !== 'all' && d.source !== filterSource) return false;
      return true;
    }).sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
  }, [search, filterSource]);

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
            <h1 className="text-2xl font-bold font-display text-slate-900">Evidence Vault</h1>
            <p className="text-slate-500 text-sm">Browse documents, bulletins, and releases collected by the Event Intelligence Agent.</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input
              placeholder="Search documents, entities, snippets..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9 rounded-xl"
            />
          </div>
          <Select value={filterSource} onValueChange={setFilterSource}>
            <SelectTrigger className="w-48 rounded-xl"><SelectValue placeholder="Source" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Sources</SelectItem>
              {SOURCE_OPTIONS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        <p className="text-sm text-slate-500">{filtered.length} document{filtered.length !== 1 ? 's' : ''}</p>

        <div className="flex gap-6">
          <div className="flex-1 space-y-3">
            <AnimatePresence mode="popLayout">
              {filtered.map((doc, i) => {
                const linkedEvents = doc.linkedEventIds.map(eid => MOCK_EVENTS.find(e => e.id === eid)).filter(Boolean);
                return (
                  <motion.div
                    key={doc.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ delay: i * 0.03 }}
                  >
                    <Card
                      className={`border-slate-200/60 hover:shadow-md transition-all cursor-pointer ${selectedDoc?.id === doc.id ? 'ring-2 ring-indigo-300 border-indigo-200' : ''}`}
                      onClick={() => setSelectedDoc(doc)}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <Badge variant="outline" className="text-[10px]">{doc.source}</Badge>
                              <span className="text-[10px] text-slate-400">{new Date(doc.publishedAt).toLocaleDateString()}</span>
                            </div>
                            <h4 className="font-medium text-slate-900 truncate">{doc.title}</h4>
                            <p className="text-sm text-slate-500 mt-1 line-clamp-1">{doc.snippet}</p>
                            <div className="flex items-center gap-2 mt-2 flex-wrap">
                              {doc.extractedEntities.slice(0, 3).map(entity => (
                                <Badge key={entity} variant="secondary" className="text-[9px] bg-slate-100">{entity}</Badge>
                              ))}
                              {linkedEvents.length > 0 && (
                                <span className="text-[10px] text-slate-400 flex items-center gap-1">
                                  <Link2 className="w-3 h-3" /> {linkedEvents.length} event{linkedEvents.length > 1 ? 's' : ''}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          <AnimatePresence>
            {selectedDoc && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.2 }}
                className="hidden lg:block w-96 shrink-0"
              >
                <Card className="border-slate-200/60 sticky top-24">
                  <CardContent className="p-5 space-y-4">
                    <div className="flex items-start justify-between">
                      <h3 className="font-semibold text-slate-900 text-sm pr-2">{selectedDoc.title}</h3>
                      <Button variant="ghost" size="icon" className="shrink-0 -mt-1 -mr-2" onClick={() => setSelectedDoc(null)}>
                        <X className="w-4 h-4" />
                      </Button>
                    </div>

                    <div className="space-y-3 text-sm">
                      <div className="flex items-center gap-2 text-slate-500">
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>Source: <strong>{selectedDoc.source}</strong></span>
                      </div>
                      <div className="flex items-center gap-2 text-slate-500">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{new Date(selectedDoc.publishedAt).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                      </div>
                    </div>

                    <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                      <p className="text-sm text-slate-700 leading-relaxed">{selectedDoc.snippet}</p>
                    </div>

                    <div>
                      <p className="text-[10px] uppercase font-bold text-slate-400 mb-2 flex items-center gap-1">
                        <Tag className="w-3 h-3" /> Extracted Entities
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedDoc.extractedEntities.map(entity => (
                          <Badge key={entity} variant="secondary" className="text-xs">{entity}</Badge>
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="text-[10px] uppercase font-bold text-slate-400 mb-2 flex items-center gap-1">
                        <Link2 className="w-3 h-3" /> Linked Events
                      </p>
                      <div className="space-y-1.5">
                        {selectedDoc.linkedEventIds.map(eid => {
                          const evt = MOCK_EVENTS.find(e => e.id === eid);
                          return evt ? (
                            <Link key={eid} href={`/app/events/${eid}`}>
                              <span className="text-sm text-indigo-600 hover:text-indigo-800 cursor-pointer block">{evt.title}</span>
                            </Link>
                          ) : null;
                        })}
                      </div>
                    </div>

                    <div>
                      <p className="text-[10px] uppercase font-bold text-slate-400 mb-2">Linked Indicators</p>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedDoc.linkedIndicatorNames.map(name => (
                          <Badge key={name} variant="outline" className="text-[10px]">{name}</Badge>
                        ))}
                      </div>
                    </div>

                    <Button variant="outline" className="w-full rounded-xl" disabled>
                      <ExternalLink className="w-3.5 h-3.5 mr-2" /> View Full Document
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </AppShell>
  );
}
