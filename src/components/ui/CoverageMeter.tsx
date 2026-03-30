import { motion } from "framer-motion";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

export function CoverageMeter({ value, label }: { value: number, label: string }) {
  // value 0 to 100
  const normalized = Math.min(Math.max(value, 0), 100);
  
  let color = "bg-emerald-500";
  if (normalized < 70) color = "bg-orange-500";
  if (normalized < 40) color = "bg-red-500";

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div className="w-full flex items-center gap-3">
          <span className="text-xs font-medium text-slate-600 w-24 truncate">{label}</span>
          <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${normalized}%` }}
              transition={{ duration: 1, ease: "easeOut" }}
              className={`h-full ${color}`}
            />
          </div>
          <span className="text-xs font-bold text-slate-700 w-8 text-right">{normalized}%</span>
        </div>
      </TooltipTrigger>
      <TooltipContent>
        <p>Data coverage density for {label}</p>
      </TooltipContent>
    </Tooltip>
  );
}
