import { useState, useEffect } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { useFeedbackStore, FeedbackItem, FeedbackStatus, FeedbackType } from "@/lib/feedbackStore";
import { MOCK_INDICATORS } from "@/lib/mockData";
import {
  Inbox, Star, AlertTriangle, LayoutDashboard, Zap, FileText,
  CheckCircle2, Clock, Eye, StickyNote, ChevronRight, MessageSquareText
} from "lucide-react";

const TYPE_CONFIG: Record<FeedbackType, { label: string; icon: any; color: string }> = {
  OVERALL: { label: 'Overall', icon: Star, color: 'bg-amber-100 text-amber-700' },
  MAPPING: { label: 'Data Issue', icon: AlertTriangle, color: 'bg-red-100 text-red-700' },
  UX: { label: 'UX', icon: LayoutDashboard, color: 'bg-blue-100 text-blue-700' },
  SUMMARY: { label: 'Summary', icon: FileText, color: 'bg-purple-100 text-purple-700' },
  EVENT: { label: 'Event', icon: Zap, color: 'bg-amber-100 text-amber-700' },
};

const STATUS_CONFIG: Record<FeedbackStatus, { label: string; icon: any; color: string }> = {
  RECEIVED: { label: 'Received', icon: Inbox, color: 'bg-slate-100 text-slate-700' },
  IN_REVIEW: { label: 'In Review', icon: Eye, color: 'bg-blue-100 text-blue-700' },
  RESOLVED: { label: 'Resolved', icon: CheckCircle2, color: 'bg-emerald-100 text-emerald-700' },
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export default function AdminFeedbackInbox() {
  const items = useFeedbackStore(s => s.items);
  const updateStatus = useFeedbackStore(s => s.updateStatus);
  const addAdminNote = useFeedbackStore(s => s.addAdminNote);
  const { toast } = useToast();

  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterProduct, setFilterProduct] = useState<string>('all');
  const [selectedItem, setSelectedItem] = useState<FeedbackItem | null>(null);
  const [adminNoteText, setAdminNoteText] = useState('');

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(t);
  }, []);

  const productNames = [...new Set(items.map(i => i.productName))];

  const filtered = items.filter(fb => {
    if (filterType !== 'all' && fb.type !== filterType) return false;
    if (filterStatus !== 'all' && fb.status !== filterStatus) return false;
    if (filterProduct !== 'all' && fb.productName !== filterProduct) return false;
    return true;
  });

  const handleStatusChange = (id: string, status: FeedbackStatus) => {
    updateStatus(id, status);
    if (selectedItem?.id === id) {
      setSelectedItem(prev => prev ? { ...prev, status } : null);
    }
    toast({ title: "Status updated", description: `Feedback marked as ${STATUS_CONFIG[status].label}.` });
  };

  const handleAddNote = () => {
    if (!selectedItem || !adminNoteText.trim()) return;
    addAdminNote(selectedItem.id, adminNoteText.trim());
    setSelectedItem(prev => prev ? { ...prev, adminNote: adminNoteText.trim() } : null);
    setAdminNoteText('');
    toast({ title: "Note saved", description: "Admin note has been added." });
  };

  const openDetail = (item: FeedbackItem) => {
    setSelectedItem(item);
    setAdminNoteText(item.adminNote || '');
  };

  const stats = {
    total: items.length,
    received: items.filter(i => i.status === 'RECEIVED').length,
    inReview: items.filter(i => i.status === 'IN_REVIEW').length,
    resolved: items.filter(i => i.status === 'RESOLVED').length,
  };

  return (
    <AppShell>
      <div className="space-y-6 pb-12">
        <div>
          <h1 className="text-3xl font-bold font-display tracking-tight text-slate-900 flex items-center gap-3">
            <Inbox className="w-8 h-8 text-indigo-600" />
            Feedback Inbox
          </h1>
          <p className="text-slate-500 mt-1">Review and manage user feedback across all data products.</p>
        </div>

        <div className="grid grid-cols-4 gap-4">
          {[
            { label: 'Total', value: stats.total, color: 'text-slate-700' },
            { label: 'Received', value: stats.received, color: 'text-amber-600' },
            { label: 'In Review', value: stats.inReview, color: 'text-blue-600' },
            { label: 'Resolved', value: stats.resolved, color: 'text-emerald-600' },
          ].map(s => (
            <Card key={s.label} className="border-slate-200/60">
              <CardContent className="p-4">
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">{s.label}</p>
                <p className={`text-2xl font-bold mt-1 ${s.color}`}>{s.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="flex gap-3 items-center">
          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger className="w-40 h-9 text-xs"><SelectValue placeholder="Feedback Type" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all" className="text-xs">All Types</SelectItem>
              {Object.entries(TYPE_CONFIG).map(([key, cfg]) => (
                <SelectItem key={key} value={key} className="text-xs">{cfg.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-40 h-9 text-xs"><SelectValue placeholder="Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all" className="text-xs">All Statuses</SelectItem>
              {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
                <SelectItem key={key} value={key} className="text-xs">{cfg.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={filterProduct} onValueChange={setFilterProduct}>
            <SelectTrigger className="w-48 h-9 text-xs"><SelectValue placeholder="Product" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all" className="text-xs">All Products</SelectItem>
              {productNames.map(name => (
                <SelectItem key={name} value={name} className="text-xs">{name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <span className="text-xs text-slate-400 ml-auto">{filtered.length} results</span>
        </div>

        <Card className="border-slate-200/60">
          <CardContent className="p-0">
            {loading ? (
              <div className="p-4 space-y-3">
                {[1, 2, 3, 4, 5].map(i => (
                  <div key={i} className="flex items-center gap-4 p-3">
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-4 w-16" />
                    <Skeleton className="h-4 w-40 ml-auto" />
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-4 w-16" />
                  </div>
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="py-16 text-center">
                <MessageSquareText className="w-10 h-10 mx-auto text-slate-300 mb-3" />
                <p className="text-slate-500 font-medium">No feedback found</p>
                <p className="text-xs text-slate-400 mt-1">Adjust filters or wait for users to submit feedback.</p>
              </div>
            ) : (
              <div className="divide-y">
                <div className="grid grid-cols-[100px_1fr_90px_140px_100px_90px_32px] gap-2 px-4 py-2.5 bg-slate-50 border-b">
                  <span className="text-[11px] font-semibold text-slate-500">Date</span>
                  <span className="text-[11px] font-semibold text-slate-500">Product</span>
                  <span className="text-[11px] font-semibold text-slate-500">Type</span>
                  <span className="text-[11px] font-semibold text-slate-500">User</span>
                  <span className="text-[11px] font-semibold text-slate-500">Status</span>
                  <span className="text-[11px] font-semibold text-slate-500">Rating</span>
                  <span />
                </div>
                {filtered.map(fb => {
                  const typeConfig = TYPE_CONFIG[fb.type];
                  const statusConfig = STATUS_CONFIG[fb.status];
                  const TypeIcon = typeConfig.icon;
                  return (
                    <button
                      key={fb.id}
                      onClick={() => openDetail(fb)}
                      className="w-full grid grid-cols-[100px_1fr_90px_140px_100px_90px_32px] gap-2 px-4 py-3 hover:bg-slate-50/80 transition-colors text-left items-center"
                    >
                      <span className="text-xs text-slate-500">{formatDate(fb.timestamp)}</span>
                      <div>
                        <p className="text-sm font-medium text-slate-900 truncate">{fb.productName}</p>
                        <p className="text-[10px] text-slate-400">{fb.productId}</p>
                      </div>
                      <Badge variant="secondary" className={`text-[10px] ${typeConfig.color} w-fit`}>
                        <TypeIcon className="w-2.5 h-2.5 mr-0.5" /> {typeConfig.label}
                      </Badge>
                      <span className="text-xs text-slate-600 truncate">{fb.userName}</span>
                      <Badge variant="secondary" className={`text-[10px] ${statusConfig.color} w-fit`}>
                        {statusConfig.label}
                      </Badge>
                      <span className="text-xs text-slate-600">
                        {fb.rating ? `${fb.rating}/5` : fb.type === 'MAPPING' ? `${fb.issues.length} issues` : '—'}
                      </span>
                      <ChevronRight className="w-4 h-4 text-slate-300" />
                    </button>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Sheet open={!!selectedItem} onOpenChange={open => { if (!open) setSelectedItem(null); }}>
        <SheetContent className="w-full sm:max-w-[520px] flex flex-col p-0 gap-0">
          {selectedItem && (
            <>
              <SheetHeader className="px-6 pt-6 pb-4 border-b">
                <SheetTitle className="text-lg">Feedback Detail</SheetTitle>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="secondary" className={TYPE_CONFIG[selectedItem.type].color}>
                    {TYPE_CONFIG[selectedItem.type].label}
                  </Badge>
                  <Badge variant="secondary" className={STATUS_CONFIG[selectedItem.status].color}>
                    {STATUS_CONFIG[selectedItem.status].label}
                  </Badge>
                </div>
              </SheetHeader>

              <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-[11px] font-medium text-slate-500 uppercase">Product</p>
                    <p className="text-sm font-medium text-slate-900">{selectedItem.productName}</p>
                    <p className="text-[10px] text-slate-400">{selectedItem.productId}</p>
                  </div>
                  <div>
                    <p className="text-[11px] font-medium text-slate-500 uppercase">User</p>
                    <p className="text-sm font-medium text-slate-900">{selectedItem.userName}</p>
                    <p className="text-[10px] text-slate-400">{selectedItem.userEmail}</p>
                  </div>
                  <div>
                    <p className="text-[11px] font-medium text-slate-500 uppercase">Submitted</p>
                    <p className="text-sm text-slate-700">{formatDateTime(selectedItem.timestamp)}</p>
                  </div>
                  {selectedItem.productRunId && (
                    <div>
                      <p className="text-[11px] font-medium text-slate-500 uppercase">Run ID</p>
                      <p className="text-sm text-slate-700 font-mono">{selectedItem.productRunId}</p>
                    </div>
                  )}
                </div>

                {selectedItem.rating && (
                  <div>
                    <p className="text-[11px] font-medium text-slate-500 uppercase mb-1">Rating</p>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map(n => (
                        <Star key={n} className={`w-5 h-5 ${n <= selectedItem.rating! ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`} />
                      ))}
                    </div>
                  </div>
                )}

                {selectedItem.tags.length > 0 && (
                  <div>
                    <p className="text-[11px] font-medium text-slate-500 uppercase mb-1">Tags</p>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedItem.tags.map(tag => (
                        <Badge key={tag} variant="secondary" className="text-xs">{tag}</Badge>
                      ))}
                    </div>
                  </div>
                )}

                {selectedItem.comment && (
                  <div>
                    <p className="text-[11px] font-medium text-slate-500 uppercase mb-1">Comment</p>
                    <p className="text-sm text-slate-700 bg-slate-50 p-3 rounded-lg">{selectedItem.comment}</p>
                  </div>
                )}

                {selectedItem.issues.length > 0 && (
                  <div>
                    <p className="text-[11px] font-medium text-slate-500 uppercase mb-2">Data Issues ({selectedItem.issues.length})</p>
                    <div className="space-y-2">
                      {selectedItem.issues.map((issue, idx) => {
                        const indName = MOCK_INDICATORS.find(i => i.id === issue.indicator)?.name || issue.indicator;
                        return (
                          <div key={idx} className="p-3 bg-red-50/50 rounded-lg border border-red-100 text-sm space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="font-medium text-slate-900">{indName}</span>
                              <Badge variant="secondary" className={`text-[10px] ${
                                issue.severity === 'HIGH' ? 'bg-red-100 text-red-700' :
                                issue.severity === 'MED' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-600'
                              }`}>{issue.severity}</Badge>
                            </div>
                            <p className="text-slate-600 text-xs">{issue.issueType}</p>
                            {issue.expectedSource && <p className="text-slate-500 text-xs">Expected source: {issue.expectedSource}</p>}
                            {issue.expectedCode && <p className="text-slate-500 text-xs font-mono">Expected code: {issue.expectedCode}</p>}
                            {issue.notes && <p className="text-slate-600 text-xs mt-1">{issue.notes}</p>}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {selectedItem.uxRatings && (
                  <div>
                    <p className="text-[11px] font-medium text-slate-500 uppercase mb-2">UX Ratings</p>
                    <div className="grid grid-cols-2 gap-2">
                      {Object.entries(selectedItem.uxRatings).map(([key, val]) => (
                        <div key={key} className="flex items-center justify-between p-2 bg-slate-50 rounded-lg">
                          <span className="text-xs font-medium text-slate-600 capitalize">{key}</span>
                          <span className="text-xs font-bold text-slate-900">{val}/5</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {selectedItem.eventHelpful !== null && (
                  <div>
                    <p className="text-[11px] font-medium text-slate-500 uppercase mb-1">Event Feedback</p>
                    <p className="text-sm text-slate-700">
                      Helpful: <span className={selectedItem.eventHelpful ? 'text-emerald-600 font-medium' : 'text-red-600 font-medium'}>
                        {selectedItem.eventHelpful ? 'Yes' : 'No'}
                      </span>
                      {selectedItem.eventConfidence !== null && selectedItem.eventConfidence > 0 && (
                        <> · Confidence: <span className="font-medium">{selectedItem.eventConfidence}/5</span></>
                      )}
                    </p>
                  </div>
                )}

                <div className="border-t pt-4">
                  <p className="text-[11px] font-medium text-slate-500 uppercase mb-2">Update Status</p>
                  <div className="flex gap-2">
                    {(Object.keys(STATUS_CONFIG) as FeedbackStatus[]).map(status => (
                      <button
                        key={status}
                        onClick={() => handleStatusChange(selectedItem.id, status)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                          selectedItem.status === status
                            ? STATUS_CONFIG[status].color + ' ring-1 ring-current'
                            : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                        }`}
                      >
                        {STATUS_CONFIG[status].label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-[11px] font-medium text-slate-500 uppercase mb-2 flex items-center gap-1">
                    <StickyNote className="w-3 h-3" /> Admin Note
                  </p>
                  <Textarea
                    value={adminNoteText}
                    onChange={e => setAdminNoteText(e.target.value)}
                    placeholder="Add internal notes..."
                    rows={3}
                    className="resize-none text-sm"
                  />
                  <Button
                    onClick={handleAddNote}
                    size="sm"
                    variant="outline"
                    className="mt-2"
                    disabled={!adminNoteText.trim()}
                  >
                    Save Note
                  </Button>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </AppShell>
  );
}
