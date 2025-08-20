import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff, KeyRound, AlertTriangle, CheckCircle } from "lucide-react";

const resetPasswordFormSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
});

type ResetPasswordFormValues = z.infer<typeof resetPasswordFormSchema>;

export default function AdminResetPassword() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [resetToken, setResetToken] = useState<string | null>(null);

  // Check for reset token in URL
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('token');
    if (token) {
      setResetToken(token);
      // In a real implementation, you would validate the token with the server here
    }
  }, []);

  const form = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordFormSchema),
    defaultValues: {
      email: "",
    },
  });

  const onSubmit = async (values: ResetPasswordFormValues) => {
    setIsLoading(true);
    
    try {
      const response = await fetch('/api/admin/reset-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(values),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setResetSent(true);
        toast({
          title: "Reset Email Sent",
          description: data.message,
        });
      } else {
        toast({
          title: "Reset Failed",
          description: data.message || "Failed to send reset email. Please try again.",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to send reset email. Please check your connection.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackToLogin = () => {
    setLocation('/admin');
  };

  if (resetToken) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white flex items-center justify-center px-4">
        <Card className="w-full max-w-md">
          <CardHeader className="space-y-4 text-center">
            <div className="mx-auto w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
              <AlertTriangle className="h-6 w-6 text-yellow-600" />
            </div>
            <div>
              <CardTitle className="text-2xl font-bold">Password Reset Token</CardTitle>
              <CardDescription>
                This is a demo environment
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                In a production environment, this page would allow you to set a new password using the secure token from your email.
                Since this is a demo, admin passwords are hardcoded.
              </AlertDescription>
            </Alert>
            
            <div className="space-y-4">
              <div className="text-sm text-muted-foreground">
                <p className="font-semibold mb-2">Current Admin Credentials:</p>
                <p>• Username: <code>admin</code> / Password: <code>admin123</code></p>
                <p>• Username: <code>nextupnearme</code> / Password: <code>NextUp2024!</code></p>
              </div>
              
              <Button 
                onClick={handleBackToLogin}
                className="w-full"
                data-testid="button-back-to-login"
              >
                Back to Admin Login
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white flex items-center justify-center px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-4 text-center">
          <div className="mx-auto w-12 h-12 bg-teal-100 rounded-full flex items-center justify-center">
            <KeyRound className="h-6 w-6 text-teal-600" />
          </div>
          <div>
            <CardTitle className="text-2xl font-bold">Reset Admin Password</CardTitle>
            <CardDescription>
              Enter your admin email to receive reset instructions
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          {resetSent ? (
            <div className="space-y-6">
              <div className="text-center">
                <div className="mx-auto w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-4">
                  <CheckCircle className="h-6 w-6 text-green-600" />
                </div>
                <h3 className="text-lg font-semibold text-green-700">Reset Email Sent!</h3>
                <p className="text-sm text-muted-foreground mt-2">
                  Check your email for password reset instructions.
                </p>
              </div>
              
              <Button 
                onClick={handleBackToLogin}
                variant="outline"
                className="w-full"
                data-testid="button-back-to-login"
              >
                Back to Login
              </Button>
            </div>
          ) : (
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Admin Email</FormLabel>
                      <FormControl>
                        <Input
                          type="email"
                          placeholder="admin@nextupnearme.com"
                          autoComplete="email"
                          data-testid="input-email"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="space-y-4">
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={isLoading}
                    data-testid="button-send-reset"
                  >
                    {isLoading ? "Sending..." : "Send Reset Email"}
                  </Button>
                  
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full"
                    onClick={handleBackToLogin}
                    data-testid="button-back-to-login"
                  >
                    Back to Login
                  </Button>
                </div>
              </form>
            </Form>
          )}

          <div className="mt-6 text-center">
            <p className="text-xs text-muted-foreground">
              Valid admin emails: admin@nextupnearme.com, hello@nextupnearme.com
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}