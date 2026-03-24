import { useState, useCallback } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft, Play, Search, Activity, FileText, Zap, Link2,
  Clock, AlertCircle, CheckCircle, Loader2, ChevronDown
} from "lucide-react";
import { MOCK_AGENT_STATUS, AgentLogEntry, AgentState } from "@/lib/eventData";
import { useToast } from "@/hooks/use-toast";

const STATE_CONFIG: Record<AgentState, { label: string; color: string; icon: any; pulse: boolean }> = {
  IDLE: { label: 'Idle', color: 'bg-slate-100 text-slate-700', icon: CheckCircle, pulse: false },
  RUNNING: { label: 'Running', color: 'bg-blue-100 text-blue-700', icon: Loader2, pulse: true },
  ERROR: { label: 'Error', color: 'bg-red-100 text-red-700', icon: AlertCircle, pulse: false },
};

const LOG_LEVEL_COLORS: Record<string, string> = {
  info: 'text-emerald-600 bg-emerald-50',
  warn: 'text-amber-600 bg-amber-50',
  error: 'text-red-600 bg-red-50',
};

function relativeTime(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export default function AgentMonitor() {
  const [agentState, setAgentState] = useState<AgentState>(MOCK_AGENT_STATUS.state);
  const [logs, setLogs] = useState<AgentLogEntry[]>(MOCK_AGENT_STATUS.logs);
  const [logSearch, setLogSearch] = useState('');
  const [showAllLogs, setShowAllLogs] = useState(false);
  const { toast } = useToast();

  const handleRunNow = useCallback(async () => {
    setAgentState('RUNNING');
    toast({ title: "Agent Started", description: "Event Intelligence scan is running..." });

    const runningLogs: AgentLogEntry[] = [
      { timestamp: new Date().toISOString(), level: 'info', message: 'Agent run initiated by manual trigger.' },
    ];
    setLogs(prev => [...runningLogs, ...prev]);

    await new Promise(r => setTimeout(r, 1200));
    setLogs(prev => [{ timestamp: new Date().toISOString(), level: 'info', message: 'Scanning NSO document feeds...' }, ...prev]);

    await new Promise(r => setTimeout(r, 800));
    setLogs(prev => [{ timestamp: new Date().toISOString(), level: 'info', message: 'Scanning UN/UNData bulletin feeds...' }, ...prev]);

    await new Promise(r => setTimeout(r, 1000));
    setLogs(prev => [{ timestamp: new Date().toISOString(), level: 'info', message: 'Scanning Central Bank release feeds...' }, ...prev]);

    await new Promise(r => setTimeout(r, 600));
    setLogs(prev => [{ timestamp: new Date().toISOString(), level: 'info', message: 'Ingested 5 new documents.' }, ...prev]);

    await new Promise(r => setTimeout(r, 800));
    setLogs(prev => [{ timestamp: new Date().toISOString(), level: 'info', message: 'Updated impact predictions for 2 events.' }, ...prev]);

    await new Promise(r => setTimeout(r, 500));
    setLogs(prev => [{ timestamp: new Date().toISOString(), level: 'info', message: 'Event Intelligence scan completed successfully.' }, ...prev]);

    setAgentState('IDLE');
    toast({ title: "Scan Complete", description: "Agent processed 5 documents and updated 2 events." });
  }, [toast]);

  const stateConfig = STATE_CONFIG[agentState];
  const StateIcon = stateConfig.icon;

  const filteredLogs = logs.filter(l =>
    !logSearch || l.message.toLowerCase().includes(logSearch.toLowerCase())
  );
  const displayedLogs = showAllLogs ? filteredLogs : filteredLogs.slice(0, 10);

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Link href="/app/events">
            <Button variant="ghost" size="icon" className="rounded-xl">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div className="flex-1">
            <h1 className="text-2xl font-bold font-display text-slate-900">Agent Monitor</h1>
            <p className="text-slate-500 text-sm">Event Intelligence Agent status, logs, and controls.</p>
          </div>
          <Button
            onClick={handleRunNow}
            disabled={agentState === 'RUNNING'}
            className="rounded-xl bg-indigo-600 hover:bg-indigo-700"
          >
            {agentState === 'RUNNING' ? (
              <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Running...</>
            ) : (
              <><Play className="w-4 h-4 mr-2" /> Run Now</>
            )}
          </Button>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="border-slate-200/60">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <p className="text-[10px] uppercase font-bold text-slate-400">Status</p>
                <motion.div
                  animate={stateConfig.pulse ? { scale: [1, 1.1, 1] } : {}}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                >
                  <Badge className={`${stateConfig.color} gap-1`}>
                    <StateIcon className={`w-3 h-3 ${agentState === 'RUNNING' ? 'animate-spin' : ''}`} />
                    {stateConfig.label}
                  </Badge>
                </motion.div>
              </div>
              <div className="mt-3 flex items-center gap-2 text-sm text-slate-500">
                <Clock className="w-3.5 h-3.5" />
                Last run: {relativeTime(MOCK_AGENT_STATUS.lastRunAt)}
              </div>
            </CardContent>
          </Card>

          <Card className="border-slate-200/60">
            <CardContent className="p-4">
              <p className="text-[10px] uppercase font-bold text-slate-400 mb-2">Documents Ingested</p>
              <p className="text-3xl font-bold text-slate-900">{MOCK_AGENT_STATUS.stats.documentsIngested}</p>
              <div className="flex items-center gap-1 mt-1">
                <FileText className="w-3 h-3 text-slate-400" />
                <span className="text-xs text-slate-400">All time</span>
              </div>
            </CardContent>
          </Card>

          <Card className="border-slate-200/60">
            <CardContent className="p-4">
              <p className="text-[10px] uppercase font-bold text-slate-400 mb-2">Events Updated</p>
              <p className="text-3xl font-bold text-slate-900">{MOCK_AGENT_STATUS.stats.eventsUpdated}</p>
              <div className="flex items-center gap-1 mt-1">
                <Zap className="w-3 h-3 text-slate-400" />
                <span className="text-xs text-slate-400">All time</span>
              </div>
            </CardContent>
          </Card>

          <Card className="border-slate-200/60">
            <CardContent className="p-4">
              <p className="text-[10px] uppercase font-bold text-slate-400 mb-2">Indicators Linked</p>
              <p className="text-3xl font-bold text-slate-900">{MOCK_AGENT_STATUS.stats.indicatorsLinked}</p>
              <div className="flex items-center gap-1 mt-1">
                <Link2 className="w-3 h-3 text-slate-400" />
                <span className="text-xs text-slate-400">All time</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {agentState === 'RUNNING' && (
          <Card className="border-blue-200 bg-blue-50/50">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="w-10 h-10 border-2 border-blue-200 rounded-full" />
                  <div className="absolute inset-0 w-10 h-10 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-blue-900">Agent is scanning sources...</p>
                  <p className="text-xs text-blue-600">Checking NSO, UN, Central Bank, News, and Disaster DB feeds.</p>
                </div>
              </div>
              <div className="mt-3 w-full bg-blue-200 rounded-full h-1.5 overflow-hidden">
                <motion.div
                  className="h-full bg-blue-500 rounded-full"
                  animate={{ width: ['0%', '100%'] }}
                  transition={{ duration: 5, ease: 'linear' }}
                />
              </div>
            </CardContent>
          </Card>
        )}

        <Card className="border-slate-200/60">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-semibold text-slate-500 flex items-center gap-2">
              <Activity className="w-4 h-4" /> Agent Logs
            </CardTitle>
            <div className="relative w-64">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input
                placeholder="Search logs..."
                value={logSearch}
                onChange={e => setLogSearch(e.target.value)}
                className="pl-8 h-8 text-xs rounded-lg"
              />
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-1.5 max-h-[500px] overflow-y-auto">
              <AnimatePresence mode="popLayout">
                {displayedLogs.map((log, i) => (
                  <motion.div
                    key={`${log.timestamp}-${i}`}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 8 }}
                    transition={{ duration: 0.15, delay: i * 0.02 }}
                    className="flex items-start gap-3 px-3 py-2 rounded-lg hover:bg-slate-50 transition-colors"
                  >
                    <Badge className={`text-[9px] font-mono shrink-0 mt-0.5 ${LOG_LEVEL_COLORS[log.level]}`}>
                      {log.level.toUpperCase()}
                    </Badge>
                    <span className="text-xs text-slate-400 shrink-0 font-mono w-16">
                      {relativeTime(log.timestamp)}
                    </span>
                    <span className="text-sm text-slate-700 flex-1">{log.message}</span>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
            {filteredLogs.length > 10 && !showAllLogs && (
              <Button variant="ghost" size="sm" className="w-full mt-2" onClick={() => setShowAllLogs(true)}>
                <ChevronDown className="w-3 h-3 mr-1" /> Show all {filteredLogs.length} logs
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
