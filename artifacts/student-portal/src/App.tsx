import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect } from "react";
import { Loader2 } from "lucide-react";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@workspace/replit-auth-web";
import { useGetStudentProfile } from "@workspace/api-client-react";

import { Layout } from "@/components/layout";
import { SetupProfile } from "@/pages/setup-profile";
import { Dashboard } from "@/pages/dashboard";
import { Documents } from "@/pages/documents";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

function AppRouter() {
  const [location, setLocation] = useLocation();
  const { user, isLoading: isAuthLoading, isAuthenticated, login } = useAuth();

  const { data: profile, isLoading: isProfileLoading, isError: isProfileError } = useGetStudentProfile({
    query: {
      enabled: isAuthenticated,
    }
  });

  useEffect(() => {
    if (!isAuthLoading && !isAuthenticated) {
      login();
    }
  }, [isAuthLoading, isAuthenticated, login]);

  useEffect(() => {
    if (isAuthenticated && isProfileError && location !== '/setup-profile') {
      setLocation('/setup-profile');
    }
  }, [isAuthenticated, isProfileError, location, setLocation]);

  if (isAuthLoading || (isAuthenticated && isProfileLoading && location !== '/setup-profile')) {
    return (
      <div className="min-h-screen w-full flex flex-col items-center justify-center bg-slate-50">
        <Loader2 className="h-10 w-10 text-primary animate-spin mb-4" />
        <p className="text-muted-foreground font-medium animate-pulse">Loading workspace...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen w-full flex flex-col items-center justify-center bg-slate-50">
        <Loader2 className="h-10 w-10 text-primary animate-spin mb-4" />
        <p className="text-muted-foreground font-medium">Redirecting to login...</p>
      </div>
    );
  }

  if (location === '/setup-profile') {
    return <SetupProfile />;
  }

  if (!profile) return null;

  return (
    <Layout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/documents" component={Documents} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <AppRouter />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
