import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useFeedbackStore } from "@/lib/feedbackStore";
import { useAuth } from "@/hooks/use-auth";
import { MOCK_INDICATORS } from "@/lib/mockData";
import { ThumbsUp, ThumbsDown, CheckCircle2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface SummaryFeedbackProps {
  productId: string;
  productName: string;
  runId?: string | null;
  indicatorIds?: string[];
}

export function SummaryFeedback({ productId, productName, runId, indicatorIds = [] }: SummaryFeedbackProps) {
  const { toast } = useToast();
  const { user } = useAuth();
  const addFeedback = useFeedbackStore(s => s.addFeedback);

  const [helpful, setHelpful] = useState<boolean | null>(null);
  const [comment, setComment] = useState('');
  const [selectedIndicators, setSelectedIndicators] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const availableIndicators = indicatorIds.length > 0
    ? MOCK_INDICATORS.filter(i => indicatorIds.includes(i.id))
    : MOCK_INDICATORS.slice(0, 6);

  const toggleIndicator = (id: string) => {
    setSelectedIndicators(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const handleSubmit = async () => {
    if (helpful === null) return;
    setSubmitting(true);
    await new Promise(r => setTimeout(r, 400));

    addFeedback({
      productId,
      productName,
      productRunId: runId || null,
      userId: user?.id || 'usr_unknown',
      userName: user?.name || 'Unknown',
      userEmail: user?.email || null,
      type: 'SUMMARY',
      rating: null,
      tags: selectedIndicators.map(id => MOCK_INDICATORS.find(i => i.id === id)?.name || id),
      comment: comment || null,
      issues: [],
      uxRatings: null,
      eventHelpful: helpful,
      eventConfidence: null,
    });

    setSubmitting(false);
    setSubmitted(true);
    toast({ title: "Feedback submitted", description: "Thanks for helping us improve." });
  };

  return (
    <div className="border border-slate-200 rounded-xl p-5 bg-white/50">
      <AnimatePresence mode="wait">
        {submitted ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center gap-3 py-2"
          >
            <CheckCircle2 className="w-5 h-5 text-emerald-500" />
            <p className="text-sm text-slate-600">Thank you for your feedback!</p>
          </motion.div>
        ) : (
          <motion.div initial={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4">
            <h4 className="text-sm font-semibold text-slate-700">Was this summary helpful?</h4>
            <div className="flex gap-3">
              <button
                onClick={() => setHelpful(true)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  helpful === true ? 'bg-emerald-100 text-emerald-700 ring-1 ring-emerald-300' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <ThumbsUp className="w-4 h-4" /> Yes
              </button>
              <button
                onClick={() => setHelpful(false)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  helpful === false ? 'bg-red-100 text-red-700 ring-1 ring-red-300' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <ThumbsDown className="w-4 h-4" /> No
              </button>
            </div>

            {helpful !== null && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="space-y-3"
              >
                <div>
                  <label className="text-xs font-medium text-slate-500 mb-1.5 block">What can we improve?</label>
                  <Textarea
                    value={comment}
                    onChange={e => setComment(e.target.value)}
                    placeholder="Tell us what was missing or incorrect..."
                    rows={3}
                    className="resize-none text-sm"
                  />
                </div>

                {availableIndicators.length > 0 && (
                  <div>
                    <label className="text-xs font-medium text-slate-500 mb-1.5 block">Affected indicators (optional)</label>
                    <div className="flex flex-wrap gap-1.5">
                      {availableIndicators.map(ind => (
                        <button
                          key={ind.id}
                          onClick={() => toggleIndicator(ind.id)}
                          className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-all ${
                            selectedIndicators.includes(ind.id)
                              ? 'bg-indigo-100 text-indigo-700 ring-1 ring-indigo-300'
                              : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                          }`}
                        >
                          {ind.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <Button
                  onClick={handleSubmit}
                  disabled={submitting}
                  size="sm"
                  className="bg-indigo-600 hover:bg-indigo-700"
                >
                  {submitting ? 'Submitting...' : 'Submit'}
                </Button>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
