import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function History() {
  const exports = [
    { id: '1', date: '2025-02-20', product: 'G7 Inflation Core', format: 'CSV', status: 'Completed' },
    { id: '2', date: '2025-02-18', product: 'US Fiscal Dominance', format: 'JSON', status: 'Completed' },
    { id: '3', date: '2025-02-15', product: 'Emerging Markets Labor', format: 'API Sync', status: 'Completed' },
    { id: '4', date: '2025-02-10', product: 'Custom Product 4', format: 'Excel', status: 'Failed' },
  ];

  return (
    <AppShell>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold font-display text-slate-900">Activity & Export History</h1>
          <p className="text-slate-500 mt-1">Audit log of your data access and exports.</p>
        </div>

        <Card className="border-slate-200/60 shadow-sm rounded-3xl overflow-hidden">
          <CardHeader className="bg-slate-50/50 border-b border-slate-100">
            <CardTitle className="font-display text-lg">Recent Exports</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50/30 hover:bg-slate-50/30">
                  <TableHead className="font-semibold text-slate-900 py-4 px-6">Date</TableHead>
                  <TableHead className="font-semibold text-slate-900 py-4">Data Product</TableHead>
                  <TableHead className="font-semibold text-slate-900 py-4">Format</TableHead>
                  <TableHead className="font-semibold text-slate-900 py-4">Status</TableHead>
                  <TableHead className="font-semibold text-slate-900 py-4 text-right px-6">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {exports.map((row) => (
                  <TableRow key={row.id} className="hover:bg-slate-50/80 transition-colors">
                    <TableCell className="text-slate-600 px-6 py-4">{row.date}</TableCell>
                    <TableCell className="font-medium text-slate-900">{row.product}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="bg-white text-slate-600">{row.format}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className={row.status === 'Completed' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}>
                        {row.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right px-6">
                      <Button variant="ghost" size="sm" className="text-primary" disabled={row.status === 'Failed'}>
                        <Download className="w-4 h-4 mr-2" /> Re-download
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
