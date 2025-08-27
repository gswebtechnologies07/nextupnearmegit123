import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, Building, MapPin, User, ArrowRight, X } from "lucide-react";
import type { DuplicateMatch } from "../../types/duplicate-detection";

interface DuplicateAlertDialogProps {
  isOpen: boolean;
  onClose: () => void;
  matches: DuplicateMatch[];
  confidence: 'high' | 'medium' | 'low';
  onAction: (action: 'claim_existing' | 'relocation' | 'expansion' | 'different_business') => void;
  onContinueAnyway: () => void;
}

export default function DuplicateAlertDialog({
  isOpen,
  onClose,
  matches,
  confidence,
  onAction,
  onContinueAnyway
}: DuplicateAlertDialogProps) {
  const [selectedAction, setSelectedAction] = useState<string | null>(null);

  const getConfidenceColor = (conf: string) => {
    switch (conf) {
      case 'high': return 'bg-red-100 text-red-800 border-red-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-blue-100 text-blue-800 border-blue-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const handleActionClick = (action: 'claim_existing' | 'relocation' | 'expansion' | 'different_business') => {
    onAction(action);
    onClose();
  };

  const topMatch = matches[0];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-[90vw] sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-yellow-100 rounded-full">
              <AlertTriangle className="h-6 w-6 text-yellow-600" />
            </div>
            <div>
              <DialogTitle className="text-xl font-bold">
                Potential Duplicate Detected
              </DialogTitle>
              <DialogDescription className="mt-1">
                We found a similar business that may already be listed on our platform.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {/* Confidence Badge */}
        <div className="flex items-center gap-2 mb-4">
          <span className="text-sm font-medium text-gray-600">Match Confidence:</span>
          <Badge className={`${getConfidenceColor(confidence)} font-medium`}>
            {confidence.toUpperCase()}
          </Badge>
        </div>

        {/* Existing Business Details */}
        {topMatch && (
          <Card className="mb-6 border-yellow-200 bg-yellow-50">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <Building className="h-5 w-5" />
                Existing Listing Found
              </CardTitle>
              <CardDescription>
                Similarity: {topMatch.similarity}% • Match Type: {topMatch.matchType}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="font-semibold text-gray-900">{topMatch.business.name}</p>
                <div className="flex items-center gap-1 text-sm text-gray-600 mt-1">
                  <MapPin className="h-4 w-4" />
                  <span>{topMatch.business.address}, {topMatch.business.city}, {topMatch.business.state}</span>
                </div>
                <p className="text-sm text-gray-600 mt-1">
                  Category: {topMatch.business.category}
                </p>
              </div>
              
              {topMatch.business.description && (
                <p className="text-sm text-gray-700 line-clamp-2">
                  {topMatch.business.description}
                </p>
              )}

              <div className="flex flex-wrap gap-1">
                {topMatch.reasons.map((reason, index) => (
                  <Badge key={index} variant="outline" className="text-xs">
                    {reason}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Action Options */}
        <div className="space-y-4">
          <h3 className="font-semibold text-gray-900">
            Is this your business, or what would you like to do?
          </h3>

          <div className="grid gap-3">
            <Button
              variant="outline"
              onClick={() => handleActionClick('claim_existing')}
              className="h-auto p-4 text-left justify-start hover:bg-green-50 hover:border-green-300"
            >
              <div className="flex items-center gap-3 w-full">
                <div className="p-2 bg-green-100 rounded-full">
                  <User className="h-4 w-4 text-green-600" />
                </div>
                <div className="flex-1">
                  <p className="font-medium">Yes, this is my business</p>
                  <p className="text-sm text-gray-600">Claim this existing listing</p>
                </div>
                <ArrowRight className="h-4 w-4 text-gray-400" />
              </div>
            </Button>

            <Button
              variant="outline"
              onClick={() => handleActionClick('relocation')}
              className="h-auto p-4 text-left justify-start hover:bg-blue-50 hover:border-blue-300"
            >
              <div className="flex items-center gap-3 w-full">
                <div className="p-2 bg-blue-100 rounded-full">
                  <MapPin className="h-4 w-4 text-blue-600" />
                </div>
                <div className="flex-1">
                  <p className="font-medium">I'm relocating/moving this business</p>
                  <p className="text-sm text-gray-600">Update the existing listing with new location</p>
                </div>
                <ArrowRight className="h-4 w-4 text-gray-400" />
              </div>
            </Button>

            <Button
              variant="outline"
              onClick={() => handleActionClick('expansion')}
              className="h-auto p-4 text-left justify-start hover:bg-purple-50 hover:border-purple-300"
            >
              <div className="flex items-center gap-3 w-full">
                <div className="p-2 bg-purple-100 rounded-full">
                  <Building className="h-4 w-4 text-purple-600" />
                </div>
                <div className="flex-1">
                  <p className="font-medium">I'm opening an additional location</p>
                  <p className="text-sm text-gray-600">Create a new listing for this expansion</p>
                </div>
                <ArrowRight className="h-4 w-4 text-gray-400" />
              </div>
            </Button>

            <Button
              variant="outline"
              onClick={() => handleActionClick('different_business')}
              className="h-auto p-4 text-left justify-start hover:bg-gray-50 hover:border-gray-300"
            >
              <div className="flex items-center gap-3 w-full">
                <div className="p-2 bg-gray-100 rounded-full">
                  <X className="h-4 w-4 text-gray-600" />
                </div>
                <div className="flex-1">
                  <p className="font-medium">No, this is a different business</p>
                  <p className="text-sm text-gray-600">Continue with my new listing</p>
                </div>
                <ArrowRight className="h-4 w-4 text-gray-400" />
              </div>
            </Button>
          </div>
        </div>

        {/* Additional Matches */}
        {matches.length > 1 && (
          <div className="mt-6 pt-4 border-t border-gray-200">
            <h4 className="text-sm font-medium text-gray-900 mb-3">
              Other Similar Listings ({matches.length - 1})
            </h4>
            <div className="space-y-2">
              {matches.slice(1, 3).map((match, index) => (
                <div key={index} className="p-3 bg-gray-50 rounded-lg text-sm">
                  <p className="font-medium">{match.business.name}</p>
                  <p className="text-gray-600">{match.business.address}</p>
                  <p className="text-xs text-gray-500">Similarity: {match.similarity}%</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="flex justify-between items-center pt-4 border-t border-gray-200">
          <p className="text-xs text-gray-500">
            Our duplicate detection helps maintain listing quality
          </p>
          <div className="flex gap-3">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button 
              variant="ghost" 
              onClick={onContinueAnyway}
              className="text-gray-600 hover:text-gray-800"
            >
              Continue Anyway
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}