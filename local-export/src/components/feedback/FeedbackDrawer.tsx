import { useState, useEffect } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useFeedbackStore, FeedbackType, MappingIssue, IssueType, IssueSeverity } from "@/lib/feedbackStore";
import { useAuth } from "@/hooks/use-auth";
import { MOCK_INDICATORS } from "@/lib/mockData";
import { Star, Plus, Trash2, MessageSquareText, AlertTriangle, LayoutDashboard, Zap } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const USEFULNESS_TAGS = ['Accurate', 'Timely', 'Clear', 'Actionable', 'Comprehensive', 'Well-sourced'];
const ISSUE_TYPES: IssueType[] = ['Wrong mapping', 'Wrong source', 'Missing coverage', 'Wrong units', 'Frequency mismatch'];
const SEVERITIES: IssueSeverity[] = ['LOW', 'MED', 'HIGH'];

const TAB_CONFIG = [
  { key: 'OVERALL' as const, label: 'Overall Rating', icon: Star },
  { key: 'MAPPING' as const, label: 'Data Issues', icon: AlertTriangle },
  { key: 'UX' as const, label: 'Dashboard/UX', icon: LayoutDashboard },
  { key: 'EVENT' as const, label: 'Event Summary', icon: Zap },
];

interface FeedbackDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  productId: string;
  productName: string;
  runId?: string | null;
  indicatorIds?: string[];
  initialTab?: FeedbackType;
}

function StarRating({ value, onChange, size = 'md' }: { value: number; onChange: (v: number) => void; size?: 'sm' | 'md' }) {
  const sz = size === 'sm' ? 'w-5 h-5' : 'w-7 h-7';
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map(n => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          className="transition-transform hover:scale-110 active:scale-95"
        >
          <Star className={`${sz} transition-colors ${n <= value ? 'fill-amber-400 text-amber-400' : 'text-slate-300 hover:text-amber-300'}`} />
        </button>
      ))}
    </div>
  );
}

const emptyIssue = (): MappingIssue => ({
  indicator: '',
  issueType: 'Wrong mapping',
  expectedSource: null,
  expectedCode: null,
  severity: 'MED',
  notes: null,
});

