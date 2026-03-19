import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Activity, Zap, Layers, Sparkles } from "lucide-react";

interface VibeCardProps {
  title: string;
  value: string | number;
  type: 'momentum' | 'volatility' | 'regime' | 'surprise';
  description?: string;
  trend?: 'up' | 'down' | 'neutral';
}

export function VibeCard({ title, value, type, description, trend }: VibeCardProps) {
  const config = {
    momentum: { icon: Activity, color: "text-blue-500", bg: "bg-blue-50 dark:bg-blue-500/10" },
    volatility: { icon: Zap, color: "text-orange-500", bg: "bg-orange-50 dark:bg-orange-500/10" },
    regime: { icon: Layers, color: "text-indigo-500", bg: "bg-indigo-50 dark:bg-indigo-500/10" },
    surprise: { icon: Sparkles, color: "text-emerald-500", bg: "bg-emerald-50 dark:bg-emerald-500/10" },
  };

  const { icon: Icon, color, bg } = config[type];

  return (
    <motion.div whileHover={{ y: -2 }} transition={{ duration: 0.2 }}>
      <Card className="overflow-hidden border-slate-200/60 shadow-sm hover:shadow-md transition-all duration-300">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-sm font-medium text-slate-500">{title}</h4>
            <div className={cn("p-2 rounded-xl", bg, color)}>
              <Icon className="w-4 h-4" />
            </div>
          </div>
          
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-display text-slate-900">{value}</span>
            {trend && (
              <span className={cn(
                "text-xs font-semibold px-2 py-0.5 rounded-full",
                trend === 'up' ? "bg-emerald-100 text-emerald-700" : 
                trend === 'down' ? "bg-red-100 text-red-700" : 
                "bg-slate-100 text-slate-700"
              )}>
                {trend === 'up' ? '↑' : trend === 'down' ? '↓' : '→'}
              </span>
            )}
          </div>
          
          {description && (
            <p className="mt-2 text-xs text-slate-500">{description}</p>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
