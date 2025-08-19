import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle, XCircle, Flag, AlertTriangle } from "lucide-react";

const categoryApprovalSchema = z.object({
  businessId: z.string().min(1),
  categoryAction: z.enum(['approve', 'reject', 'flag']),
  adminNotes: z.string().optional(),
});

type CategoryApprovalData = z.infer<typeof categoryApprovalSchema>;

interface BusinessCategoryRequest {
  id: string;
  name: string;
  category: string;
  city: string;
  status: string;
  categoryFlagged: boolean;
  submittedAt: string;
  adminNotes?: string;
}

export default function CategoryManagement() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedBusiness, setSelectedBusiness] = useState<BusinessCategoryRequest | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: flaggedBusinesses = [], isLoading } = useQuery({
    queryKey: ['/api/admin/flagged-categories', searchTerm],
    queryFn: () => apiRequest('GET', `/api/admin/flagged-categories?search=${searchTerm}`).then(r => r.json())
  });

  const { data: categoryStats = {} } = useQuery({
    queryKey: ['/api/admin/category-stats'],
    queryFn: () => apiRequest('GET', '/api/admin/category-stats').then(r => r.json())
  });

  const form = useForm<CategoryApprovalData>({
    resolver: zodResolver(categoryApprovalSchema),
    defaultValues: {
      businessId: "",
      categoryAction: "approve",
      adminNotes: "",
    },
  });

  const categoryActionMutation = useMutation({
    mutationFn: (data: CategoryApprovalData) =>
      apiRequest('POST', '/api/admin/category-action', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/flagged-categories'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/category-stats'] });
      setSelectedBusiness(null);
      form.reset();
      toast({
        title: "Category Action Completed",
        description: "Category request has been processed.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to process category request.",
        variant: "destructive",
      });
    },
  });

  const handleCategoryAction = (data: CategoryApprovalData) => {
    categoryActionMutation.mutate(data);
  };

  const openActionDialog = (business: BusinessCategoryRequest) => {
    setSelectedBusiness(business);
    form.setValue("businessId", business.id);
  };

  return (
    <div className="space-y-6">
      {/* Category Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">{categoryStats.totalFlagged || 0}</div>
            <p className="text-sm text-gray-600">Flagged Categories</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">{categoryStats.newCategories || 0}</div>
            <p className="text-sm text-gray-600">New Categories</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">{categoryStats.approvedToday || 0}</div>
            <p className="text-sm text-gray-600">Approved Today</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">{categoryStats.rejectedToday || 0}</div>
            <p className="text-sm text-gray-600">Rejected Today</p>
          </CardContent>
        </Card>
      </div>

      {/* Category Management Interface */}
      <Card>
        <CardHeader>
          <CardTitle>Category Request Management</CardTitle>
          <CardDescription>Review and approve business category submissions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <Input
              placeholder="Search businesses or categories..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1"
              data-testid="input-search-categories"
            />
          </div>

          {/* Flagged Category List */}
          <div className="space-y-4">
            {isLoading ? (
              <div className="text-center py-8">Loading category requests...</div>
            ) : flaggedBusinesses.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <CheckCircle size={48} className="mx-auto mb-4 text-green-500" />
                <p>No pending category requests</p>
              </div>
            ) : (
              flaggedBusinesses.map((business: BusinessCategoryRequest) => (
                <Card key={business.id} className="border-l-4 border-l-orange-500">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <h3 className="font-semibold text-lg">{business.name}</h3>
                          <Badge className="bg-orange-100 text-orange-800">
                            <Flag size={14} className="mr-1" />
                            Category Flagged
                          </Badge>
                          <Badge variant="outline" className="bg-yellow-50">
                            {business.status}
                          </Badge>
                        </div>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600 mb-3">
                          <div>
                            <span className="font-medium">Category:</span> {business.category}
                          </div>
                          <div>
                            <span className="font-medium">City:</span> {business.city}
                          </div>
                          <div>
                            <span className="font-medium">Submitted:</span> {new Date(business.submittedAt).toLocaleDateString()}
                          </div>
                          <div>
                            <span className="font-medium">Status:</span> {business.status}
                          </div>
                        </div>

                        {business.adminNotes && (
                          <div className="p-2 bg-gray-50 rounded text-sm">
                            <span className="font-medium">Admin Notes:</span> {business.adminNotes}
                          </div>
                        )}
                      </div>
                      
                      <div className="flex space-x-2">
                        <Button
                          onClick={() => openActionDialog(business)}
                          variant="outline"
                          size="sm"
                          data-testid={`button-review-${business.id}`}
                        >
                          Review
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Category Action Dialog */}
      <Dialog open={!!selectedBusiness} onOpenChange={() => setSelectedBusiness(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Review Category Request</DialogTitle>
            <DialogDescription>
              Take action on the category for {selectedBusiness?.name}
            </DialogDescription>
          </DialogHeader>
          
          {selectedBusiness && (
            <div className="space-y-4">
              <div className="p-3 bg-gray-50 rounded">
                <div className="text-sm">
                  <div className="font-medium">Business:</div>
                  <div>{selectedBusiness.name}</div>
                </div>
                <div className="text-sm mt-2">
                  <div className="font-medium">Requested Category:</div>
                  <div className="text-orange-600 font-medium">{selectedBusiness.category}</div>
                </div>
              </div>
              
              <Form {...form}>
                <form onSubmit={form.handleSubmit(handleCategoryAction)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="categoryAction"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Action</FormLabel>
                        <div className="flex space-x-2">
                          <Button
                            type="button"
                            variant={field.value === 'approve' ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => field.onChange('approve')}
                            data-testid="button-approve-category"
                          >
                            <CheckCircle size={14} className="mr-1" />
                            Approve
                          </Button>
                          <Button
                            type="button"
                            variant={field.value === 'reject' ? 'destructive' : 'outline'}
                            size="sm"
                            onClick={() => field.onChange('reject')}
                            data-testid="button-reject-category"
                          >
                            <XCircle size={14} className="mr-1" />
                            Reject
                          </Button>
                          <Button
                            type="button"
                            variant={field.value === 'flag' ? 'secondary' : 'outline'}
                            size="sm"
                            onClick={() => field.onChange('flag')}
                            data-testid="button-flag-category"
                          >
                            <AlertTriangle size={14} className="mr-1" />
                            Flag for Review
                          </Button>
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="adminNotes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Admin Notes</FormLabel>
                        <FormControl>
                          <textarea 
                            placeholder="Add notes about this decision..." 
                            {...field} 
                            className="w-full min-h-[80px] p-2 border rounded-md text-sm"
                            data-testid="textarea-category-notes"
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
                      data-testid="button-cancel-category-action"
                    >
                      Cancel
                    </Button>
                    <Button 
                      type="submit" 
                      disabled={categoryActionMutation.isPending}
                      data-testid="button-submit-category-action"
                    >
                      {categoryActionMutation.isPending ? "Processing..." : "Submit Action"}
                    </Button>
                  </DialogFooter>
                </form>
              </Form>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}