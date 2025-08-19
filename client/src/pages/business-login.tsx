import { useState } from "react";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Lock, Building, User, Mail, Eye, EyeOff, ArrowRight, Crown } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import ScrollToTop from "@/components/ui/scroll-to-top";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

const resetPasswordSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
});

type LoginFormData = z.infer<typeof loginSchema>;
type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;

export default function BusinessLogin() {
  const [showPassword, setShowPassword] = useState(false);
  const [isResetMode, setIsResetMode] = useState(false);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const loginForm = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const resetForm = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      email: "",
    },
  });

  const loginMutation = useMutation({
    mutationFn: async (data: LoginFormData) => {
      const response = await fetch("/api/business/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Login failed");
      }
      
      return response.json();
    },
    onSuccess: (data: any) => {
      toast({
        title: "Login successful!",
        description: "Welcome back to your business dashboard.",
      });
      // Store the session token
      localStorage.setItem("business_token", data.token);
      // Redirect to business dashboard
      setLocation("/business/dashboard");
    },
    onError: (error: any) => {
      toast({
        title: "Login failed",
        description: error.message || "Please check your credentials and try again.",
        variant: "destructive"
      });
    }
  });

  const resetPasswordMutation = useMutation({
    mutationFn: async (data: ResetPasswordFormData) => {
      const response = await fetch("/api/business/reset-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Reset failed");
      }
      
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Reset email sent!",
        description: "Check your email for password reset instructions.",
      });
      setIsResetMode(false);
    },
    onError: (error: any) => {
      toast({
        title: "Reset failed",
        description: error.message || "Please try again later.",
        variant: "destructive"
      });
    }
  });

  const onLoginSubmit = (data: LoginFormData) => {
    loginMutation.mutate(data);
  };

  const onResetSubmit = (data: ResetPasswordFormData) => {
    resetPasswordMutation.mutate(data);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <section className="py-16">
        <div className="max-w-md mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <div className="bg-primary-blue p-3 rounded-full">
                <Building className="w-8 h-8 text-white" />
              </div>
            </div>
            <h1 className="text-3xl font-bold text-dark-navy mb-2" data-testid="login-title">
              Business Owner Login
            </h1>
            <p className="text-slate-custom" data-testid="login-subtitle">
              Access your business dashboard and manage your listings
            </p>
          </div>

          <Card className="shadow-lg">
            <CardHeader className="text-center">
              <CardTitle className="flex items-center justify-center space-x-2">
                <Crown className="w-5 h-5 text-yellow-500" />
                <span>{isResetMode ? "Reset Password" : "Sign In"}</span>
              </CardTitle>
              <CardDescription>
                {isResetMode 
                  ? "Enter your email to receive reset instructions"
                  : "Access your featured listing dashboard"
                }
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {!isResetMode ? (
                <Form {...loginForm}>
                  <form onSubmit={loginForm.handleSubmit(onLoginSubmit)} className="space-y-4">
                    <FormField
                      control={loginForm.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email Address</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                              <Input
                                {...field}
                                type="email"
                                placeholder="your-business@email.com"
                                className="pl-10"
                                data-testid="input-email"
                              />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={loginForm.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Password</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                              <Input
                                {...field}
                                type={showPassword ? "text" : "password"}
                                placeholder="Enter your password"
                                className="pl-10 pr-10"
                                data-testid="input-password"
                              />
                              <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
                                data-testid="button-toggle-password"
                              >
                                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                              </button>
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <Button
                      type="submit"
                      className="w-full bg-primary-blue hover:bg-blue-600"
                      disabled={loginMutation.isPending}
                      data-testid="button-login"
                    >
                      {loginMutation.isPending ? "Signing In..." : "Sign In"}
                    </Button>
                  </form>
                </Form>
              ) : (
                <Form {...resetForm}>
                  <form onSubmit={resetForm.handleSubmit(onResetSubmit)} className="space-y-4">
                    <FormField
                      control={resetForm.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email Address</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                              <Input
                                {...field}
                                type="email"
                                placeholder="your-business@email.com"
                                className="pl-10"
                                data-testid="input-reset-email"
                              />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <Button
                      type="submit"
                      className="w-full bg-primary-blue hover:bg-blue-600"
                      disabled={resetPasswordMutation.isPending}
                      data-testid="button-reset-password"
                    >
                      {resetPasswordMutation.isPending ? "Sending..." : "Send Reset Link"}
                    </Button>
                  </form>
                </Form>
              )}

              <div className="text-center space-y-3">
                <button
                  onClick={() => setIsResetMode(!isResetMode)}
                  className="text-sm text-primary-blue hover:underline"
                  data-testid="button-toggle-reset"
                >
                  {isResetMode ? "Back to Login" : "Forgot your password?"}
                </button>
              </div>
            </CardContent>
          </Card>

          {/* Information Cards */}
          <div className="mt-8 space-y-4">
            <Alert>
              <Crown className="h-4 w-4" />
              <AlertDescription>
                <strong>Tier 3 Featured Businesses:</strong> Your account was automatically created when you secured a featured listing spot. Check your email for login credentials.
              </AlertDescription>
            </Alert>

            <Card className="bg-blue-50 border-blue-200">
              <CardContent className="p-4">
                <h3 className="font-semibold text-dark-navy mb-2">Don't have an account?</h3>
                <p className="text-sm text-slate-custom mb-3">
                  Business accounts are automatically created when you subscribe to Tier 3 Featured listings (when spots are available).
                </p>
                <Link href="/list-business">
                  <Button variant="outline" className="w-full" data-testid="button-upgrade-to-featured">
                    <ArrowRight className="w-4 h-4 mr-2" />
                    Apply for Featured Listing
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>

          {/* Contact Support */}
          <div className="mt-8 text-center">
            <p className="text-sm text-slate-custom mb-2">
              Need help accessing your account?
            </p>
            <Button 
              variant="ghost" 
              className="text-primary-blue hover:text-blue-600" 
              data-testid="button-contact-support"
              onClick={() => {
                window.location.href = "mailto:support@nextupnearme.com?subject=Business Login Support Request";
              }}
            >
              Contact Support
            </Button>
          </div>
        </div>
      </section>

      <Footer />
      <ScrollToTop />
    </div>
  );
}