import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/context/auth";
import NotFound from "@/pages/not-found";
import { Layout } from "@/components/layout";
import LoginPage from "@/pages/login";
import OverviewPage from "@/pages/overview";
import MapPage from "@/pages/map";
import PredictionsPage from "@/pages/predictions";
import IncidentsPage from "@/pages/incidents";
import PatrolsPage from "@/pages/patrols";
import ReportsPage from "@/pages/reports";
import AdminPage from "@/pages/admin";

const queryClient = new QueryClient();

function ProtectedRouter() {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Redirect to="/login" />;
  }

  return (
    <Layout>
      <Switch>
        <Route path="/" component={OverviewPage} />
        <Route path="/map" component={MapPage} />
        <Route path="/predictions" component={PredictionsPage} />
        <Route path="/incidents" component={IncidentsPage} />
        <Route path="/patrols" component={PatrolsPage} />
        <Route path="/reports" component={ReportsPage} />
        <Route path="/admin" component={AdminPage} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function Router() {
  const { isAuthenticated } = useAuth();

  return (
    <Switch>
      <Route path="/login">
        {isAuthenticated ? <Redirect to="/" /> : <LoginPage />}
      </Route>
      <Route>
        <ProtectedRouter />
      </Route>
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
