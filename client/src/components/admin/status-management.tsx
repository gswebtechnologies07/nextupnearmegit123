import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Calendar, Clock, Flag, Eye, Archive, Trash2, CheckCircle, XCircle, AlertTriangle, Crown } from "lucide-react";

const statusUpdateSchema = z.object({
  businessId: z.string().min(1),
  newStatus: z.string().min(1),
  reason: z.string().optional(),
  adminNotes: z.string().optional(),
});

type StatusUpdateData = z.infer<typeof statusUpdateSchema>;

const STATUS_COLORS = {
  draft: "bg-gray-100 text-gray-800",
  pending: "bg-yellow-100 text-yellow-800",
  under_review: "bg-blue-100 text-blue-800",
  approved: "bg-green-100 text-green-800",
  live: "bg-green-100 text-green-800",
  featured: "bg-purple-100 text-purple-800",
  sponsored: "bg-amber-100 text-amber-800",
  recently_opened: "bg-emerald-100 text-emerald-800",
  open_today: "bg-orange-100 text-orange-800",
  coming_soon: "bg-sky-100 text-sky-800",
  date_pending: "bg-slate-100 text-slate-800",
  duplicate_suspected: "bg-yellow-100 text-yellow-800",
  flagged: "bg-red-100 text-red-800",
  rejected: "bg-red-100 text-red-800",
  expired: "bg-gray-100 text-gray-800",
  archived: "bg-gray-100 text-gray-800",
  deleted: "bg-red-100 text-red-800"
};

const STATUS_ICONS = {
  draft: Clock,
  pending: Clock,
  under_review: Eye,
  approved: CheckCircle,
  live: CheckCircle,
  featured: Crown,
  sponsored: Badge,
  recently_opened: Calendar,
  open_today: Calendar,
  coming_soon: Calendar,
  date_pending: AlertTriangle,
  duplicate_suspected: Flag,
  flagged: Flag,
  rejected: XCircle,
  expired: Archive,
  archived: Archive,
  deleted: Trash2
};

interface Business {
  id: string;
  name: string;
  status: string;
  tier: string;
  city: string;
  category: string;
  openingDate?: string;
  submittedAt: string;
  lastStatusChange: string;
  statusHistory?: Array<{
    status: string;
    timestamp: string;
    reason?: string;
    adminId?: string;
  }>;
  flagCount: number;
  adminNotes?: string;
}

