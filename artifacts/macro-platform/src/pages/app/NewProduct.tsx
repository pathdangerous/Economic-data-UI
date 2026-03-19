import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { LayoutTemplate, Wrench, Sparkles, Zap, CheckCircle, ArrowRight, Radio } from "lucide-react";

export default function NewProduct() {
  return (
    <AppShell>
      <div className="max-w-4xl mx-auto space-y-8 pb-12">
        <div className="text-center">
          <h1 className="text-3xl font-bold font-display text-slate-900">Create a New Data Product</h1>
          <p className="text-slate-500 mt-2 max-w-lg mx-auto">
            Start from a curated template or build a fully custom product from scratch.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <Link href="/app/new/template">
            <motion.div whileHover={{ y: -4 }} whileTap={{ scale: 0.98 }} className="h-full">
              <Card className="h-full border-slate-200/60 hover:border-indigo-300 hover:shadow-xl hover:shadow-indigo-100/40 transition-all duration-300 cursor-pointer group overflow-hidden relative">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <CardContent className="p-8 flex flex-col h-full relative">
                  <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-100 w-fit mb-5 group-hover:bg-indigo-100 transition-colors">
                    <LayoutTemplate className="w-7 h-7 text-indigo-600" />
                  </div>
                  <h2 className="text-xl font-bold font-display text-slate-900 mb-2">Use a Template</h2>
                  <p className="text-sm text-slate-500 mb-5">
                    Choose from pre-built data product templates with curated indicator sets and recommended sources.
                  </p>
                  <ul className="space-y-2.5 mb-8 flex-1">
                    <li className="flex items-start gap-2.5 text-sm text-slate-600">
                      <Zap className="w-4 h-4 text-indigo-500 mt-0.5 shrink-0" />
                      <span>Faster setup with best-practice bundles</span>
                    </li>
                    <li className="flex items-start gap-2.5 text-sm text-slate-600">
                      <Sparkles className="w-4 h-4 text-indigo-500 mt-0.5 shrink-0" />
                      <span>Recommended indicator combinations</span>
                    </li>
                    <li className="flex items-start gap-2.5 text-sm text-slate-600">
                      <CheckCircle className="w-4 h-4 text-indigo-500 mt-0.5 shrink-0" />
                      <span>Pre-validated source mappings</span>
                    </li>
                  </ul>
                  <Button className="w-full rounded-xl bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-200 group-hover:shadow-lg group-hover:shadow-indigo-200 transition-all">
                    Browse Templates <ArrowRight className="ml-2 w-4 h-4" />
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          </Link>

          <Link href="/app/new/custom">
            <motion.div whileHover={{ y: -4 }} whileTap={{ scale: 0.98 }} className="h-full">
              <Card className="h-full border-slate-200/60 hover:border-violet-300 hover:shadow-xl hover:shadow-violet-100/40 transition-all duration-300 cursor-pointer group overflow-hidden relative">
                <div className="absolute inset-0 bg-gradient-to-br from-violet-50/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <CardContent className="p-8 flex flex-col h-full relative">
                  <div className="p-4 rounded-2xl bg-violet-50 border border-violet-100 w-fit mb-5 group-hover:bg-violet-100 transition-colors">
                    <Wrench className="w-7 h-7 text-violet-600" />
                  </div>
                  <h2 className="text-xl font-bold font-display text-slate-900 mb-2">Custom Data Product</h2>
                  <p className="text-sm text-slate-500 mb-5">
                    Build from scratch — choose any indicators, regions, sources, and date ranges.
                  </p>
                  <ul className="space-y-2.5 mb-8 flex-1">
                    <li className="flex items-start gap-2.5 text-sm text-slate-600">
                      <CheckCircle className="w-4 h-4 text-violet-500 mt-0.5 shrink-0" />
                      <span>Choose any indicators and regions</span>
                    </li>
                    <li className="flex items-start gap-2.5 text-sm text-slate-600">
                      <CheckCircle className="w-4 h-4 text-violet-500 mt-0.5 shrink-0" />
                      <span>Set custom source priorities</span>
                    </li>
                    <li className="flex items-start gap-2.5 text-sm text-slate-600">
                      <CheckCircle className="w-4 h-4 text-violet-500 mt-0.5 shrink-0" />
                      <span>Full control over date ranges and refresh</span>
                    </li>
                  </ul>
                  <Button variant="outline" className="w-full rounded-xl border-violet-300 text-violet-700 hover:bg-violet-50 shadow-sm group-hover:shadow-md transition-all">
                    Build Custom <ArrowRight className="ml-2 w-4 h-4" />
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          </Link>
        </div>

        <div className="text-center pt-2">
          <Link href="/app/subscriptions">
            <Button variant="link" className="text-slate-500 hover:text-indigo-600">
              <Radio className="mr-2 w-4 h-4" /> View all existing tracked dashboards
            </Button>
          </Link>
        </div>
      </div>
    </AppShell>
  );
}
