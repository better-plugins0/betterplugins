'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { ShieldCheck, LogIn, AlertCircle, Info } from 'lucide-react';
import { useAuth, useUser } from '@/firebase';
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function AdminLoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { auth } = useAuth();
  const { user, isUserLoading } = useUser();
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    if (!isUserLoading && user) {
      router.push('/admin');
    }
  }, [user, isUserLoading, router]);

  const handleGoogleLogin = async () => {
    if (!auth) {
      setAuthError("Authentication service is unavailable. Please check your Firebase configuration.");
      return;
    }

    setIsLoggingIn(true);
    setAuthError(null);
    const provider = new GoogleAuthProvider();
    
    try {
      await signInWithPopup(auth, provider);
      toast({
        title: "Access Granted",
        description: "Redirecting to management console...",
      });
    } catch (error: any) {
      console.error("Login Error:", error);
      
      let message = error.message || "An unexpected error occurred.";
      
      if (error.code === 'auth/unauthorized-domain') {
        message = "This domain is not authorized in your Firebase Console. Please add your current URL to 'Authorized domains' in Authentication settings.";
      } else if (error.code === 'auth/popup-blocked') {
        message = "Sign-in popup was blocked by your browser. Please allow popups for this site.";
      } else if (error.code === 'auth/operation-not-allowed') {
        message = "Google Sign-In is not enabled. Please enable it in the Firebase Console under Authentication > Sign-in method.";
      }
      
      setAuthError(message);
      toast({
        variant: "destructive",
        title: "Authentication Failed",
        description: message,
      });
    } finally {
      setIsLoggingIn(false);
    }
  };

  if (isUserLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
          <div className="text-primary font-bold animate-pulse uppercase tracking-widest text-xs">Securing Connection...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-md border-primary/20 bg-card/40 backdrop-blur-xl shadow-2xl relative overflow-hidden group">
        <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        <CardHeader className="text-center relative">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary shadow-inner">
            <ShieldCheck className="h-8 w-8" />
          </div>
          <CardTitle className="text-3xl font-bold font-headline uppercase tracking-tighter text-white">
            Better <span className="text-primary">Admin</span> Hub
          </CardTitle>
          <CardDescription className="text-muted-foreground font-medium">
            Authorization required for system management.
          </CardDescription>
        </CardHeader>
        <CardContent className="relative space-y-6">
          {authError && (
            <Alert variant="destructive" className="bg-destructive/10 border-destructive/20 text-destructive-foreground">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Configuration Required</AlertTitle>
              <AlertDescription className="text-xs leading-relaxed">
                {authError}
              </AlertDescription>
            </Alert>
          )}

          {!authError && (
            <div className="bg-primary/5 border border-primary/10 rounded-lg p-3 flex gap-3 text-[10px] text-primary/80 leading-relaxed italic">
              <Info className="h-4 w-4 shrink-0" />
              <span>Ensure your project's "Authorized Domains" includes this preview URL in the Firebase Console.</span>
            </div>
          )}

          <div className="grid gap-6">
            <Button 
              type="button" 
              className="w-full h-14 gap-4 text-lg font-bold shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all" 
              onClick={handleGoogleLogin}
              disabled={isLoggingIn}
            >
              {isLoggingIn ? (
                "Authorizing..."
              ) : (
                <>
                  <svg className="h-6 w-6" viewBox="0 0 24 24">
                    <path
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      fill="#ffffff"
                    />
                    <path
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      fill="#ffffff"
                    />
                    <path
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                      fill="#ffffff"
                    />
                    <path
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      fill="#ffffff"
                    />
                  </svg>
                  Sign in with Google
                </>
              )}
            </Button>
            <p className="text-center text-[10px] text-muted-foreground uppercase tracking-[0.2em] font-black opacity-50">
              Access Restricted • Management Only
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
