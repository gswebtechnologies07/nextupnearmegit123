import React from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { CheckCircle, Sparkles, Eye, TrendingUp, Star, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PaymentSuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  tierName: string;
  amount: string;
  businessId: string;
}

export default function PaymentSuccessModal({ 
  isOpen, 
  onClose, 
  tierName, 
  amount, 
  businessId 
}: PaymentSuccessModalProps) {
  const isFeatured = tierName === 'Featured';

  const handleViewBusiness = () => {
    window.open(`/business/${businessId}`, '_blank');
  };

  const handleAccessDashboard = async () => {
    if (isFeatured) {
      try {
        // Request auto-login token for Featured tier
        const response = await fetch('/api/business/generate-auto-login', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ businessId }),
        });
        
        const data = await response.json();
        
        if (response.ok && data.token) {
          // Redirect to dashboard with auto-login token using dedicated endpoint
          window.location.href = `/business/dashboard?auto_login=${data.token}`;
        } else {
          // Fallback to normal business login
          window.location.href = '/business/login';
        }
      } catch (error) {
        console.error('Auto-login failed:', error);
        // Fallback to normal business login
        window.location.href = '/business/login';
      }
    }
  };

  const handleGoHome = () => {
    onClose();
    window.location.href = '/';
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md w-full p-0 overflow-hidden border-0 bg-white shadow-2xl">
        {/* Animated Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 opacity-80" />
        
        {/* Success Confetti Effect */}
        <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden">
          <div className="absolute top-4 left-4 text-yellow-400 animate-bounce">
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="absolute top-6 right-6 text-emerald-400 animate-pulse">
            <Star className="w-3 h-3" />
          </div>
          <div className="absolute top-12 left-1/3 text-blue-400 animate-bounce delay-300">
            <Sparkles className="w-3 h-3" />
          </div>
          <div className="absolute top-8 right-1/4 text-purple-400 animate-pulse delay-500">
            <Star className="w-4 h-4" />
          </div>
        </div>

        <div className="relative z-10 p-8 text-center">
          {/* Success Icon */}
          <div className="mx-auto w-20 h-20 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center mb-6 shadow-lg animate-pulse">
            <CheckCircle className="w-12 h-12 text-white" />
          </div>

          {/* Success Message */}
          <h2 className="text-3xl font-bold text-gray-900 mb-3 leading-tight">
            🎉 Payment Successful!
          </h2>
          
          <div className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-semibold mb-4 ${
            isFeatured 
              ? 'bg-gradient-to-r from-yellow-400 to-amber-500 text-amber-900' 
              : 'bg-gradient-to-r from-blue-400 to-blue-500 text-blue-900'
          }`}>
            {isFeatured ? <Star className="w-4 h-4 mr-2" /> : <TrendingUp className="w-4 h-4 mr-2" />}
            {tierName} Listing - {amount}
          </div>

          <p className="text-lg text-gray-700 mb-6 leading-relaxed">
            {isFeatured 
              ? "Your business is now featured and will appear at the top of search results!"
              : "Your enhanced listing is now live with premium features!"
            }
          </p>

          {/* Benefits List */}
          <div className="bg-white/70 backdrop-blur-sm rounded-xl p-4 mb-6 text-left">
            <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
              <Sparkles className="w-4 h-4 mr-2 text-emerald-500" />
              What's Next:
            </h3>
            <ul className="space-y-2 text-sm text-gray-700">
              <li className="flex items-center">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-3 flex-shrink-0" />
                Your listing is now live and visible to customers
              </li>
              <li className="flex items-center">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-3 flex-shrink-0" />
                {isFeatured ? "Premium placement in all search results" : "Priority ranking above free listings"}
              </li>
              <li className="flex items-center">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-3 flex-shrink-0" />
                Confirmation email sent to your inbox
              </li>
              {isFeatured && (
                <li className="flex items-center">
                  <div className="w-2 h-2 bg-yellow-500 rounded-full mr-3 flex-shrink-0" />
                  Business dashboard access for analytics
                </li>
              )}
            </ul>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col gap-3">
            {isFeatured && (
              <Button 
                onClick={handleAccessDashboard}
                className="w-full bg-gradient-to-r from-yellow-500 to-amber-600 hover:from-yellow-600 hover:to-amber-700 text-white shadow-lg transition-all duration-200 transform hover:scale-105 font-semibold"
                data-testid="button-access-dashboard"
              >
                <ExternalLink className="w-4 h-4 mr-2" />
                Access Your Dashboard Now
              </Button>
            )}
            
            <div className="flex flex-col sm:flex-row gap-3">
              <Button 
                onClick={handleViewBusiness}
                className="flex-1 bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white shadow-lg transition-all duration-200 transform hover:scale-105"
                data-testid="button-view-business"
              >
                <Eye className="w-4 h-4 mr-2" />
                View Your Listing
                <ExternalLink className="w-3 h-3 ml-2" />
              </Button>
              
              <Button 
                onClick={handleGoHome}
                variant="outline"
                className="flex-1 border-gray-300 text-gray-700 hover:bg-gray-50 transition-all duration-200"
                data-testid="button-go-home"
              >
                Back to Home
              </Button>
            </div>
          </div>

          {/* Footer Note */}
          <p className="text-xs text-gray-500 mt-6 leading-relaxed">
            {isFeatured && "Your business dashboard login details will be emailed shortly. Click above for instant access! "}
            Need help? Contact us at hello@nextupnearme.com
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}