import { useState } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle2, Building, ShieldCheck, FileText, Loader2, ArrowRight } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";

const STEPS = [
  { id: 'identity', title: 'Identity', icon: FileText },
  { id: 'org', title: 'Organization', icon: Building },
  { id: 'compliance', title: 'Compliance', icon: ShieldCheck },
  { id: 'review', title: 'Review', icon: CheckCircle2 },
];

export default function KycWizard() {
  const [, setLocation] = useLocation();
  const { updateKyc } = useAuth();
  const { toast } = useToast();
  const [step, setStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleNext = () => {
    if (step < STEPS.length - 1) setStep(s => s + 1);
  };

  const handleBack = () => {
    if (step > 0) setStep(s => s - 1);
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    await new Promise(r => setTimeout(r, 1500));
    updateKyc('pending');
    toast({ title: "KYC Submitted", description: "Your profile is under review. You have limited access." });
    setLocation("/app");
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col pt-12 px-4 pb-20">
      <div className="max-w-3xl mx-auto w-full">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-display font-bold text-slate-900">Complete Your Profile</h1>
          <p className="text-slate-500 mt-2">Required for access to institutional data products.</p>
        </div>

        {/* Stepper Header */}
        <div className="flex justify-between items-center mb-12 relative">
          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-0.5 bg-slate-200 -z-10" />
          <div 
            className="absolute left-0 top-1/2 -translate-y-1/2 h-0.5 bg-primary -z-10 transition-all duration-500" 
            style={{ width: `${(step / (STEPS.length - 1)) * 100}%` }}
          />
          
          {STEPS.map((s, i) => {
            const isActive = i === step;
            const isPast = i < step;
            return (
              <div key={s.id} className="flex flex-col items-center gap-2 bg-slate-50 px-2">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-colors duration-300 ${isActive ? 'border-primary bg-white text-primary' : isPast ? 'border-primary bg-primary text-white' : 'border-slate-200 bg-white text-slate-400'}`}>
                  <s.icon className="w-5 h-5" />
                </div>
                <span className={`text-xs font-semibold ${isActive ? 'text-primary' : isPast ? 'text-slate-900' : 'text-slate-400'}`}>{s.title}</span>
              </div>
            );
          })}
        </div>

        <Card className="border-slate-200/60 shadow-xl shadow-slate-200/50 rounded-2xl overflow-hidden min-h-[400px] flex flex-col">
          <div className="flex-1 p-8 relative">
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="h-full"
              >
                {step === 0 && (
                  <div className="space-y-6">
                    <h2 className="text-xl font-bold font-display">Personal Verification</h2>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Nationality</Label>
                        <Input placeholder="e.g. United States" className="h-11 rounded-xl" />
                      </div>
                      <div className="space-y-2">
                        <Label>Country of Residence</Label>
                        <Input placeholder="e.g. United Kingdom" className="h-11 rounded-xl" />
                      </div>
                      <div className="space-y-2 col-span-2">
                        <Label>LinkedIn Profile URL</Label>
                        <Input placeholder="https://linkedin.com/in/..." className="h-11 rounded-xl" />
                      </div>
                    </div>
                  </div>
                )}

                {step === 1 && (
                  <div className="space-y-6">
                    <h2 className="text-xl font-bold font-display">Organization Details</h2>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label>Legal Entity Name</Label>
                        <Input placeholder="Enter full legal name" className="h-11 rounded-xl" />
                      </div>
                      <div className="space-y-2">
                        <Label>Entity Type</Label>
                        <select className="flex h-11 w-full items-center justify-between rounded-xl border border-input bg-transparent px-3 py-2 text-sm shadow-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50">
                          <option>Hedge Fund</option>
                          <option>Asset Manager</option>
                          <option>Bank / Sell-side</option>
                          <option>Corporate Treasury</option>
                        </select>
                      </div>
                      <div className="space-y-2">
                        <Label>AUM / Balance Sheet Size (Optional)</Label>
                        <Input placeholder="e.g. $1B - $5B" className="h-11 rounded-xl" />
                      </div>
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div className="space-y-6">
                    <h2 className="text-xl font-bold font-display">Compliance Attestation</h2>
                    <div className="space-y-4 p-4 bg-slate-50 border border-slate-100 rounded-xl">
                      <div className="flex items-start space-x-3">
                        <Checkbox id="terms1" />
                        <label htmlFor="terms1" className="text-sm leading-snug text-slate-600">
                          I confirm that the data accessed via MacroPlatform will only be used for internal research and will not be redistributed externally.
                        </label>
                      </div>
                      <div className="flex items-start space-x-3">
                        <Checkbox id="terms2" />
                        <label htmlFor="terms2" className="text-sm leading-snug text-slate-600">
                          I attest that my organization complies with all relevant anti-money laundering (AML) and sanctions regulations in our operating jurisdictions.
                        </label>
                      </div>
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <div className="space-y-6 flex flex-col items-center justify-center text-center py-8">
                    <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center mb-4">
                      <CheckCircle2 className="w-10 h-10 text-primary" />
                    </div>
                    <h2 className="text-2xl font-bold font-display">Ready to Submit</h2>
                    <p className="text-slate-500 max-w-md">
                      Your profile information is complete. Upon submission, our compliance team will review your application (usually within 24 hours). You'll have limited 'Free Tier' access in the meantime.
                    </p>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
          
          <div className="p-6 bg-slate-50/80 border-t border-slate-100 flex justify-between">
            <Button variant="outline" onClick={handleBack} disabled={step === 0 || isSubmitting} className="rounded-xl">
              Back
            </Button>
            {step < STEPS.length - 1 ? (
              <Button onClick={handleNext} className="rounded-xl px-8 shadow-md">
                Continue <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            ) : (
              <Button onClick={handleSubmit} disabled={isSubmitting} className="rounded-xl px-8 shadow-md bg-emerald-600 hover:bg-emerald-700">
                {isSubmitting ? <Loader2 className="mr-2 w-4 h-4 animate-spin" /> : "Submit Application"}
              </Button>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
