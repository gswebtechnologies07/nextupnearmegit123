import { useState } from "react";
import { useLocation } from "wouter";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Building, Crown, Eye, EyeOff, ArrowLeft, Mail, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import ScrollToTop from "@/components/ui/scroll-to-top";

interface LoginResponse {
  token: string;
  business: {
    id: string;
    name: string;
    email: string;
    tier: string;
  };
}

export default function BusinessLogin() {
  const [, setLocation] = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordReset, setShowPasswordReset] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const { toast } = useToast();

  const loginMutation = useMutation({
    mutationFn: async (): Promise<LoginResponse> => {
      if (!email || !password) {
        throw new Error('Email and password are required');
      }
      const response = await apiRequest("POST", "/api/business/login", { email, password });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Login failed');
      }
      const data = await response.json();
      return data;
    },
    onSuccess: (data) => {
      // Store token for authentication
      localStorage.setItem("business_token", data.token);
      localStorage.setItem("business_info", JSON.stringify(data.business));
      
      toast({
        title: "Login Successful",
        description: `Welcome back, ${data.business.name}!`,
      });
      
      setLocation("/business/dashboard");
    },
    onError: (error) => {
      toast({
        title: "Login Failed",
        description: error.message || "Invalid email or password",
        variant: "destructive",
      });
    },
  });

  const passwordResetMutation = useMutation({
    mutationFn: async (email: string) => {
      const response = await apiRequest("POST", "/api/business/password-reset", { email });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Reset Email Sent",
        description: "If an account exists with this email, you'll receive password reset instructions.",
      });
      setShowPasswordReset(false);
      setResetEmail("");
    },
    onError: (error) => {
      toast({
        title: "Reset Failed",
        description: error.message || "Unable to send reset email",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      toast({
        title: "Missing Information",
        description: "Please enter both email and password",
        variant: "destructive",
      });
      return;
    }
    loginMutation.mutate();
  };

  const handlePasswordReset = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!resetEmail) {
      toast({
        title: "Missing Information",
        description: "Please enter your email address",
        variant: "destructive",
      });
      return;
    }

    passwordResetMutation.mutate(resetEmail);
  };

  return (
    <div className="min-h-screen bg-white">
      <Header />
      
      <div className="container mx-auto px-4 pt-8 pb-16">
        {/* Back Navigation */}
        <div className="mb-6">
          <Link href="/" className="inline-flex items-center text-sm text-slate-600 hover:text-primary" data-testid="link-back-home">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Link>
        </div>

        <div className="max-w-md mx-auto">
          <Card className="shadow-lg">
            <CardHeader className="text-center pb-6">
              <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                <Building className="w-8 h-8 text-primary" />
              </div>
              <CardTitle className="text-2xl font-bold text-gray-900">
                {showPasswordReset ? "Reset Password" : "Business Login"}
              </CardTitle>
              <CardDescription className="text-gray-600">
                {showPasswordReset 
                  ? "Enter your email to receive reset instructions" 
                  : "Access your Featured business dashboard"
                }
              </CardDescription>
            </CardHeader>
            
            <CardContent>
              {!showPasswordReset && (
                <Alert className="mb-6 bg-blue-50 border-blue-200">
                  <Crown className="h-4 w-4 text-blue-600" />
                  <AlertDescription className="text-blue-800">
                    <strong>Test Credentials:</strong> 
                    <br />Email: <strong>test@example.com</strong>
                    <br />Password: <strong>business123</strong>
                  </AlertDescription>
                </Alert>
              )}

              {showPasswordReset ? (
                <form onSubmit={handlePasswordReset} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="reset-email">Business Email</Label>
                    <Input
                      id="reset-email"
                      type="email"
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      placeholder="Enter your business email"
                      required
                      disabled={passwordResetMutation.isPending}
                      data-testid="input-reset-email"
                    />
                  </div>

                  <Button
                    type="submit"
                    className="w-full bg-primary hover:bg-primary/90"
                    disabled={passwordResetMutation.isPending}
                    data-testid="button-send-reset"
                  >
                    {passwordResetMutation.isPending ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Mail className="w-4 h-4 mr-2" />
                        Send Reset Instructions
                      </>
                    )}
                  </Button>

                  <Button
                    type="button"
                    variant="ghost"
                    className="w-full"
                    onClick={() => {
                      setShowPasswordReset(false);
                      setResetEmail("");
                    }}
                    data-testid="button-back-to-login"
                  >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Login
                  </Button>
                </form>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="email">Business Email</Label>
                      <Input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Enter your business email"
                        required
                        disabled={loginMutation.isPending}
                        data-testid="input-email"
                        className="w-full"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="password">Password</Label>
                      <div className="relative">
                        <Input
                          id="password"
                          type={showPassword ? "text" : "password"}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Enter your password"
                          required
                          disabled={loginMutation.isPending}
                          data-testid="input-password"
                          className="w-full pr-10"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                          onClick={() => setShowPassword(!showPassword)}
                          disabled={loginMutation.isPending}
                        >
                          {showPassword ? (
                            <EyeOff className="h-4 w-4 text-gray-400" />
                          ) : (
                            <Eye className="h-4 w-4 text-gray-400" />
                          )}
                        </Button>
                      </div>
                    </div>
                    
                    <Button 
                      type="submit" 
                      className="w-full bg-primary hover:bg-primary/90"
                      disabled={loginMutation.isPending || !email.trim() || !password.trim()}
                      data-testid="button-login"
                    >
                      {loginMutation.isPending ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                          Signing in...
                        </>
                      ) : (
                        <>
                          <Building className="w-4 h-4 mr-2" />
                          Sign In to Dashboard
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              )}

              <div className="mt-6 pt-6 border-t border-gray-200">
                {!showPasswordReset ? (
                  <div className="space-y-3">
                    <div className="text-center">
                      <Button
                        type="button"
                        variant="link"
                        className="text-primary hover:text-primary/80 p-0 h-auto font-normal"
                        onClick={() => setShowPasswordReset(true)}
                        data-testid="button-forgot-password"
                      >
                        Forgot your password?
                      </Button>
                    </div>
                    <div className="text-center text-sm text-gray-600">
                      <p>Need help accessing your account? Contact support for assistance.</p>
                    </div>
                  </div>
                ) : (
                  <div className="text-center text-sm text-gray-600">
                    <p>Remember your password? 
                      <Button
                        type="button"
                        variant="link"
                        className="text-primary hover:text-primary/80 p-0 h-auto font-normal ml-1"
                        onClick={() => setShowPasswordReset(false)}
                        data-testid="button-remember-password"
                      >
                        Sign in instead
                      </Button>
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      
      <Footer />
      <ScrollToTop />
    </div>
  );
}