import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/use-auth";

import NotFound from "@/pages/not-found";
import Landing from "@/pages/marketing/Landing";
import Login from "@/pages/auth/Login";
import Register from "@/pages/auth/Register";
import KycWizard from "@/pages/auth/Kyc";
import Dashboard from "@/pages/app/Dashboard";
import Products from "@/pages/app/Products";
import Catalog from "@/pages/app/Catalog";
import Subscriptions from "@/pages/app/Subscriptions";
import SubscriptionDetail from "@/pages/app/SubscriptionDetail";
import NewProduct from "@/pages/app/NewProduct";
import TemplatePicker from "@/pages/app/TemplatePicker";
import CustomBuilder from "@/pages/app/CustomBuilder";
import RunDetail from "@/pages/app/RunDetail";
import CreateProduct from "@/pages/app/CreateProduct";
import ProductDetail from "@/pages/app/ProductDetail";
import Chat from "@/pages/app/Chat";
import DashboardsHub from "@/pages/app/DashboardsHub";
import History from "@/pages/app/History";
import Feedback from "@/pages/app/Feedback";
import Requests from "@/pages/app/Requests";
import Settings from "@/pages/app/Settings";
import AdminFeedbackInbox from "@/pages/app/AdminFeedbackInbox";
import EventFeed from "@/pages/app/events/EventFeed";
import EventLibrary from "@/pages/app/events/EventLibrary";
import EventDetail from "@/pages/app/events/EventDetail";
import AgentMonitor from "@/pages/app/events/AgentMonitor";
import EvidenceVault from "@/pages/app/events/EvidenceVault";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000,
    },
  },
});

function ProtectedRoute({ component: Component }: { component: React.ComponentType<any> }) {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) {
    return <Redirect to="/auth/login" />;
  }
  return <Component />;
}

function AdminRoute({ component: Component }: { component: React.ComponentType<any> }) {
  const { isAuthenticated, user } = useAuth();
  if (!isAuthenticated) {
    return <Redirect to="/auth/login" />;
  }
  if (user?.role !== 'admin') {
    return <Redirect to="/app" />;
  }
  return <Component />;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/auth/login" component={Login} />
      <Route path="/auth/register" component={Register} />
      <Route path="/auth/kyc" component={KycWizard} />
      <Route path="/app">{() => <ProtectedRoute component={Dashboard} />}</Route>
      <Route path="/app/products">{() => <ProtectedRoute component={Products} />}</Route>
      <Route path="/app/catalog">{() => <ProtectedRoute component={Catalog} />}</Route>
      <Route path="/app/subscriptions">{() => <ProtectedRoute component={Subscriptions} />}</Route>
      <Route path="/app/subscriptions/:id">{() => <ProtectedRoute component={SubscriptionDetail} />}</Route>
      <Route path="/app/new">{() => <ProtectedRoute component={NewProduct} />}</Route>
      <Route path="/app/new/template">{() => <ProtectedRoute component={TemplatePicker} />}</Route>
      <Route path="/app/new/custom">{() => <ProtectedRoute component={CustomBuilder} />}</Route>
      <Route path="/app/create/run/:id">{() => <ProtectedRoute component={RunDetail} />}</Route>
      <Route path="/app/create">{() => <ProtectedRoute component={CreateProduct} />}</Route>
      <Route path="/app/products/:id">{() => <ProtectedRoute component={ProductDetail} />}</Route>
      <Route path="/app/events">{() => <ProtectedRoute component={EventFeed} />}</Route>
      <Route path="/app/events/library">{() => <ProtectedRoute component={EventLibrary} />}</Route>
      <Route path="/app/events/agent">{() => <ProtectedRoute component={AgentMonitor} />}</Route>
      <Route path="/app/events/evidence">{() => <ProtectedRoute component={EvidenceVault} />}</Route>
      <Route path="/app/events/:id">{() => <ProtectedRoute component={EventDetail} />}</Route>
      <Route path="/app/chat">{() => <ProtectedRoute component={Chat} />}</Route>
      <Route path="/app/dashboards">{() => <ProtectedRoute component={DashboardsHub} />}</Route>
      <Route path="/app/history">{() => <ProtectedRoute component={History} />}</Route>
      <Route path="/app/feedback">{() => <ProtectedRoute component={Feedback} />}</Route>
      <Route path="/app/admin/feedback">{() => <AdminRoute component={AdminFeedbackInbox} />}</Route>
      <Route path="/app/requests">{() => <ProtectedRoute component={Requests} />}</Route>
      <Route path="/app/settings">{() => <ProtectedRoute component={Settings} />}</Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
