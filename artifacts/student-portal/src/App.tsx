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

function LoginPage({ onLogin }: { onLogin: () => void }) {
  const inIframe = typeof window !== "undefined" && window !== window.parent;

  const handleLogin = () => {
    const base = import.meta.env.BASE_URL.replace(/\/+$/, "") || "/";
    const loginUrl = `/api/login?returnTo=${encodeURIComponent(base)}`;
    if (inIframe) {
      window.open(loginUrl, "_blank");
    } else {
      window.location.href = loginUrl;
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-50 to-blue-50">
      <div className="bg-white rounded-2xl shadow-lg p-10 flex flex-col items-center gap-6 max-w-md w-full mx-4">
        <div className="w-14 h-14 rounded-full bg-blue-600 flex items-center justify-center">
          <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
          </svg>
        </div>
        <div className="text-center">
          <h1 className="text-2xl font-bold text-slate-900">Student Portal</h1>
          <p className="text-slate-500 mt-2 text-sm">Application & Document Verification</p>
        </div>
        <button
          onClick={handleLogin}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-xl transition-colors duration-200 flex items-center justify-center gap-2"
        >
          Sign in with Replit
        </button>
        {inIframe && (
          <p className="text-xs text-slate-400 text-center">
            A new tab will open for sign-in. After completing login, return here and refresh.
          </p>
        )}
      </div>
    </div>
  );
}

function AppRouter() {
  const [location, setLocation] = useLocation();
  const { isLoading: isAuthLoading, isAuthenticated } = useAuth();

  const { data: profile, isLoading: isProfileLoading, isError: isProfileError } = useGetStudentProfile({
    query: {
      enabled: isAuthenticated,
    }
  });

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
    return <LoginPage onLogin={() => {}} />;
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
