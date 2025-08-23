import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Mail, MessageSquare, Share2 } from 'lucide-react';
import { FaFacebook, FaTwitter, FaLinkedin, FaWhatsapp } from 'react-icons/fa';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  business: {
    id: string;
    name: string;
    description?: string | null;
    city?: string;
    state?: string;
    location?: string;
  };
}

export default function ShareModal({ isOpen, onClose, business }: ShareModalProps) {
  const shareUrl = `${window.location.origin}/business/${business.id}`;
  const businessLocation = business.location || (business.city && business.state ? `${business.city}, ${business.state}` : 'NextUpNearMe');
  const businessDescription = business.description || 'A great local business';
  const shareText = `Check out ${business.name} in ${businessLocation}: ${businessDescription}`;

  const handleEmailShare = () => {
    const subject = encodeURIComponent(`${business.name} - New Business on NextUpNearMe`);
    const body = encodeURIComponent(`${shareText}\n\nView more details: ${shareUrl}`);
    console.log('Opening email share with subject:', subject);
    window.open(`mailto:?subject=${subject}&body=${body}`);
  };

  const handleTextShare = async () => {
    console.log('Text share clicked');
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${business.name} - New Business`,
          text: shareText,
          url: shareUrl,
        });
        console.log('Native share completed');
      } catch (error) {
        console.log('Native share cancelled or error:', error);
      }
    } else {
      // Fallback to WhatsApp for text sharing
      const text = encodeURIComponent(`${shareText} ${shareUrl}`);
      console.log('Opening WhatsApp fallback');
      window.open(`https://wa.me/?text=${text}`, '_blank');
    }
  };

  const handleSocialShare = (platform: string) => {
    const encodedUrl = encodeURIComponent(shareUrl);
    const encodedText = encodeURIComponent(shareText);
    
    const urls = {
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      twitter: `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
      whatsapp: `https://wa.me/?text=${encodedText} ${encodedUrl}`
    };

    console.log(`Opening ${platform} share:`, urls[platform as keyof typeof urls]);
    window.open(urls[platform as keyof typeof urls], '_blank', 'width=600,height=400');
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl).then(() => {
      // Create the "Link copied!" notification that appears in the screenshot
      const notification = document.createElement('div');
      notification.style.cssText = `
        position: fixed;
        top: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: white;
        padding: 16px 24px;
        border-radius: 12px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 10000;
        border: 1px solid #e5e7eb;
        font-family: system-ui, -apple-system, sans-serif;
      `;
      notification.innerHTML = `
        <div style="font-weight: 600; color: #111827; margin-bottom: 4px;">Link copied!</div>
        <div style="color: #6b7280; font-size: 14px;">Share this listing with friends.</div>
      `;
      
      document.body.appendChild(notification);
      
      // Auto remove after 3 seconds
      setTimeout(() => {
        if (document.body.contains(notification)) {
          document.body.removeChild(notification);
        }
      }, 3000);
      
      onClose();
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            Share {business.name}
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            Share this business with your friends and family.
          </p>

          {/* Email Share */}
          <Button
            onClick={handleEmailShare}
            className="w-full justify-start h-12 text-left bg-gray-100 hover:bg-gray-200 border-gray-300"
            variant="outline"
            data-testid="share-email"
          >
            <Mail className="mr-3 h-5 w-5" />
            Share via Email
          </Button>

          {/* Text/SMS Share */}
          <Button
            onClick={handleTextShare}
            className="w-full justify-start h-12 text-left bg-gray-100 hover:bg-gray-200 border-gray-300"
            variant="outline"
            data-testid="share-text"
          >
            <MessageSquare className="mr-3 h-5 w-5" />
            Share via Text
          </Button>

          {/* Social Media Options */}
          <div className="space-y-2">
            <p className="text-sm font-medium text-gray-700">Social Media</p>
            <div className="grid grid-cols-2 gap-3">
              <Button
                onClick={() => handleSocialShare('facebook')}
                className="justify-start h-12 bg-blue-600 hover:bg-blue-700 text-white"
                data-testid="share-facebook"
              >
                <FaFacebook className="mr-3 h-5 w-5" />
                Facebook
              </Button>
              
              <Button
                onClick={() => handleSocialShare('twitter')}
                className="justify-start h-12 bg-black hover:bg-gray-800 text-white"
                data-testid="share-twitter"
              >
                <FaTwitter className="mr-3 h-5 w-5" />
                Twitter
              </Button>
              
              <Button
                onClick={() => handleSocialShare('linkedin')}
                className="justify-start h-12 bg-blue-700 hover:bg-blue-800 text-white"
                data-testid="share-linkedin"
              >
                <FaLinkedin className="mr-3 h-5 w-5" />
                LinkedIn
              </Button>
              
              <Button
                onClick={() => handleSocialShare('whatsapp')}
                className="justify-start h-12 bg-green-600 hover:bg-green-700 text-white"
                data-testid="share-whatsapp"
              >
                <FaWhatsapp className="mr-3 h-5 w-5" />
                WhatsApp
              </Button>
            </div>
          </div>
          
          {/* Copy Link Section */}
          <div className="pt-3 border-t border-gray-200">
            <Button
              onClick={handleCopyLink}
              className="w-full justify-start h-12 bg-teal-50 hover:bg-teal-100 text-teal-700 border-teal-200"
              variant="outline"
              data-testid="share-copy-link"
            >
              <Share2 className="mr-3 h-5 w-5" />
              Copy Link
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}