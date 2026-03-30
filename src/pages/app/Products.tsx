import { useState } from "react";
import { Link } from "wouter";
import { useProducts } from "@/hooks/use-api";
import { AppShell } from "@/components/layout/AppShell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PlusCircle, Database, ArrowRight, Loader2, MessageSquareText } from "lucide-react";
import { FeedbackDrawer } from "@/components/feedback/FeedbackDrawer";

export default function Products() {
  const { data: products, isLoading } = useProducts();
  const [feedbackTarget, setFeedbackTarget] = useState<{ id: string; name: string } | null>(null);

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">My Data Products</h1>
            <p className="text-muted-foreground mt-1">
              Manage and monitor your custom macroeconomic datasets.
            </p>
          </div>
          <Link href="/app/create">
            <Button className="bg-indigo-600 hover:bg-indigo-700">
              <PlusCircle className="mr-2 h-4 w-4" />
              New Data Product
            </Button>
          </Link>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <div className="grid gap-4">
            {products?.map((product: any) => (
              <Card key={product.id} className="hover:shadow-md transition-shadow">
                <CardContent className="flex items-center justify-between p-6">
                  <Link href={`/app/products/${product.id}`} className="flex items-center gap-4 flex-1 cursor-pointer">
                    <div className="h-10 w-10 rounded-lg bg-indigo-50 flex items-center justify-center">
                      <Database className="h-5 w-5 text-indigo-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold">{product.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        {product.indicators?.length || 0} indicators · {product.regions?.length || 0} regions
                      </p>
                    </div>
                  </Link>
                  <div className="flex items-center gap-3">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => { e.stopPropagation(); setFeedbackTarget({ id: product.id, name: product.name }); }}
                      className="text-slate-500 hover:text-indigo-600"
                    >
                      <MessageSquareText className="h-4 w-4" />
                    </Button>
                    <Badge variant={product.status === 'active' ? 'default' : 'secondary'}
                      className={product.status === 'active' ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-100' : ''}>
                      {product.status}
                    </Badge>
                    <Link href={`/app/products/${product.id}`}>
                      <ArrowRight className="h-4 w-4 text-muted-foreground" />
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {feedbackTarget && (
        <FeedbackDrawer
          open={!!feedbackTarget}
          onOpenChange={(open) => { if (!open) setFeedbackTarget(null); }}
          productId={feedbackTarget.id}
          productName={feedbackTarget.name}
        />
      )}
    </AppShell>
  );
}
