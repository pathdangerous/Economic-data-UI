import { Link } from "wouter";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowRight, BarChart3, Database, ShieldCheck, Zap } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <header className="h-20 px-6 lg:px-12 flex items-center justify-between border-b border-slate-200/50 bg-white/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white font-bold font-display">
            M
          </div>
          <span className="font-display font-bold text-xl tracking-tight text-slate-900">
            MacroPlatform
          </span>
        </div>
        <nav className="hidden md:flex gap-8 text-sm font-medium text-slate-600">
          <a href="#features" className="hover:text-primary transition-colors">Features</a>
          <a href="#data" className="hover:text-primary transition-colors">Data Catalogs</a>
          <a href="#pricing" className="hover:text-primary transition-colors">Pricing</a>
        </nav>
        <div className="flex gap-4">
          <Link href="/auth/login">
            <Button variant="ghost" className="font-semibold text-slate-600 hover:text-slate-900">Log In</Button>
          </Link>
          <Link href="/auth/register">
            <Button className="bg-primary hover:bg-indigo-700 text-white font-semibold rounded-full px-6 shadow-lg shadow-indigo-200">
              Get Started
            </Button>
          </Link>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative pt-24 pb-32 overflow-hidden">
          <div className="absolute inset-0 z-0">
            <img 
              src={`${import.meta.env.BASE_URL}images/hero-bg.png`} 
              alt="Abstract background" 
              className="w-full h-full object-cover opacity-[0.03] pointer-events-none mix-blend-multiply"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-transparent to-slate-50"></div>
          </div>
          
          <div className="max-w-5xl mx-auto px-6 relative z-10 text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <span className="inline-block py-1 px-3 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold tracking-wider mb-6 border border-indigo-200">
                ENTERPRISE MACRO INTELLIGENCE
              </span>
              <h1 className="text-5xl md:text-7xl font-extrabold font-display tracking-tight text-slate-900 leading-[1.1] mb-8 text-balance">
                Build bespoke <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-blue-500">macroeconomic</span> data products in seconds.
              </h1>
              <p className="text-xl text-slate-600 mb-12 max-w-2xl mx-auto leading-relaxed">
                Aggregate, analyze, and deploy custom time-series data from thousands of global sources. Powered by institutional-grade architecture and AI-driven insights.
              </p>
              
              <div className="flex flex-col sm:flex-row justify-center gap-4">
                <Link href="/auth/register">
                  <Button size="lg" className="h-14 px-8 rounded-full bg-primary hover:bg-indigo-700 text-white font-semibold text-lg shadow-xl shadow-indigo-200/50 hover:shadow-2xl hover:shadow-indigo-200 transition-all hover:-translate-y-1">
                    Start Free Trial <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                </Link>
                <Button size="lg" variant="outline" className="h-14 px-8 rounded-full font-semibold text-lg border-slate-300 text-slate-700 hover:bg-slate-100">
                  Book a Demo
                </Button>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Feature Grid */}
        <section id="features" className="py-24 bg-white">
          <div className="max-w-7xl mx-auto px-6">
            <div className="grid md:grid-cols-3 gap-8">
              {[
                { icon: Database, title: "Infinite Catalogs", desc: "Access verified data from IMF, World Bank, FRED, and bespoke alternative sources instantly." },
                { icon: Zap, title: "Real-time Processing", desc: "Our engine harmonizes disjointed datasets, handles missing values, and calculates momentum scores." },
                { icon: ShieldCheck, title: "Enterprise Grade", desc: "SOC2 compliant, rigorous KYC, and robust provenance tracking for every data point." }
              ].map((f, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1, duration: 0.5 }}
                  className="p-8 rounded-3xl bg-slate-50 border border-slate-100 hover:border-indigo-100 transition-colors"
                >
                  <div className="w-12 h-12 rounded-xl bg-indigo-100 text-primary flex items-center justify-center mb-6">
                    <f.icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold font-display text-slate-900 mb-3">{f.title}</h3>
                  <p className="text-slate-600 leading-relaxed">{f.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-slate-900 py-12 px-6 text-center text-slate-400">
        <div className="flex items-center justify-center gap-2 mb-4 opacity-50">
          <div className="w-6 h-6 rounded bg-white flex items-center justify-center text-slate-900 font-bold text-xs">M</div>
          <span className="font-display font-bold text-white">MacroPlatform</span>
        </div>
        <p className="text-sm">© 2025 MacroPlatform Inc. Prototype Environment.</p>
      </footer>
    </div>
  );
}
