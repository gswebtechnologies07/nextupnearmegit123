import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  CheckCircle2, 
  ExternalLink, 
  Copy, 
  Send, 
  Search,
  Globe,
  Settings,
  Upload,
  AlertCircle,
  Info
} from "lucide-react";

interface BingStatus {
  bingVerified: boolean;
  indexNowEnabled: boolean;
  verificationFile: string | null;
  indexNowKeyFile: string | null;
}

export function BingSetup() {
  const { toast } = useToast();
  const [status, setStatus] = useState<BingStatus | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [urlsToSubmit, setUrlsToSubmit] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionResult, setSubmissionResult] = useState<any>(null);

  const loadStatus = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/bing/verification-status');
      if (response.ok) {
        const data = await response.json();
        setStatus(data);
      }
    } catch (error) {
      console.error('Failed to load Bing status:', error);
      toast({
        title: "Error",
        description: "Failed to load Bing verification status",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadStatus();
  }, []);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied",
      description: `${label} copied to clipboard`,
    });
  };

  const handleSubmitUrls = async () => {
    try {
      setIsSubmitting(true);
      setSubmissionResult(null);
      
      const urls = urlsToSubmit.split('\n').filter(url => url.trim()).map(url => url.trim());
      
      if (urls.length === 0) {
        toast({
          title: "Error",
          description: "Please enter at least one URL",
          variant: "destructive",
        });
        return;
      }

      if (urls.length > 100) {
        toast({
          title: "Error",
          description: "Maximum 100 URLs per submission",
          variant: "destructive",
        });
        return;
      }

      const response = await fetch('/api/admin/bing/submit-urls', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ urls }),
      });

      const result = await response.json();
      setSubmissionResult(result);

      if (result.success) {
        toast({
          title: "Success",
          description: `${urls.length} URLs submitted to Bing successfully`,
        });
        setUrlsToSubmit('');
      } else {
        toast({
          title: "Warning",
          description: result.message || "URL submission may not be fully configured",
          variant: "destructive",
        });
      }

    } catch (error) {
      console.error('Failed to submit URLs:', error);
      toast({
        title: "Error",
        description: "Failed to submit URLs to Bing",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const generateSampleUrls = () => {
    const sampleUrls = [
      `${window.location.origin}/`,
      `${window.location.origin}/about`,
      `${window.location.origin}/contact`,
      `${window.location.origin}/atlanta`,
      `${window.location.origin}/businesses`,
    ];
    setUrlsToSubmit(sampleUrls.join('\n'));
  };

  if (isLoading) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600 mx-auto"></div>
        <p className="mt-2 text-gray-600">Loading Bing setup...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Setup Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Bing Webmaster Tools Status
          </CardTitle>
          <CardDescription>
            Current verification and configuration status for Bing search engine
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center justify-between p-3 border rounded">
              <div>
                <p className="font-medium">Bing Verification</p>
                <p className="text-sm text-gray-600">Site verification file</p>
              </div>
              <Badge variant={status?.bingVerified ? "default" : "secondary"}>
                {status?.bingVerified ? (
                  <CheckCircle2 className="w-4 h-4 mr-1" />
                ) : (
                  <AlertCircle className="w-4 h-4 mr-1" />
                )}
                {status?.bingVerified ? 'Configured' : 'Not Set'}
              </Badge>
            </div>

            <div className="flex items-center justify-between p-3 border rounded">
              <div>
                <p className="font-medium">IndexNow Protocol</p>
                <p className="text-sm text-gray-600">Real-time indexing</p>
              </div>
              <Badge variant={status?.indexNowEnabled ? "default" : "secondary"}>
                {status?.indexNowEnabled ? (
                  <CheckCircle2 className="w-4 h-4 mr-1" />
                ) : (
                  <AlertCircle className="w-4 h-4 mr-1" />
                )}
                {status?.indexNowEnabled ? 'Enabled' : 'Not Set'}
              </Badge>
            </div>
          </div>

          {status?.verificationFile && (
            <div className="space-y-2">
              <Label>Bing Verification File URL</Label>
              <div className="flex items-center gap-2">
                <Input 
                  readOnly 
                  value={`${window.location.origin}${status.verificationFile}`}
                  className="font-mono text-sm"
                />
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => copyToClipboard(`${window.location.origin}${status.verificationFile}`, 'Verification URL')}
                >
                  <Copy className="w-4 h-4" />
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => window.open(`${window.location.origin}${status.verificationFile}`, '_blank')}
                >
                  <ExternalLink className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}

          {status?.indexNowKeyFile && (
            <div className="space-y-2">
              <Label>IndexNow Key File URL</Label>
              <div className="flex items-center gap-2">
                <Input 
                  readOnly 
                  value={`${window.location.origin}${status.indexNowKeyFile}`}
                  className="font-mono text-sm"
                />
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => copyToClipboard(`${window.location.origin}${status.indexNowKeyFile}`, 'IndexNow Key URL')}
                >
                  <Copy className="w-4 h-4" />
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => window.open(`${window.location.origin}${status.indexNowKeyFile}`, '_blank')}
                >
                  <ExternalLink className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Setup Instructions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Setup Instructions
          </CardTitle>
          <CardDescription>
            Follow these steps to complete Bing Webmaster Tools integration
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert>
            <Info className="h-4 w-4" />
            <AlertDescription>
              To complete Bing setup, you'll need to add environment variables in the Secrets tab:
              <code className="block mt-2 p-2 bg-gray-100 rounded text-sm">
                BING_VERIFICATION_CODE=your_bing_verification_code<br/>
                INDEXNOW_KEY=your_indexnow_api_key
              </code>
            </AlertDescription>
          </Alert>

          <div className="space-y-4">
            <div className="border-l-4 border-blue-500 pl-4">
              <h4 className="font-semibold">Step 1: Create Bing Webmaster Account</h4>
              <p className="text-sm text-gray-600 mt-1">
                Go to <a href="https://www.bing.com/webmasters" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">bing.com/webmasters</a> and sign up with Microsoft account
              </p>
            </div>

            <div className="border-l-4 border-blue-500 pl-4">
              <h4 className="font-semibold">Step 2: Add Your Website</h4>
              <p className="text-sm text-gray-600 mt-1">
                Add your domain and choose XML file verification method
              </p>
            </div>

            <div className="border-l-4 border-blue-500 pl-4">
              <h4 className="font-semibold">Step 3: Set Environment Variables</h4>
              <p className="text-sm text-gray-600 mt-1">
                Add BING_VERIFICATION_CODE and INDEXNOW_KEY to your Secrets tab
              </p>
            </div>

            <div className="border-l-4 border-blue-500 pl-4">
              <h4 className="font-semibold">Step 4: Verify in Bing Console</h4>
              <p className="text-sm text-gray-600 mt-1">
                Complete verification in Bing Webmaster Tools dashboard
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* URL Submission */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            Submit URLs to Bing
          </CardTitle>
          <CardDescription>
            Submit important pages for immediate indexing via IndexNow protocol
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="urls">URLs to Submit (one per line, max 100)</Label>
              <Button 
                variant="outline" 
                size="sm"
                onClick={generateSampleUrls}
              >
                Load Sample URLs
              </Button>
            </div>
            <Textarea
              id="urls"
              placeholder="https://nextupnearme.com/&#10;https://nextupnearme.com/about&#10;https://nextupnearme.com/atlanta"
              value={urlsToSubmit}
              onChange={(e) => setUrlsToSubmit(e.target.value)}
              rows={6}
              className="font-mono text-sm"
            />
          </div>

          <div className="flex gap-2">
            <Button 
              onClick={handleSubmitUrls}
              disabled={isSubmitting || !urlsToSubmit.trim()}
              className="bg-teal-600 hover:bg-teal-700"
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Submitting...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  Submit to Bing
                </>
              )}
            </Button>
          </div>

          {submissionResult && (
            <Alert variant={submissionResult.success ? "default" : "destructive"}>
              <AlertDescription>
                {submissionResult.message}
                {submissionResult.method && (
                  <span className="block mt-1 text-sm">
                    Method: {submissionResult.method}
                  </span>
                )}
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Benefits */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="h-5 w-5" />
            Why Bing Matters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="space-y-2">
              <p className="font-medium">Market Reach</p>
              <ul className="list-disc list-inside space-y-1 text-gray-600">
                <li>12+ billion searches per month</li>
                <li>Powers Yahoo, DuckDuckGo, ChatGPT</li>
                <li>5.85% US market share</li>
                <li>Higher-income demographic</li>
              </ul>
            </div>
            <div className="space-y-2">
              <p className="font-medium">SEO Benefits</p>
              <ul className="list-disc list-inside space-y-1 text-gray-600">
                <li>Less competitive rankings</li>
                <li>IndexNow for instant indexing</li>
                <li>Rich feature support</li>
                <li>Business-focused audience</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}