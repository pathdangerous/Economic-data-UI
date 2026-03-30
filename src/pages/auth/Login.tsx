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

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function Login() {
  const [, setLocation] = useLocation();
  const { login, isLoading } = useAuth();
  const { toast } = useToast();

  const form = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "eleanor@sterlingmacro.co", password: "password" }
  });

  const onSubmit = async (data: LoginForm) => {
    try {
      await login();
      toast({ title: "Welcome back!", description: "Successfully logged in." });
      setLocation("/app");
    } catch (e) {
      toast({ title: "Error", description: "Failed to login", variant: "destructive" });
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
        className="w-full max-w-md relative z-10"
      >
        <Card className="border-0 shadow-2xl shadow-slate-200/50 bg-white/90 backdrop-blur-xl rounded-3xl overflow-hidden">
          <CardHeader className="pt-8 pb-6 px-8 text-center border-b border-slate-100">
            <div className="mx-auto w-12 h-12 rounded-xl bg-primary flex items-center justify-center text-white font-bold font-display mb-4 shadow-lg shadow-indigo-200">
              M
            </div>
            <CardTitle className="font-display text-2xl">Welcome back</CardTitle>
            <CardDescription className="text-slate-500">Sign in to your MacroPlatform account</CardDescription>
          </CardHeader>
          <CardContent className="p-8">
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="email">Work Email</Label>
                <Input 
                  id="email" 
                  placeholder="name@company.com" 
                  {...form.register("email")} 
                  className="h-11 rounded-xl bg-slate-50 border-slate-200 rounded-tl-[12px] rounded-tr-[12px] rounded-br-[12px] rounded-bl-[12px]"
                />
                {form.formState.errors.email && (
                  <p className="text-sm text-red-500">{form.formState.errors.email.message}</p>
                )}
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                  <a href="#" className="text-sm text-primary hover:underline font-medium">Forgot password?</a>
                </div>
                <Input 
                  id="password" 
                  type="password" 
                  {...form.register("password")}
                  className="h-11 rounded-xl bg-slate-50 border-slate-200"
                />
                {form.formState.errors.password && (
                  <p className="text-sm text-red-500">{form.formState.errors.password.message}</p>
                )}
              </div>

              <Button 
                type="submit" 
                className="w-full h-12 rounded-xl font-bold text-base mt-2 shadow-lg shadow-indigo-200 hover:shadow-xl transition-all"
                disabled={isLoading}
              >
                {isLoading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : "Sign In"}
              </Button>
            </form>
            
            <div className="mt-8 text-center text-sm text-slate-500">
              Don't have an account?{" "}
              <Link href="/auth/register">
                <span className="text-primary font-bold hover:underline cursor-pointer">Request Access</span>
              </Link>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
