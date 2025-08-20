import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Users,
  Crown,
  Star,
  Mail,
  Calendar,
  Shield,
  Search,
  Filter,
  Plus,
  UserPlus,
} from 'lucide-react';

interface User {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  businessCount: number;
  tier3BusinessCount: number;
  hasLoginAccess: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  status: 'active' | 'suspended' | 'pending';
}

interface AdminUser {
  id: string;
  username: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  role: string;
  createdAt: string;
  isActive: boolean;
}

const adminCreationSchema = z.object({
  username: z.string().min(3, 'Username must be at least 3 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  role: z.enum(['content_moderator', 'revenue_manager', 'super_admin'], {
    required_error: 'Please select a role',
  }),
});

export default function UserManagement() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [tierFilter, setTierFilter] = useState<string>('all');
  const [isAdminCreateOpen, setIsAdminCreateOpen] = useState(false);

  // Admin creation form
  const adminForm = useForm<z.infer<typeof adminCreationSchema>>({
    resolver: zodResolver(adminCreationSchema),
    defaultValues: {
      username: '',
      email: '',
      password: '',
      firstName: '',
      lastName: '',
      role: 'content_moderator',
    },
  });

  // Fetch users
  const { data: users = [], isLoading } = useQuery<User[]>({
    queryKey: ['/api/admin/users', searchTerm, statusFilter, tierFilter],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (tierFilter !== 'all') params.append('tier', tierFilter);
      
      const response = await apiRequest('GET', `/api/admin/users?${params}`);
      return response.json();
    },
  });

  // Fetch admin accounts
  const { data: adminUsers = [], isLoading: adminLoading } = useQuery<AdminUser[]>({
    queryKey: ['/api/admin/admin-accounts'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/admin/admin-accounts');
      return response.json();
    },
  });

  // Toggle login access mutation
  const toggleLoginMutation = useMutation({
    mutationFn: async ({ userId, hasAccess }: { userId: string; hasAccess: boolean }) => {
      return apiRequest('POST', `/api/admin/users/${userId}/toggle-login`, { hasAccess });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
      toast({
        title: "Login Access Updated",
        description: "User login access has been updated successfully.",
      });
    },
  });

  // Update user status mutation
  const updateStatusMutation = useMutation({
    mutationFn: async ({ userId, status }: { userId: string; status: string }) => {
      return apiRequest('PUT', `/api/admin/users/${userId}/status`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
      toast({
        title: "User Status Updated",
        description: "User status has been updated successfully.",
      });
    },
  });

  // Create admin account mutation
  const createAdminMutation = useMutation({
    mutationFn: async (data: z.infer<typeof adminCreationSchema>) => {
      const response = await apiRequest('POST', '/api/admin/create-account', data);
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: 'Admin Account Created',
        description: `Successfully created admin account for ${adminForm.getValues('username')}`,
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/admin-accounts'] });
      adminForm.reset();
      setIsAdminCreateOpen(false);
    },
    onError: (error: any) => {
      toast({
        title: 'Failed to Create Admin Account',
        description: error.message || 'An error occurred while creating the admin account',
        variant: 'destructive',
      });
    },
  });

  const onSubmitAdmin = (data: z.infer<typeof adminCreationSchema>) => {
    createAdminMutation.mutate(data);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-green-100 text-green-800">Active</Badge>;
      case 'suspended':
        return <Badge className="bg-red-100 text-red-800">Suspended</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Never';
    return new Date(dateString).toLocaleDateString();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="user-management">
      {/* Header and Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            User Management ({users.length} users)
          </CardTitle>
          <div className="flex gap-4 mt-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search users by email or name..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                  data-testid="search-users"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40" data-testid="filter-status">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="suspended">Suspended</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
              </SelectContent>
            </Select>
            <Select value={tierFilter} onValueChange={setTierFilter}>
              <SelectTrigger className="w-40" data-testid="filter-tier">
                <SelectValue placeholder="Filter by tier" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Tiers</SelectItem>
                <SelectItem value="tier3">Tier 3 Owners</SelectItem>
                <SelectItem value="with-businesses">Has Businesses</SelectItem>
                <SelectItem value="no-businesses">No Businesses</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
      </Card>

      {/* Admin Accounts Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5" />
              Admin Accounts ({adminUsers.length})
            </div>
            <Dialog open={isAdminCreateOpen} onOpenChange={setIsAdminCreateOpen}>
              <DialogTrigger asChild>
                <Button data-testid="create-admin-account">
                  <UserPlus className="w-4 h-4 mr-2" />
                  Create Admin Account
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Create Admin Account</DialogTitle>
                  <DialogDescription>
                    Create a new admin account with specific role permissions.
                  </DialogDescription>
                </DialogHeader>
                <Form {...adminForm}>
                  <form onSubmit={adminForm.handleSubmit(onSubmitAdmin)} className="space-y-4">
                    <FormField
                      control={adminForm.control}
                      name="username"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Username</FormLabel>
                          <FormControl>
                            <Input placeholder="admin_username" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={adminForm.control}
                        name="firstName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>First Name</FormLabel>
                            <FormControl>
                              <Input placeholder="John" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={adminForm.control}
                        name="lastName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Last Name</FormLabel>
                            <FormControl>
                              <Input placeholder="Doe" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <FormField
                      control={adminForm.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email</FormLabel>
                          <FormControl>
                            <Input placeholder="admin@nextupnearme.com" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={adminForm.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Password</FormLabel>
                          <FormControl>
                            <Input type="password" placeholder="Strong password" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={adminForm.control}
                      name="role"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Admin Role</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select role" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="content_moderator">Content Moderator</SelectItem>
                              <SelectItem value="revenue_manager">Revenue Manager</SelectItem>
                              <SelectItem value="super_admin">Super Admin</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <DialogFooter>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setIsAdminCreateOpen(false)}
                      >
                        Cancel
                      </Button>
                      <Button
                        type="submit"
                        disabled={createAdminMutation.isPending}
                        data-testid="submit-admin-account"
                      >
                        {createAdminMutation.isPending ? (
                          <>
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                            Creating...
                          </>
                        ) : (
                          'Create Account'
                        )}
                      </Button>
                    </DialogFooter>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {adminLoading ? (
            <div className="flex items-center justify-center py-4">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-teal-600"></div>
            </div>
          ) : adminUsers.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Admin</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {adminUsers.map((admin) => (
                  <TableRow key={admin.id}>
                    <TableCell>
                      <div>
                        <div className="flex items-center gap-2">
                          <Shield className="w-4 h-4 text-teal-500" />
                          <span className="font-medium">{admin.username}</span>
                        </div>
                        <div className="text-sm text-gray-500">{admin.email}</div>
                        {(admin.firstName || admin.lastName) && (
                          <div className="text-xs text-gray-400 mt-1">
                            {admin.firstName} {admin.lastName}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge 
                        className={
                          admin.role === 'super_admin' ? 'bg-red-100 text-red-800' :
                          admin.role === 'revenue_manager' ? 'bg-green-100 text-green-800' :
                          'bg-blue-100 text-blue-800'
                        }
                      >
                        {admin.role.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm">{formatDate(admin.createdAt)}</span>
                    </TableCell>
                    <TableCell>
                      {admin.isActive ? (
                        <Badge className="bg-green-100 text-green-800">Active</Badge>
                      ) : (
                        <Badge className="bg-gray-100 text-gray-800">Inactive</Badge>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-6 text-gray-500">
              <Shield className="w-12 h-12 mx-auto mb-2 text-gray-400" />
              <p>No admin accounts found</p>
              <p className="text-sm">Create your first admin account to get started</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Business User Accounts Table */}
      <Card>
        <CardHeader>
          <CardTitle>Business User Accounts</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Businesses</TableHead>
                <TableHead>Login Access</TableHead>
                <TableHead>Last Login</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>
                    <div>
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4 text-gray-400" />
                        <span className="font-medium">{user.email}</span>
                        {user.tier3BusinessCount > 0 && (
                          <Crown className="w-4 h-4 text-yellow-500" />
                        )}
                      </div>
                      {(user.firstName || user.lastName) && (
                        <div className="text-sm text-gray-500 mt-1">
                          {user.firstName} {user.lastName}
                        </div>
                      )}
                      <div className="text-xs text-gray-400 mt-1">
                        <Calendar className="w-3 h-3 inline mr-1" />
                        Joined {formatDate(user.createdAt)}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <div className="text-sm">
                        {user.businessCount} total
                      </div>
                      {user.tier3BusinessCount > 0 && (
                        <Badge className="bg-yellow-100 text-yellow-800">
                          <Star className="w-3 h-3 mr-1" />
                          {user.tier3BusinessCount} Tier 3
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {user.hasLoginAccess ? (
                        <Badge className="bg-green-100 text-green-800">
                          <Shield className="w-3 h-3 mr-1" />
                          Enabled
                        </Badge>
                      ) : (
                        <Badge variant="outline">
                          Disabled
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm">{formatDate(user.lastLoginAt)}</span>
                  </TableCell>
                  <TableCell>
                    {getStatusBadge(user.status)}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => toggleLoginMutation.mutate({
                          userId: user.id,
                          hasAccess: !user.hasLoginAccess
                        })}
                        disabled={toggleLoginMutation.isPending}
                        data-testid={`toggle-login-${user.id}`}
                      >
                        <Shield className="w-3 h-3 mr-1" />
                        {user.hasLoginAccess ? 'Revoke' : 'Grant'}
                      </Button>
                      <Select
                        value={user.status}
                        onValueChange={(status) => updateStatusMutation.mutate({
                          userId: user.id,
                          status
                        })}
                      >
                        <SelectTrigger className="w-24" data-testid={`status-select-${user.id}`}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="active">Active</SelectItem>
                          <SelectItem value="suspended">Suspended</SelectItem>
                          <SelectItem value="pending">Pending</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {users.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <Users size={48} className="mx-auto mb-4 text-gray-400" />
              <p>No users found</p>
              <p className="text-sm mt-2">
                {searchTerm || statusFilter !== 'all' || tierFilter !== 'all' 
                  ? 'Try adjusting your filters'
                  : 'Users will appear here as they register for business accounts'
                }
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Business Login Access Info */}
      <Card className="border-blue-200 bg-blue-50">
        <CardHeader>
          <CardTitle className="text-blue-800 flex items-center gap-2">
            <Shield className="w-5 h-5" />
            Business Login Access Rules
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm text-blue-700">
            <p><strong>Automatic Access:</strong> Users with Tier 3 (Featured) businesses get login access automatically</p>
            <p><strong>Manual Control:</strong> You can grant or revoke login access for any user</p>
            <p><strong>Dashboard Access:</strong> Only users with login access can access their business dashboard</p>
            <p><strong>Account Creation:</strong> Login accounts are created automatically when users submit Tier 3 businesses</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}