export default function StatusManagement() {
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedBusiness, setSelectedBusiness] = useState<Business | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: businesses = [], isLoading } = useQuery({
    queryKey: ['/api/admin/businesses', selectedStatus, searchTerm],
    queryFn: () => apiRequest('GET', `/api/admin/businesses?status=${selectedStatus}&search=${searchTerm}`).then(r => r.json())
  });

  const { data: statusStats = {} } = useQuery({
    queryKey: ['/api/admin/status-stats'],
    queryFn: () => apiRequest('GET', '/api/admin/status-stats').then(r => r.json())
  });

  const form = useForm<StatusUpdateData>({
    resolver: zodResolver(statusUpdateSchema),
    defaultValues: {
      businessId: "",
      newStatus: "",
      reason: "",
      adminNotes: "",
    },
  });

  const statusUpdateMutation = useMutation({
    mutationFn: (data: StatusUpdateData) =>
      apiRequest('POST', '/api/admin/update-status', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/businesses'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/status-stats'] });
      setSelectedBusiness(null);
      form.reset();
      toast({
        title: "Status Updated",
        description: "Business status has been successfully updated.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update business status.",
        variant: "destructive",
      });
    },
  });

  const bulkStatusMutation = useMutation({
    mutationFn: (data: { businessIds: string[], newStatus: string, reason?: string }) =>
      apiRequest('POST', '/api/admin/bulk-status-update', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/businesses'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/status-stats'] });
      toast({
        title: "Bulk Update Complete",
        description: "Selected businesses have been updated.",
      });
    },
  });

  const handleStatusUpdate = (data: StatusUpdateData) => {
    statusUpdateMutation.mutate(data);
  };

  const openStatusDialog = (business: Business) => {
    setSelectedBusiness(business);
    form.setValue("businessId", business.id);
  };

  return (
    <div className="space-y-6">
      {/* Status Overview Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {Object.entries(statusStats).map(([status, count]) => {
          const IconComponent = STATUS_ICONS[status as keyof typeof STATUS_ICONS] || AlertTriangle;
          return (
            <Card key={status} className="cursor-pointer hover:bg-gray-50 transition-colors" 
                  onClick={() => setSelectedStatus(status)}>
              <CardContent className="p-4">
                <div className="flex items-center space-x-2">
                  <IconComponent size={16} className="text-gray-600" />
                  <div>
                    <p className="text-2xl font-bold">{count as number}</p>
                    <p className="text-sm text-gray-600 capitalize">{status.replace('_', ' ')}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Business Status Management</CardTitle>
          <CardDescription>Monitor and update business listing statuses</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <Select value={selectedStatus} onValueChange={setSelectedStatus}>
              <SelectTrigger className="w-full sm:w-48" data-testid="select-status-filter">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="pending">Pending Review</SelectItem>
                <SelectItem value="under_review">Under Review</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="flagged">Flagged</SelectItem>
                <SelectItem value="duplicate_suspected">Duplicate Suspected</SelectItem>
                <SelectItem value="expired">Expired</SelectItem>
              </SelectContent>
            </Select>
            
            <Input
              placeholder="Search businesses..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1"
              data-testid="input-search-businesses"
            />
          </div>

          {/* Business List */}
          <div className="space-y-4">
            {isLoading ? (
              <div className="text-center py-8">Loading businesses...</div>
            ) : businesses.length === 0 ? (
              <div className="text-center py-8 text-gray-500">No businesses found</div>
            ) : (
              businesses.map((business: Business) => {
                const IconComponent = STATUS_ICONS[business.status as keyof typeof STATUS_ICONS] || AlertTriangle;
                return (
                  <Card key={business.id} className="border-l-4 border-l-blue-500">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <h3 className="font-semibold text-lg">{business.name}</h3>
                            <Badge className={STATUS_COLORS[business.status as keyof typeof STATUS_COLORS]}>
                              <IconComponent size={14} className="mr-1" />
                              {business.status.replace('_', ' ')}
                            </Badge>
                            {business.tier === 'tier3' && (
                              <Badge variant="outline" className="bg-purple-50">Featured</Badge>
                            )}
                          </div>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600">
                            <div>
                              <span className="font-medium">City:</span> {business.city}
                            </div>
                            <div>
                              <span className="font-medium">Category:</span> {business.category}
                            </div>
                            <div>
                              <span className="font-medium">Submitted:</span> {new Date(business.submittedAt).toLocaleDateString()}
                            </div>
                            <div>
                              <span className="font-medium">Last Updated:</span> {new Date(business.lastStatusChange).toLocaleDateString()}
                            </div>
                          </div>
                          {business.flagCount > 0 && (
                            <div className="mt-2">
                              <Badge variant="destructive">
                                <Flag size={12} className="mr-1" />
                                {business.flagCount} flag{business.flagCount !== 1 ? 's' : ''}
                              </Badge>
                            </div>
                          )}
                        </div>
                        <Button
                          onClick={() => openStatusDialog(business)}
                          variant="outline"
                          size="sm"
                          data-testid={`button-manage-${business.id}`}
                        >
                          Manage
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            )}
          </div>
        </CardContent>
      </Card>

      {/* Status Update Dialog */}
      <Dialog open={!!selectedBusiness} onOpenChange={() => setSelectedBusiness(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Update Business Status</DialogTitle>
            <DialogDescription>
              Change the status for {selectedBusiness?.name}
            </DialogDescription>
          </DialogHeader>
          
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleStatusUpdate)} className="space-y-4">
              <FormField
                control={form.control}
                name="newStatus"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>New Status</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-new-status">
                          <SelectValue placeholder="Select new status" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="pending">Pending Review</SelectItem>
                        <SelectItem value="under_review">Under Review</SelectItem>
                        <SelectItem value="approved">Approved</SelectItem>
                        <SelectItem value="live">Live</SelectItem>
                        <SelectItem value="featured">Featured</SelectItem>
                        <SelectItem value="flagged">Flagged</SelectItem>
                        <SelectItem value="rejected">Rejected</SelectItem>
                        <SelectItem value="expired">Expired</SelectItem>
                        <SelectItem value="archived">Archived</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="reason"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Reason (Optional)</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="Reason for status change..." 
                        {...field} 
                        data-testid="input-status-reason"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="adminNotes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Admin Notes (Internal)</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Internal notes..." 
                        {...field} 
                        data-testid="textarea-admin-notes"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <DialogFooter>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setSelectedBusiness(null)}
                  data-testid="button-cancel-status-update"
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={statusUpdateMutation.isPending}
                  data-testid="button-confirm-status-update"
                >
                  {statusUpdateMutation.isPending ? "Updating..." : "Update Status"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}