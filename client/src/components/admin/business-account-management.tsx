import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { 
  Eye, 
  EyeOff, 
  Edit, 
  Trash2, 
  Key, 
  Building, 
  Mail, 
  Phone, 
  Globe, 
  Calendar, 
  DollarSign,
  Crown,
  Star,
  AlertTriangle,
  RefreshCw,
  Plus,
  Search,
  Filter
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";

interface BusinessAccount {
  id: string;
  name: string;
  email: string;
  tier: "free" | "tier2" | "tier3";
  status: string;
  city: string;
  state: string;
  category: string;
  submittedAt: string;
  openingDate: string | null;
  hasLoginAccess: boolean;
  loginCredentials?: {
    email: string;
    password: string;
    lastLogin: string | null;
  };
  phone?: string;
  website?: string;
  flagCount: number;
  views: number;
  clicks: number;
}

export default function BusinessAccountManagement() {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [tierFilter, setTierFilter] = useState("");
  const [selectedAccount, setSelectedAccount] = useState<BusinessAccount | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [passwordResetDialogOpen, setPasswordResetDialogOpen] = useState(false);

  // Fetch all business accounts
  const { data: accounts, isLoading } = useQuery({
    queryKey: ["/api/admin/business-accounts"],
    staleTime: 30000,
  });

  // Create login access mutation
  const createLoginMutation = useMutation({
    mutationFn: async (businessId: string) => {
      return apiRequest("POST", `/api/admin/business-accounts/${businessId}/create-login`);
    },
    onSuccess: () => {
      toast({
        title: "Login Access Created",
        description: "Business dashboard access has been created successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/business-accounts"] });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Remove login access mutation
  const removeLoginMutation = useMutation({
    mutationFn: async (businessId: string) => {
      return apiRequest("DELETE", `/api/admin/business-accounts/${businessId}/login-access`);
    },
    onSuccess: () => {
      toast({
        title: "Login Access Removed",
        description: "Business dashboard access has been revoked.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/business-accounts"] });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Reset password mutation
  const resetPasswordMutation = useMutation({
    mutationFn: async (businessId: string) => {
      return apiRequest("POST", `/api/admin/business-accounts/${businessId}/reset-password`);
    },
    onSuccess: (data: any) => {
      toast({
        title: "Password Reset",
        description: `New password: ${data.newPassword}`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/business-accounts"] });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Update account mutation
  const updateAccountMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string, data: any }) => {
      return apiRequest("PATCH", `/api/admin/business-accounts/${id}`, data);
    },
    onSuccess: () => {
      toast({
        title: "Account Updated",
        description: "Business account has been updated successfully.",
      });
      setEditDialogOpen(false);
      setSelectedAccount(null);
      queryClient.invalidateQueries({ queryKey: ["/api/admin/business-accounts"] });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Delete account mutation
  const deleteAccountMutation = useMutation({
    mutationFn: async (businessId: string) => {
      return apiRequest("DELETE", `/api/admin/business-accounts/${businessId}`);
    },
    onSuccess: () => {
      toast({
        title: "Account Deleted",
        description: "Business account has been permanently deleted.",
      });
      setDeleteDialogOpen(false);
      setSelectedAccount(null);
      queryClient.invalidateQueries({ queryKey: ["/api/admin/business-accounts"] });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Filter accounts based on search and filters
  const filteredAccounts = (accounts as BusinessAccount[] || []).filter((account: BusinessAccount) => {
    const matchesSearch = account.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         account.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         account.city.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = !statusFilter || statusFilter === "all" || account.status === statusFilter;
    const matchesTier = !tierFilter || tierFilter === "all" || account.tier === tierFilter;
    return matchesSearch && matchesStatus && matchesTier;
  }) || [];

  const getTierBadge = (tier: string) => {
    switch (tier) {
      case "tier3":
        return <Badge className="bg-yellow-100 text-yellow-800"><Crown className="w-3 h-3 mr-1" />Featured</Badge>;
      case "tier2":
        return <Badge className="bg-blue-100 text-blue-800"><Star className="w-3 h-3 mr-1" />Enhanced</Badge>;
      default:
        return <Badge variant="outline">Free</Badge>;
    }
  };

  const getStatusBadge = (status: string) => {
    const statusColors: Record<string, string> = {
      approved: "bg-green-100 text-green-800",
      pending: "bg-yellow-100 text-yellow-800",
      rejected: "bg-red-100 text-red-800",
      featured: "bg-purple-100 text-purple-800",
      expired: "bg-gray-100 text-gray-800",
    };
    return <Badge className={statusColors[status] || "bg-gray-100 text-gray-800"}>{status}</Badge>;
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center space-x-4">
          <RefreshCw className="w-5 h-5 animate-spin" />
          <span>Loading business accounts...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-dark-navy">Business Account Management</h3>
          <p className="text-sm text-slate-custom">Manage all business accounts and login credentials</p>
        </div>
        <Badge className="bg-blue-100 text-blue-800">
          {filteredAccounts.length} Accounts
        </Badge>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
              <Input
                placeholder="Search by name, email, or city..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
                data-testid="input-search-accounts"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger data-testid="select-status-filter">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Filter by Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="featured">Featured</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
                <SelectItem value="expired">Expired</SelectItem>
              </SelectContent>
            </Select>
            <Select value={tierFilter} onValueChange={setTierFilter}>
              <SelectTrigger data-testid="select-tier-filter">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Filter by Tier" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Tiers</SelectItem>
                <SelectItem value="free">Free</SelectItem>
                <SelectItem value="tier2">Enhanced ($9.99)</SelectItem>
                <SelectItem value="tier3">Featured ($29.99)</SelectItem>
              </SelectContent>
            </Select>
            <Button
              onClick={() => {
                setSearchTerm("");
                setStatusFilter("all");
                setTierFilter("all");
              }}
              variant="outline"
              data-testid="button-clear-filters"
            >
              Clear Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Accounts Table */}
      <Card>
        <CardHeader>
          <CardTitle>Business Accounts ({filteredAccounts.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Business</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Tier</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Login Access</TableHead>
                  <TableHead>Performance</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAccounts.map((account: BusinessAccount) => (
                  <TableRow key={account.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{account.name}</div>
                        <div className="text-sm text-slate-custom">{account.category}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex items-center text-sm">
                          <Mail className="w-3 h-3 mr-1" />
                          {account.email}
                        </div>
                        {account.phone && (
                          <div className="flex items-center text-sm text-slate-custom">
                            <Phone className="w-3 h-3 mr-1" />
                            {account.phone}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        {account.city}, {account.state}
                      </div>
                    </TableCell>
                    <TableCell>{getTierBadge(account.tier)}</TableCell>
                    <TableCell>{getStatusBadge(account.status)}</TableCell>
                    <TableCell>
                      <div className="space-y-2">
                        {account.hasLoginAccess ? (
                          <div>
                            <Badge className="bg-green-100 text-green-800">Active</Badge>
                            {account.tier === "tier3" && (
                              <div className="text-xs text-slate-custom mt-1">
                                Last login: {account.loginCredentials?.lastLogin ? 
                                  new Date(account.loginCredentials.lastLogin).toLocaleDateString() : 
                                  "Never"
                                }
                              </div>
                            )}
                          </div>
                        ) : (
                          <Badge variant="outline">No Access</Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm space-y-1">
                        <div>{account.views} views</div>
                        <div className="text-slate-custom">{account.clicks} clicks</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setSelectedAccount(account);
                            setEditDialogOpen(true);
                          }}
                          data-testid={`button-edit-${account.id}`}
                        >
                          <Edit className="w-3 h-3" />
                        </Button>
                        
                        {account.tier === "tier3" && (
                          <>
                            {!account.hasLoginAccess ? (
                              <Button
                                size="sm"
                                onClick={() => createLoginMutation.mutate(account.id)}
                                disabled={createLoginMutation.isPending}
                                data-testid={`button-create-login-${account.id}`}
                              >
                                <Key className="w-3 h-3" />
                              </Button>
                            ) : (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setSelectedAccount(account);
                                  setPasswordResetDialogOpen(true);
                                }}
                                data-testid={`button-reset-password-${account.id}`}
                              >
                                <Key className="w-3 h-3" />
                              </Button>
                            )}
                          </>
                        )}

                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => {
                            setSelectedAccount(account);
                            setDeleteDialogOpen(true);
                          }}
                          data-testid={`button-delete-${account.id}`}
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Edit Account Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Business Account</DialogTitle>
            <DialogDescription>
              Update business information and settings
            </DialogDescription>
          </DialogHeader>
          {selectedAccount && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit-name">Business Name</Label>
                  <Input
                    id="edit-name"
                    defaultValue={selectedAccount.name}
                    data-testid="input-edit-name"
                  />
                </div>
                <div>
                  <Label htmlFor="edit-email">Email</Label>
                  <Input
                    id="edit-email"
                    type="email"
                    defaultValue={selectedAccount.email}
                    data-testid="input-edit-email"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit-tier">Tier</Label>
                  <Select defaultValue={selectedAccount.tier}>
                    <SelectTrigger id="edit-tier" data-testid="select-edit-tier">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="free">Free</SelectItem>
                      <SelectItem value="tier2">Enhanced ($9.99)</SelectItem>
                      <SelectItem value="tier3">Featured ($29.99)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="edit-status">Status</Label>
                  <Select defaultValue={selectedAccount.status}>
                    <SelectTrigger id="edit-status" data-testid="select-edit-status">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="approved">Approved</SelectItem>
                      <SelectItem value="featured">Featured</SelectItem>
                      <SelectItem value="rejected">Rejected</SelectItem>
                      <SelectItem value="expired">Expired</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label htmlFor="edit-notes">Admin Notes</Label>
                <Textarea
                  id="edit-notes"
                  placeholder="Add internal notes about this account..."
                  data-testid="textarea-edit-notes"
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (selectedAccount) {
                  updateAccountMutation.mutate({
                    id: selectedAccount.id,
                    data: {
                      // Get updated values from form
                    }
                  });
                }
              }}
              disabled={updateAccountMutation.isPending}
              data-testid="button-save-account"
            >
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Password Reset Dialog */}
      <Dialog open={passwordResetDialogOpen} onOpenChange={setPasswordResetDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reset Login Password</DialogTitle>
            <DialogDescription>
              Generate a new password for {selectedAccount?.name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-medium text-yellow-800">Important</p>
                  <p className="text-sm text-yellow-700">
                    This will generate a new random password and invalidate the current one.
                    Make sure to share the new credentials with the business owner.
                  </p>
                </div>
              </div>
            </div>
            {selectedAccount?.loginCredentials && (
              <div className="space-y-2">
                <Label>Current Login Email</Label>
                <Input
                  value={selectedAccount.loginCredentials.email}
                  readOnly
                  className="bg-gray-50"
                />
                <Label>Current Password</Label>
                <div className="relative">
                  <Input
                    type={showPassword ? "text" : "password"}
                    value={selectedAccount.loginCredentials.password}
                    readOnly
                    className="bg-gray-50 pr-10"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </Button>
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPasswordResetDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (selectedAccount) {
                  resetPasswordMutation.mutate(selectedAccount.id);
                  setPasswordResetDialogOpen(false);
                }
              }}
              disabled={resetPasswordMutation.isPending}
              data-testid="button-confirm-reset"
            >
              Reset Password
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Account Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Business Account</DialogTitle>
            <DialogDescription>
              Are you sure you want to permanently delete {selectedAccount?.name}?
            </DialogDescription>
          </DialogHeader>
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-start space-x-3">
              <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5" />
              <div className="space-y-1">
                <p className="font-medium text-red-800">Warning: This action cannot be undone</p>
                <p className="text-sm text-red-700">
                  This will permanently delete the business account, all associated data, 
                  login credentials, photos, and remove the listing from the platform.
                </p>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (selectedAccount) {
                  deleteAccountMutation.mutate(selectedAccount.id);
                }
              }}
              disabled={deleteAccountMutation.isPending}
              data-testid="button-confirm-delete"
            >
              Delete Account
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}