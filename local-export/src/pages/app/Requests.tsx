import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";

export default function Requests() {
  return (
    <AppShell>
      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold font-display text-slate-900">Dataset Requests</h1>
          <p className="text-slate-500 mt-1">Request new data sources or indicators to be added to the platform.</p>
        </div>

        <div className="grid md:grid-cols-5 gap-8">
          <div className="md:col-span-3">
            <Card className="border-slate-200/60 shadow-sm rounded-3xl">
              <CardHeader>
                <CardTitle className="font-display">Submit New Request</CardTitle>
                <CardDescription>Our data engineering team reviews requests weekly.</CardDescription>
              </CardHeader>
              <CardContent>
                <form className="space-y-4">
                  <div className="space-y-2">
                    <Label>Dataset Name or Source</Label>
                    <Input placeholder="e.g. Bank of Japan Tankan Survey" className="rounded-xl h-11 bg-slate-50" />
                  </div>
                  <div className="space-y-2">
                    <Label>URL/Link to Data (if known)</Label>
                    <Input placeholder="https://" className="rounded-xl h-11 bg-slate-50" />
                  </div>
                  <div className="space-y-2">
                    <Label>Business Case</Label>
                    <Textarea placeholder="Why is this dataset important for your analysis?" className="rounded-xl bg-slate-50 min-h-[100px]" />
                  </div>
                  <Button className="w-full rounded-xl h-11 shadow-md">Submit Request</Button>
                </form>
              </CardContent>
            </Card>
          </div>

          <div className="md:col-span-2 space-y-4">
            <h3 className="font-display font-bold text-lg text-slate-900">Your Pending Requests</h3>
            
            <Card className="border-slate-200/60 shadow-sm rounded-2xl">
              <CardContent className="p-4">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-semibold text-slate-900 text-sm">China Real Estate High Frequency</h4>
                  <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200 text-[10px]">IN REVIEW</Badge>
                </div>
                <p className="text-xs text-slate-500">Submitted: Feb 15, 2025</p>
              </CardContent>
            </Card>

            <Card className="border-slate-200/60 shadow-sm rounded-2xl opacity-75">
              <CardContent className="p-4">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-semibold text-slate-900 text-sm">ECB Survey of Professional Forecasters</h4>
                  <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px]">FULFILLED</Badge>
                </div>
                <p className="text-xs text-slate-500">Completed: Jan 30, 2025</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
