import { useQuery } from "@tanstack/react-query";
import { Users, Clock, Shield } from "lucide-react";

interface NewsletterStats {
  subscriber_count: number;
  send_frequency: string;
  spam_promise: string;
}

export default function NewsletterStatsDisplay() {
  const { data: stats, isLoading } = useQuery<NewsletterStats>({
    queryKey: ['/api/newsletter-stats'],
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
  });

  // Show placeholder while loading
  if (isLoading || !stats) {
    return (
      <div className="flex flex-wrap justify-center gap-6 text-sm text-gray-600 mb-12">
        <div className="flex items-center gap-2">
          <Users className="w-5 h-5 text-teal-600" />
          <span>4,200+ Subscribers</span>
        </div>
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-teal-600" />
          <span>Monthly on the 1st</span>
        </div>
        <div className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-teal-600" />
          <span>No Spam Promise</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap justify-center gap-6 text-sm text-gray-600 mb-12">
      <div className="flex items-center gap-2">
        <Users className="w-5 h-5 text-teal-600" />
        <span>{stats.subscriber_count.toLocaleString()}+ Subscribers</span>
      </div>
      <div className="flex items-center gap-2">
        <Clock className="w-5 h-5 text-teal-600" />
        <span>{stats.send_frequency}</span>
      </div>
      <div className="flex items-center gap-2">
        <Shield className="w-5 h-5 text-teal-600" />
        <span>{stats.spam_promise}</span>
      </div>
    </div>
  );
}