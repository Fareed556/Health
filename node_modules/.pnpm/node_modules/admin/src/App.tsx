import { lazy, Suspense, useMemo } from "react";
import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { ClerkApiAuth } from "@/components/ClerkApiAuth";
 
// ─── Lazy-loaded pages (code-split per route) ────────────────────────────────
const NotFound      = lazy(() => import("@/pages/not-found"));
const Login         = lazy(() => import("@/pages/Login"));
const Dashboard     = lazy(() => import("@/pages/Dashboard"));
const Doctors       = lazy(() => import("@/pages/Doctors"));
const DoctorDetail  = lazy(() => import("@/pages/DoctorDetail"));
const Patients      = lazy(() => import("@/pages/Patients"));
const PatientDetail = lazy(() => import("@/pages/PatientDetail"));
const Appointments  = lazy(() => import("@/pages/Appointments"));
const Payments      = lazy(() => import("@/pages/Payments"));
const Refunds       = lazy(() => import("@/pages/Refunds"));
const Payouts       = lazy(() => import("@/pages/Payouts"));
const Subscriptions = lazy(() => import("@/pages/Subscriptions"));
const SupportTickets = lazy(() => import("@/pages/SupportTickets"));
const Reviews       = lazy(() => import("@/pages/Reviews"));
const Clinics       = lazy(() => import("@/pages/Clinics"));
const Notifications = lazy(() => import("@/pages/Notifications"));
const AdminUsers    = lazy(() => import("@/pages/AdminUsers"));
const HealthRecords = lazy(() => import("@/pages/HealthRecords"));
const AuditLogs     = lazy(() => import("@/pages/AuditLogs"));
const Settings      = lazy(() => import("@/pages/Settings"));
const Sessions      = lazy(() => import("@/pages/Sessions"));
 
// ─── Route guard ─────────────────────────────────────────────────────────────
/**
 * Wraps any route that requires authentication.
 * Redirects to /login if the user is not authenticated.
 * Replace `isAuthenticated` with whatever your AuthContext exposes.
 */
function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <Component /> : <Redirect to="/login" />;
}
 
// ─── Router ──────────────────────────────────────────────────────────────────
function Router() {
  return (
    <Switch>
      {/* Public */}
      <Route path="/login" component={Login} />
 
      {/* Redirect bare "/" to "/dashboard" for explicitness */}
      <Route path="/">
        <Redirect to="/dashboard" />
      </Route>
 
      {/* Protected routes */}
      <Route path="/dashboard">
        <ProtectedRoute component={Dashboard} />
      </Route>
      <Route path="/doctors">
        <ProtectedRoute component={Doctors} />
      </Route>
      <Route path="/doctors/:id">
        <ProtectedRoute component={DoctorDetail} />
      </Route>
      <Route path="/patients">
        <ProtectedRoute component={Patients} />
      </Route>
      <Route path="/patients/:id">
        <ProtectedRoute component={PatientDetail} />
      </Route>
      <Route path="/appointments">
        <ProtectedRoute component={Appointments} />
      </Route>
      <Route path="/payments">
        <ProtectedRoute component={Payments} />
      </Route>
      <Route path="/refunds">
        <ProtectedRoute component={Refunds} />
      </Route>
      <Route path="/payouts">
        <ProtectedRoute component={Payouts} />
      </Route>
      <Route path="/subscriptions">
        <ProtectedRoute component={Subscriptions} />
      </Route>
      <Route path="/support">
        <ProtectedRoute component={SupportTickets} />
      </Route>
      <Route path="/reviews">
        <ProtectedRoute component={Reviews} />
      </Route>
      <Route path="/clinics">
        <ProtectedRoute component={Clinics} />
      </Route>
      <Route path="/notifications">
        <ProtectedRoute component={Notifications} />
      </Route>
      <Route path="/admin-users">
        <ProtectedRoute component={AdminUsers} />
      </Route>
      <Route path="/health-records">
        <ProtectedRoute component={HealthRecords} />
      </Route>
      <Route path="/audit-logs">
        <ProtectedRoute component={AuditLogs} />
      </Route>
      <Route path="/settings">
        <ProtectedRoute component={Settings} />
      </Route>
      <Route path="/sessions">
        <ProtectedRoute component={Sessions} />
      </Route>
 
      {/* 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}
 
// ─── Base URL helper ──────────────────────────────────────────────────────────
/** Strips any trailing slash from Vite's BASE_URL env var. */
function getBasePath(): string {
  const base = import.meta.env.BASE_URL ?? "/";
  return base.endsWith("/") && base.length > 1 ? base.slice(0, -1) : base;
}
 
// ─── App ─────────────────────────────────────────────────────────────────────
function App() {
  /**
   * Instantiate QueryClient inside the component tree so that:
   *  - each test/render gets a fresh client (no shared state bleed)
   *  - React can manage its lifecycle correctly
   * useMemo prevents re-creation on every render.
   */
  const queryClient = useMemo(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: 1,
            staleTime: 30_000,
          },
        },
      }),
    [],
  );
 
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        {/*
          ClerkApiAuth is now inside AuthProvider so it has full auth context,
          and inside the router base so any navigation it triggers is correct.
        */}
        <TooltipProvider>
          <WouterRouter base={getBasePath()}>
            <ClerkApiAuth />
            {/*
              Suspense catches lazy-loaded pages while they stream in.
              Replace the fallback with your real loading skeleton/spinner.
            */}
            <Suspense fallback={<div className="flex h-screen items-center justify-center">Loading…</div>}>
              <Router />
            </Suspense>
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
 
export default App;
 