export function FeedbackDrawer({ open, onOpenChange, productId, productName, runId, indicatorIds = [], initialTab = 'OVERALL' }: FeedbackDrawerProps) {
  const { toast } = useToast();
  const { user } = useAuth();
  const addFeedback = useFeedbackStore(s => s.addFeedback);

  const [activeTab, setActiveTab] = useState<FeedbackType>(initialTab);
  const [rating, setRating] = useState(0);
  const [tags, setTags] = useState<string[]>([]);
  const [comment, setComment] = useState('');
  const [issues, setIssues] = useState<MappingIssue[]>([emptyIssue()]);
  const [uxRatings, setUxRatings] = useState({ filters: 0, charts: 0, performance: 0, layout: 0 });
  const [uxComment, setUxComment] = useState('');
  const [eventHelpful, setEventHelpful] = useState<boolean | null>(null);
  const [eventConfidence, setEventConfidence] = useState(0);
  const [eventComment, setEventComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const filteredIndicators = indicatorIds.length > 0
    ? MOCK_INDICATORS.filter(i => indicatorIds.includes(i.id))
    : MOCK_INDICATORS;

  const toggleTag = (tag: string) => {
    setTags(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]);
  };

  const updateIssue = (idx: number, field: keyof MappingIssue, value: any) => {
    setIssues(prev => prev.map((iss, i) => i === idx ? { ...iss, [field]: value } : iss));
  };

  const removeIssue = (idx: number) => {
    setIssues(prev => prev.filter((_, i) => i !== idx));
  };

  const resetForm = () => {
    setRating(0);
    setTags([]);
    setComment('');
    setIssues([emptyIssue()]);
    setUxRatings({ filters: 0, charts: 0, performance: 0, layout: 0 });
    setUxComment('');
    setEventHelpful(null);
    setEventConfidence(0);
    setEventComment('');
  };

  useEffect(() => {
    if (open) {
      setActiveTab(initialTab);
      resetForm();
    }
  }, [open]);

  const handleSubmit = async () => {
    setSubmitting(true);
    await new Promise(r => setTimeout(r, 600));

    addFeedback({
      productId,
      productName,
      productRunId: runId || null,
      userId: user?.id || 'usr_unknown',
      userName: user?.name || 'Unknown',
      userEmail: user?.email || null,
      type: activeTab,
      rating: activeTab === 'OVERALL' ? rating : null,
      tags: activeTab === 'OVERALL' ? tags : [],
      comment: activeTab === 'OVERALL' ? comment : activeTab === 'UX' ? uxComment : activeTab === 'EVENT' ? eventComment : null,
      issues: activeTab === 'MAPPING' ? issues.filter(i => i.indicator) : [],
      uxRatings: activeTab === 'UX' ? uxRatings : null,
      eventHelpful: activeTab === 'EVENT' ? eventHelpful : null,
      eventConfidence: activeTab === 'EVENT' ? eventConfidence : null,
    });

    setSubmitting(false);
    toast({ title: "Feedback submitted", description: `Your ${TAB_CONFIG.find(t => t.key === activeTab)?.label} feedback has been recorded.` });
    resetForm();
    onOpenChange(false);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-[520px] flex flex-col p-0 gap-0">
        <SheetHeader className="px-6 pt-6 pb-4 border-b">
          <SheetTitle className="flex items-center gap-2">
            <MessageSquareText className="w-5 h-5 text-indigo-600" />
            Give Feedback
          </SheetTitle>
          <p className="text-sm text-slate-500 mt-1">
            {productName}
            {runId && <Badge variant="outline" className="ml-2 text-[10px]">Run: {runId}</Badge>}
          </p>
        </SheetHeader>

        <div className="flex border-b bg-slate-50/50 px-2">
          {TAB_CONFIG.map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-1.5 px-3 py-2.5 text-xs font-medium transition-colors relative ${
                  activeTab === tab.key ? 'text-indigo-700' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
                {activeTab === tab.key && (
                  <motion.div layoutId="feedbackTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600 rounded-full" />
                )}
              </button>
            );
          })}
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.15 }}
            >
              {activeTab === 'OVERALL' && (
                <div className="space-y-5">
                  <div>
                    <label className="text-sm font-medium text-slate-700 mb-2 block">Overall Rating</label>
                    <StarRating value={rating} onChange={setRating} />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-slate-700 mb-2 block">What makes this product useful?</label>
                    <div className="flex flex-wrap gap-2">
                      {USEFULNESS_TAGS.map(tag => (
                        <button
                          key={tag}
                          onClick={() => toggleTag(tag)}
                          className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                            tags.includes(tag)
                              ? 'bg-indigo-100 text-indigo-700 ring-1 ring-indigo-300'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          {tag}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-slate-700 mb-2 block">Comments (optional)</label>
                    <Textarea
                      value={comment}
                      onChange={e => setComment(e.target.value)}
                      placeholder="Share your thoughts..."
                      rows={4}
                      className="resize-none"
                    />
                  </div>
                </div>
              )}

              {activeTab === 'MAPPING' && (
                <div className="space-y-4">
                  <p className="text-sm text-slate-500">Report data mapping, source, or coverage issues.</p>
                  {issues.map((issue, idx) => (
                    <div key={idx} className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-500">Issue #{idx + 1}</span>
                        {issues.length > 1 && (
                          <button onClick={() => removeIssue(idx)} className="text-red-400 hover:text-red-600 transition-colors">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="col-span-2">
                          <label className="text-[11px] font-medium text-slate-500 mb-1 block">Indicator</label>
                          <Select value={issue.indicator} onValueChange={v => updateIssue(idx, 'indicator', v)}>
                            <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="Select indicator" /></SelectTrigger>
                            <SelectContent>
                              {filteredIndicators.map(ind => (
                                <SelectItem key={ind.id} value={ind.id} className="text-xs">{ind.name}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <label className="text-[11px] font-medium text-slate-500 mb-1 block">Issue Type</label>
                          <Select value={issue.issueType} onValueChange={v => updateIssue(idx, 'issueType', v)}>
                            <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                            <SelectContent>
                              {ISSUE_TYPES.map(t => (
                                <SelectItem key={t} value={t} className="text-xs">{t}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <label className="text-[11px] font-medium text-slate-500 mb-1 block">Severity</label>
                          <Select value={issue.severity} onValueChange={v => updateIssue(idx, 'severity', v as IssueSeverity)}>
                            <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                            <SelectContent>
                              {SEVERITIES.map(s => (
                                <SelectItem key={s} value={s} className="text-xs">{s}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <label className="text-[11px] font-medium text-slate-500 mb-1 block">Expected Source</label>
                          <input
                            type="text"
                            value={issue.expectedSource || ''}
                            onChange={e => updateIssue(idx, 'expectedSource', e.target.value || null)}
                            placeholder="e.g. Eurostat"
                            className="w-full h-8 px-2 text-xs border rounded-md"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-medium text-slate-500 mb-1 block">Expected Code</label>
                          <input
                            type="text"
                            value={issue.expectedCode || ''}
                            onChange={e => updateIssue(idx, 'expectedCode', e.target.value || null)}
                            placeholder="e.g. NAIDA_10_GDP"
                            className="w-full h-8 px-2 text-xs border rounded-md"
                          />
                        </div>
                        <div className="col-span-2">
                          <label className="text-[11px] font-medium text-slate-500 mb-1 block">Notes</label>
                          <Textarea
                            value={issue.notes || ''}
                            onChange={e => updateIssue(idx, 'notes', e.target.value || null)}
                            placeholder="Describe the issue..."
                            rows={2}
                            className="resize-none text-xs"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                  <button
                    onClick={() => setIssues(prev => [...prev, emptyIssue()])}
                    className="flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-800 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add another issue
                  </button>
                </div>
              )}

              {activeTab === 'UX' && (
                <div className="space-y-5">
                  <p className="text-sm text-slate-500">Rate the dashboard experience.</p>
                  {(['filters', 'charts', 'performance', 'layout'] as const).map(key => (
                    <div key={key} className="flex items-center justify-between">
                      <span className="text-sm font-medium text-slate-700 capitalize">{key}</span>
                      <StarRating value={uxRatings[key]} onChange={v => setUxRatings(prev => ({ ...prev, [key]: v }))} size="sm" />
                    </div>
                  ))}
                  <div>
                    <label className="text-sm font-medium text-slate-700 mb-2 block">Additional comments</label>
                    <Textarea
                      value={uxComment}
                      onChange={e => setUxComment(e.target.value)}
                      placeholder="Any suggestions for improvement?"
                      rows={3}
                      className="resize-none"
                    />
                  </div>
                </div>
              )}

              {activeTab === 'EVENT' && (
                <div className="space-y-5">
                  <p className="text-sm text-slate-500">How was the event-based impact analysis?</p>
                  <div>
                    <label className="text-sm font-medium text-slate-700 mb-2 block">Was the event summary helpful?</label>
                    <div className="flex gap-3">
                      {[true, false].map(val => (
                        <button
                          key={String(val)}
                          onClick={() => setEventHelpful(val)}
                          className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${
                            eventHelpful === val
                              ? val ? 'bg-emerald-100 text-emerald-700 ring-1 ring-emerald-300' : 'bg-red-100 text-red-700 ring-1 ring-red-300'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          {val ? 'Yes' : 'No'}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-slate-700 mb-2 block">Confidence in predictions</label>
                    <StarRating value={eventConfidence} onChange={setEventConfidence} />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-slate-700 mb-2 block">What was wrong or missing?</label>
                    <Textarea
                      value={eventComment}
                      onChange={e => setEventComment(e.target.value)}
                      placeholder="Describe inaccuracies or gaps..."
                      rows={4}
                      className="resize-none"
                    />
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <SheetFooter className="px-6 py-4 border-t bg-slate-50/50 flex-row gap-3">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="flex-1">
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={submitting}
            className="flex-1 bg-indigo-600 hover:bg-indigo-700"
          >
            {submitting ? 'Submitting...' : 'Submit Feedback'}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
