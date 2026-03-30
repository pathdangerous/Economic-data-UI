import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/use-auth";
import { ShieldCheck, Key, Building2, CreditCard } from "lucide-react";

export default function Settings() {
  const { user } = useAuth();

  return (
    <AppShell>
      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold font-display text-slate-900">Account Settings</h1>
          <p className="text-slate-500 mt-1">Manage your profile, security, and organization.</p>
        </div>

        <div className="grid md:grid-cols-4 gap-8">
          <div className="md:col-span-1 space-y-1">
            <button className="w-full text-left px-4 py-2 rounded-xl bg-indigo-50 text-primary font-medium text-sm">Profile</button>
            <button className="w-full text-left px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-50 text-sm font-medium">Security</button>
            <button className="w-full text-left px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-50 text-sm font-medium">Organization</button>
            <button className="w-full text-left px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-50 text-sm font-medium">Notifications</button>
          </div>

          <div className="md:col-span-3 space-y-6">
            <Card className="border-slate-200/60 shadow-sm rounded-3xl">
              <CardHeader className="border-b border-slate-100 bg-slate-50/50">
                <CardTitle className="font-display text-lg flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-500" /> KYC Status
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-slate-900">Identity Verification</p>
                  <p className="text-sm text-slate-500 mt-1">
                    {user?.kycStatus === 'approved' 
                      ? "Your account is fully verified for institutional access." 
                      : user?.kycStatus === 'pending'
                      ? "Your application is currently under review."
                      : "You need to complete verification to access premium features."}
                  </p>
                </div>
                <div>
                  {user?.kycStatus === 'approved' ? (
                     <span className="px-4 py-2 bg-emerald-100 text-emerald-700 font-bold text-sm rounded-full">VERIFIED</span>
                  ) : (
                     <Button variant="outline">Complete KYC</Button>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className="border-slate-200/60 shadow-sm rounded-3xl">
              <CardHeader className="border-b border-slate-100 bg-slate-50/50">
                <CardTitle className="font-display text-lg">Personal Information</CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Full Name</Label>
                    <Input defaultValue={user?.name} className="bg-slate-50 rounded-xl" />
                  </div>
                  <div className="space-y-2">
                    <Label>Email Address</Label>
                    <Input defaultValue={user?.email} disabled className="bg-slate-100 text-slate-500 rounded-xl" />
                  </div>
                </div>
                <Button className="rounded-xl shadow-sm mt-4">Save Changes</Button>
              </CardContent>
            </Card>

            <Card className="border-slate-200/60 shadow-sm rounded-3xl">
              <CardHeader className="border-b border-slate-100 bg-slate-50/50">
                <CardTitle className="font-display text-lg flex items-center gap-2">
                  <Key className="w-5 h-5 text-slate-500" /> API Keys
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <p className="text-sm text-slate-500 mb-4">Use API keys to authenticate programmatic access to your data products.</p>
                <div className="flex gap-4 items-center">
                   <Input type="password" value="sk_test_1234567890abcdef" readOnly className="font-mono bg-slate-50 rounded-xl max-w-sm" />
                   <Button variant="secondary" className="rounded-xl">Reveal</Button>
                   <Button variant="outline" className="rounded-xl">Regenerate</Button>
                </div>
              </CardContent>
            </Card>

          </div>
        </div>
      </div>
    </AppShell>
  );
}
