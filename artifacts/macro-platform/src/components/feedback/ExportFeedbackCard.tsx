import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FeedbackDrawer } from "./FeedbackDrawer";
import { AlertTriangle, MessageSquareText } from "lucide-react";

interface ExportFeedbackCardProps {
  productId: string;
  productName: string;
  runId?: string | null;
  indicatorIds?: string[];
}

export function ExportFeedbackCard({ productId, productName, runId, indicatorIds }: ExportFeedbackCardProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <>
      <Card className="border-indigo-200/60 bg-indigo-50/30">
        <CardContent className="flex items-center justify-between p-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-indigo-100 flex items-center justify-center">
              <MessageSquareText className="w-4 h-4 text-indigo-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-900">Help us improve this data product</p>
              <p className="text-xs text-slate-500">Spotted a data issue? Let us know.</p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setDrawerOpen(true)}
            className="border-indigo-200 text-indigo-700 hover:bg-indigo-100"
          >
            <AlertTriangle className="w-3.5 h-3.5 mr-1.5" />
            Report a data issue
          </Button>
        </CardContent>
      </Card>

      <FeedbackDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        productId={productId}
        productName={productName}
        runId={runId}
        indicatorIds={indicatorIds}
        initialTab="MAPPING"
      />
    </>
  );
}
