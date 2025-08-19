import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Heart, ExternalLink } from "lucide-react";
import { SiInstagram, SiFacebook, SiX, SiTiktok, SiLinkedin } from "react-icons/si";

interface FollowModalProps {
  isOpen: boolean;
  onClose: () => void;
  business: {
    id: string;
    name: string;
    location: string;
    socialMedia?: {
      instagram?: string;
      facebook?: string;
      twitter?: string;
      tiktok?: string;
      linkedin?: string;
    };
  };
}

export function FollowModal({ isOpen, onClose, business }: FollowModalProps) {
  const socialLinks = business.socialMedia;
  const hasSocialLinks = socialLinks && Object.values(socialLinks).some(link => link);

  const getSocialIcon = (platform: string) => {
    switch (platform) {
      case 'instagram': return <SiInstagram className="w-5 h-5" />;
      case 'facebook': return <SiFacebook className="w-5 h-5" />;
      case 'twitter': return <SiX className="w-5 h-5" />;
      case 'tiktok': return <SiTiktok className="w-5 h-5" />;
      case 'linkedin': return <SiLinkedin className="w-5 h-5" />;
      default: return <ExternalLink className="w-5 h-5" />;
    }
  };

  const getPlatformName = (platform: string) => {
    switch (platform) {
      case 'instagram': return 'Instagram';
      case 'facebook': return 'Facebook';
      case 'twitter': return 'X (Twitter)';
      case 'tiktok': return 'TikTok';
      case 'linkedin': return 'LinkedIn';
      default: return platform;
    }
  };

  const handleSocialClick = (url: string) => {
    // Ensure URL has protocol
    const fullUrl = url.startsWith('http') ? url : `https://${url}`;
    window.open(fullUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md" data-testid="follow-modal">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl font-bold">
            <Heart className="w-6 h-6 text-primary" />
            Follow {business.name}
          </DialogTitle>
          <p className="text-sm text-gray-600 mt-1">{business.location}</p>
        </DialogHeader>
        
        <div className="space-y-4 mt-4">
          {hasSocialLinks ? (
            <>
              <p className="text-sm text-gray-700 mb-4">
                Stay connected with {business.name} on social media:
              </p>
              
              <div className="space-y-3">
                {socialLinks && Object.entries(socialLinks).map(([platform, url]) => {
                  if (!url) return null;
                  
                  return (
                    <Button
                      key={platform}
                      variant="outline"
                      className="w-full justify-start gap-3 h-12 text-left"
                      onClick={() => handleSocialClick(url)}
                      data-testid={`social-${platform}`}
                    >
                      {getSocialIcon(platform)}
                      <div className="flex flex-col items-start">
                        <span className="font-medium">Follow on {getPlatformName(platform)}</span>
                        <span className="text-xs text-gray-500 truncate max-w-[200px]">
                          {url.replace(/^https?:\/\//, '')}
                        </span>
                      </div>
                      <ExternalLink className="w-4 h-4 ml-auto" />
                    </Button>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="text-center py-6">
              <Heart className="w-12 h-12 mx-auto text-gray-300 mb-3" />
              <p className="text-gray-600 mb-2">Social media links coming soon!</p>
              <p className="text-sm text-gray-500">
                {business.name} hasn't added their social media links yet.
              </p>
            </div>
          )}
          
          <div className="flex gap-2 mt-6">
            <Button 
              variant="outline" 
              onClick={onClose}
              className="flex-1"
              data-testid="button-close-follow"
            >
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}