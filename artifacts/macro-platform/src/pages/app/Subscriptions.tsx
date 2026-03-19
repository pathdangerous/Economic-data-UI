import { AppShell } from "@/components/layout/AppShell";
import { useSubscriptions } from "@/hooks/use-api";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check, Lock, Star } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { Badge } from "@/components/ui/badge";

export default function Subscriptions() {
  const { data: subs, isLoading } = useSubscriptions();
  const { user } = useAuth();

  return (
    <AppShell>
      <div className="space-y-8 max-w-5xl mx-auto">
        <div className="text-center py-8">
          <h1 className="text-3xl font-bold font-display text-slate-900 mb-4">Data Marketplace</h1>
          <p className="text-slate-500 max-w-2xl mx-auto">
            Expand your macro intelligence capabilities with premium data packs. 
            Curated, cleaned, and harmonized for immediate quantitative analysis.
          </p>
        </div>

        {isLoading ? (
          <div className="grid md:grid-cols-2 gap-6">
            {[1,2,3,4].map(i => <div key={i} className="h-80 bg-slate-100 rounded-3xl animate-pulse" />)}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-6 lg:gap-8">
            {subs?.map((sub, i) => (
              <Card key={sub.id} className={`relative overflow-hidden rounded-3xl transition-all duration-300 ${sub.active ? 'border-primary shadow-lg shadow-primary/10' : 'border-slate-200/60 hover:border-slate-300'}`}>
                {sub.active && (
                  <div className="absolute top-0 right-0 bg-primary text-white text-xs font-bold px-3 py-1 rounded-bl-xl">
                    ACTIVE PLAN
                  </div>
                )}
                {i === 3 && (
                  <div className="absolute top-0 right-0 bg-gradient-to-r from-amber-400 to-orange-500 text-white text-xs font-bold px-3 py-1 rounded-bl-xl flex items-center gap-1">
                    <Star className="w-3 h-3" /> POPULAR
                  </div>
                )}
                
                <CardHeader className="pt-8 px-8">
                  <CardTitle className="text-2xl font-display">{sub.title}</CardTitle>
                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="text-4xl font-extrabold tracking-tight text-slate-900">{sub.price.split('/')[0]}</span>
                    <span className="text-slate-500 font-medium">/{sub.price.split('/')[1] || 'mo'}</span>
                  </div>
                </CardHeader>
                
                <CardContent className="px-8 pb-4">
                  <ul className="space-y-3 mt-4">
                    {sub.features.map((f, j) => (
                      <li key={j} className="flex items-start gap-3 text-slate-600">
                        <Check className="w-5 h-5 text-emerald-500 shrink-0" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
                
                <CardFooter className="p-8 pt-4">
                  {sub.active ? (
                    <Button variant="outline" className="w-full h-12 rounded-xl text-primary border-primary/20 bg-primary/5 hover:bg-primary/10">
                      Manage Subscription
                    </Button>
                  ) : (
                    <Button className="w-full h-12 rounded-xl bg-slate-900 hover:bg-slate-800 text-white shadow-md">
                      {user?.kycStatus !== 'approved' ? (
                        <><Lock className="mr-2 w-4 h-4" /> KYC Required to Upgrade</>
                      ) : (
                        "Subscribe Now"
                      )}
                    </Button>
                  )}
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
