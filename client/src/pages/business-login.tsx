import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { Loader2, Eye, EyeOff, ArrowLeft, Lock, Mail } from "lucide-react";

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
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const loginMutation = useMutation({
    mutationFn: async (credentials: { email: string; password: string }) => {
      const response = await fetch("/api/business/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(credentials),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Login failed");
      }

      return response.json() as Promise<LoginResponse>;
    },
    onSuccess: (data) => {
      // Store token and business info
      localStorage.setItem("businessToken", data.token);
      localStorage.setItem("businessData", JSON.stringify(data.business));
      
      toast({
        title: "Login Successful",
        description: `Welcome back, ${data.business.name}!`,
      });

      // Redirect to dashboard
      setLocation("/business-dashboard");
    },
    onError: (error: Error) => {
      toast({
        title: "Login Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast({
        title: "Missing Information",
        description: "Please enter both email and password.",
        variant: "destructive",
      });
      return;
    }
    loginMutation.mutate({ email, password });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-green-50 flex items-center justify-center px-6 py-8">
      <div className="w-full max-w-[280px] mx-auto">
        <Card className="shadow-xl border-0">
          <CardHeader className="space-y-3 text-center pb-4">
            <div className="flex items-center justify-center mb-2">
              <div className="bg-[#00BFA6] text-white p-2.5 rounded-full shadow-lg">
                <Lock className="h-5 w-5" />
              </div>
            </div>
            <CardTitle className="text-xl font-bold">Business Login</CardTitle>
            <CardDescription className="text-sm">
              Access your Featured business dashboard
            </CardDescription>
          </CardHeader>
          <CardContent className="px-3 pb-3">
            {/* Test Credentials Box */}
            <div className="mb-3 p-2.5 bg-blue-50 border border-blue-200 rounded-md">
              <div className="flex items-start space-x-2">
                <div className="text-blue-600 mt-0.5">🔑</div>
                <div>
                  <p className="text-sm font-medium text-blue-900 mb-1">Test Credentials:</p>
                  <p className="text-sm text-blue-700">
                    Email: <span className="font-medium">test@example.com</span>
                  </p>
                  <p className="text-sm text-blue-700">
                    Password: <span className="font-medium">business123</span>
                  </p>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="space-y-2">
                <Label htmlFor="email">Business Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="Enter your business email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10"
                    data-testid="input-email"
                    required
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10 pr-10"
                    data-testid="input-password"
                    required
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
              </div>

              <Button
                type="submit"
                className="w-full bg-[#00BFA6] hover:bg-[#00A693] text-white font-medium transition-colors"
                disabled={loginMutation.isPending}
                data-testid="button-submit"
              >
                {loginMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Signing In...
                  </>
                ) : (
                  <>
                    <Lock className="mr-2 h-4 w-4" />
                    Sign In to Dashboard
                  </>
                )}
              </Button>
            </form>

            <div className="mt-4 text-center">
              <div className="text-sm text-gray-600 mb-4">
                <Link 
                  href="/business-password-reset" 
                  className="text-[#00BFA6] hover:text-[#00A693] hover:underline"
                  data-testid="link-password-reset"
                >
                  Forgot your password?
                </Link>
              </div>
              
              <div className="border-t border-gray-200 pt-4">
                <p className="text-sm text-gray-600 text-center mb-3">
                  Need help accessing your account? Contact support for assistance.
                </p>
                <Link 
                  href="/"
                  className="inline-flex items-center text-sm text-gray-600 hover:text-gray-800"
                  data-testid="link-home"
                >
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back to NextUpNearMe
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}