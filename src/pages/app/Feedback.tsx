import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { Star, Send } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Feedback() {
  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast({ title: "Feedback Sent", description: "Thank you for helping us improve MacroPlatform." });
    setRating(0);
  };

  return (
    <AppShell>
      <div className="max-w-2xl mx-auto space-y-8 py-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold font-display text-slate-900">We value your feedback</h1>
          <p className="text-slate-500 mt-2">Help us build the perfect macro intelligence tool.</p>
        </div>

        <Card className="border-slate-200/60 shadow-xl shadow-slate-200/40 rounded-3xl">
          <CardHeader className="text-center pb-2 pt-8">
            <CardTitle className="font-display text-xl">How was your experience today?</CardTitle>
          </CardHeader>
          <CardContent className="p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="flex justify-center gap-2 mb-8">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHovered(star)}
                    onMouseLeave={() => setHovered(0)}
                    className="focus:outline-none transition-transform hover:scale-110"
                  >
                    <Star 
                      className={`w-10 h-10 transition-colors ${(hovered || rating) >= star ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`} 
                    />
                  </button>
                ))}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">What could we improve?</label>
                <Textarea 
                  placeholder="Tell us about missing data sources, UX issues, or feature requests..." 
                  className="min-h-[120px] rounded-xl bg-slate-50 border-slate-200 resize-none p-4"
                />
              </div>

              <Button type="submit" disabled={!rating} className="w-full h-12 rounded-xl bg-primary shadow-lg shadow-primary/20 text-base font-bold">
                <Send className="w-4 h-4 mr-2" /> Submit Feedback
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
