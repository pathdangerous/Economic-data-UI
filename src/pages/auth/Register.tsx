import { useState } from "react";
import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const regSchema = z.object({
  name: z.string().min(2, "Name required"),
  email: z.string().min(1, "Email id required").email("Invalid email"),
  password: z.string().min(8, "Password must be 8+ chars"),
  confirmPassword: z.string().min(1, "Please confirm your password"),
  org: z.string().min(2, "Organization required"),
  role: z.string().min(1, "Role required"),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

type RegForm = z.infer<typeof regSchema>;

export default function Register() {
  const [, setLocation] = useLocation();
  const { login } = useAuth();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<RegForm>({
    resolver: zodResolver(regSchema),
    defaultValues: { role: "" }
  });

  const onSubmit = async (data: RegForm) => {
    setIsLoading(true);
    try {
      // Simulate registration
      await new Promise(r => setTimeout(r, 1000));
      toast({ title: "Registration Submitted", description: "Your registration is submitted and pending approval." });
      await new Promise(r => setTimeout(r, 1500));
      await login();
      setLocation("/auth/kyc");
    } catch (e) {
      toast({ title: "Error", description: "Failed to create account", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-slate-50">
      <img 
        src={`${import.meta.env.BASE_URL}images/auth-bg.png`} 
        alt="Background" 
        className="absolute inset-0 w-full h-full object-cover opacity-30 pointer-events-none mix-blend-luminosity"
      />
      
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-xl relative z-10"
      >
        <Card className="border-0 shadow-2xl shadow-slate-200/50 bg-white/90 backdrop-blur-xl rounded-3xl overflow-hidden">
          <CardHeader className="pt-8 pb-4 px-8 text-center">
            <CardTitle className="font-display text-2xl">Request Access</CardTitle>
            <CardDescription className="text-slate-500">Join the elite macro intelligence platform</CardDescription>
          </CardHeader>
          <CardContent className="p-8">
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Full Name <span className="text-red-500">*</span></Label>
                  <Input {...form.register("name")} className="h-11 rounded-xl bg-slate-50" />
                  {form.formState.errors.name && (
                    <p className="text-sm text-red-500">{form.formState.errors.name.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label>Work Email <span className="text-red-500">*</span></Label>
                  <Input {...form.register("email")} className="h-11 rounded-xl bg-slate-50" />
                  {form.formState.errors.email && (
                    <p className="text-sm text-red-500">{form.formState.errors.email.message}</p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label>Organization <span className="text-red-500">*</span></Label>
                <Input {...form.register("org")} placeholder="Fund, Bank, or Institution name" className="h-11 rounded-xl bg-slate-50" />
                {form.formState.errors.org && (
                  <p className="text-sm text-red-500">{form.formState.errors.org.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label>Primary Role <span className="text-red-500">*</span></Label>
                <Select onValueChange={(v) => form.setValue("role", v)}>
                  <SelectTrigger className="h-11 rounded-xl bg-slate-50">
                    <SelectValue placeholder="Select your role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pm">Portfolio Manager</SelectItem>
                    <SelectItem value="analyst">Macro Analyst</SelectItem>
                    <SelectItem value="quant">Quant Researcher</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
                {form.formState.errors.role && (
                  <p className="text-sm text-red-500">{form.formState.errors.role.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label>Password <span className="text-red-500">*</span></Label>
                <Input type="password" {...form.register("password")} className="h-11 rounded-xl bg-slate-50" />
                {form.formState.errors.password && (
                  <p className="text-sm text-red-500">{form.formState.errors.password.message}</p>
                )}
              </div>

              <div className="space-y-2 pb-2">
                <Label>Confirm Password <span className="text-red-500">*</span></Label>
                <Input type="password" {...form.register("confirmPassword")} placeholder="Re-enter your password" className="h-11 rounded-xl bg-slate-50" />
                {form.formState.errors.confirmPassword && (
                  <p className="text-sm text-red-500">{form.formState.errors.confirmPassword.message}</p>
                )}
              </div>

              <Button 
                type="submit" 
                className="w-full h-12 rounded-xl font-bold text-base shadow-lg shadow-indigo-200"
                disabled={isLoading}
              >
                {isLoading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : "Create Account"}
              </Button>
            </form>
            
            <div className="mt-6 text-center text-sm text-slate-500">
              Already have an account?{" "}
              <Link href="/auth/login">
                <span className="text-primary font-bold hover:underline cursor-pointer">Sign In</span>
              </Link>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
