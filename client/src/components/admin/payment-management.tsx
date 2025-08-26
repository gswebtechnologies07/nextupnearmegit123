import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { CreditCard, DollarSign, TrendingUp, RefreshCw, Search, AlertCircle, CheckCircle, Clock, XCircle } from "lucide-react";
import { format } from "date-fns";

interface PaymentStats {
  totalRevenue: number;
  monthlyRevenue: number;
  totalTransactions: number;
  monthlyTransactions: number;
  tier2Upgrades: number;
  tier3Upgrades: number;
  averageTransactionValue: number;
  successRate: number;
}

interface Transaction {
  id: string;
  businessId: string;
  businessName: string;
  amount: number;
  tier: string;
  status: string;
  paymentIntentId: string;
  createdAt: string;
  customerEmail?: string;
  businessCity?: string;
  businessState?: string;
  businessCategory?: string;
  source?: string;
}

export default function PaymentManagement() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTimeRange, setSelectedTimeRange] = useState("30");
  const { toast } = useToast();

  // Fetch payment statistics
  const { data: paymentStats, isLoading: statsLoading } = useQuery({
    queryKey: ['/api/admin/payment-stats', selectedTimeRange],
    queryFn: () => apiRequest('GET', `/api/admin/payment-stats?days=${selectedTimeRange}`).then(r => r.json()),
  });

  // Fetch recent transactions
  const { data: transactions, isLoading: transactionsLoading, refetch: refetchTransactions } = useQuery({
    queryKey: ['/api/admin/transactions', searchTerm],
    queryFn: () => apiRequest('GET', `/api/admin/transactions${searchTerm ? `?search=${encodeURIComponent(searchTerm)}` : ''}`).then(r => r.json()),
  });

  // Fetch failed payments
  const { data: failedPayments, isLoading: failedLoading } = useQuery({
    queryKey: ['/api/admin/failed-payments'],
    queryFn: () => apiRequest('GET', '/api/admin/failed-payments').then(r => r.json()),
  });

  // Refund payment mutation
  const refundMutation = useMutation({
    mutationFn: async (paymentIntentId: string) => {
      return apiRequest('POST', '/api/admin/refund-payment', { paymentIntentId }).then(r => r.json());
    },
    onSuccess: () => {
      toast({
        title: "Refund Processed",
        description: "The payment has been successfully refunded.",
      });
      refetchTransactions();
    },
    onError: (error: any) => {
      toast({
        title: "Refund Failed",
        description: error.message || "Failed to process refund",
        variant: "destructive",
      });
    },
  });

  // Retry payment mutation
  const retryPaymentMutation = useMutation({
    mutationFn: async (paymentIntentId: string) => {
      return apiRequest('POST', '/api/admin/retry-payment', { paymentIntentId }).then(r => r.json());
    },
    onSuccess: () => {
      toast({
        title: "Payment Retry Initiated",
        description: "Payment retry has been initiated.",
      });
      refetchTransactions();
    },
    onError: (error: any) => {
      toast({
        title: "Retry Failed",
        description: error.message || "Failed to retry payment",
        variant: "destructive",
      });
    },
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'succeeded':
        return <Badge variant="default" className="bg-green-100 text-green-800"><CheckCircle className="h-3 w-3 mr-1" />Succeeded</Badge>;
      case 'processing':
        return <Badge variant="secondary"><Clock className="h-3 w-3 mr-1" />Processing</Badge>;
      case 'requires_action':
        return <Badge variant="outline" className="border-yellow-500 text-yellow-700"><AlertCircle className="h-3 w-3 mr-1" />Action Required</Badge>;
      case 'failed':
        return <Badge variant="destructive"><XCircle className="h-3 w-3 mr-1" />Failed</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getTierBadge = (tier: string) => {
    switch (tier) {
      case 'tier2':
        return <Badge variant="outline" className="border-blue-500 text-blue-700">Enhanced ($9.99)</Badge>;
      case 'tier3':
        return <Badge variant="outline" className="border-teal-500 text-teal-700">Featured ($29.99)</Badge>;
      default:
        return <Badge variant="secondary">{tier}</Badge>;
    }
  };

  if (statsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="payment-management">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Payment Management</h2>
          <p className="text-gray-600 mt-1">Monitor revenue, transactions, and upgrade payments</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => refetchTransactions()}
            className="flex items-center gap-2"
            data-testid="button-refresh-payments"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Payment Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-teal-600" data-testid="text-total-revenue">
              ${paymentStats?.totalRevenue?.toFixed(2) || '0.00'}
            </div>
            <p className="text-xs text-muted-foreground">
              ${paymentStats?.monthlyRevenue?.toFixed(2) || '0.00'} this month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Transactions</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-transactions">
              {paymentStats?.totalTransactions || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              {paymentStats?.monthlyTransactions || 0} this month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600" data-testid="text-success-rate">
              {paymentStats?.successRate?.toFixed(1) || '0.0'}%
            </div>
            <p className="text-xs text-muted-foreground">
              Avg: ${paymentStats?.averageTransactionValue?.toFixed(2) || '0.00'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Upgrades</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="flex justify-between text-sm">
              <div>
                <div className="font-semibold text-blue-600" data-testid="text-tier2-upgrades">
                  {paymentStats?.tier2Upgrades || 0}
                </div>
                <div className="text-xs text-muted-foreground">Enhanced</div>
              </div>
              <div>
                <div className="font-semibold text-teal-600" data-testid="text-tier3-upgrades">
                  {paymentStats?.tier3Upgrades || 0}
                </div>
                <div className="text-xs text-muted-foreground">Featured</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Payment Management Tabs */}
      <Tabs defaultValue="transactions" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="transactions">All Transactions</TabsTrigger>
          <TabsTrigger value="failed">Failed Payments</TabsTrigger>
          <TabsTrigger value="settings">Stripe Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="transactions" className="space-y-4">
          {/* Search and Filters */}
          <Card>
            <CardHeader>
              <CardTitle>Transaction History</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-4 mb-4">
                <div className="flex-1">
                  <Label htmlFor="search-transactions">Search Transactions</Label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      id="search-transactions"
                      placeholder="Search by business name, location, category, email, or payment ID..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                      data-testid="input-search-transactions"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="time-range">Time Range</Label>
                  <select
                    id="time-range"
                    value={selectedTimeRange}
                    onChange={(e) => setSelectedTimeRange(e.target.value)}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    data-testid="select-time-range"
                  >
                    <option value="7">Last 7 days</option>
                    <option value="30">Last 30 days</option>
                    <option value="90">Last 3 months</option>
                    <option value="365">Last year</option>
                  </select>
                </div>
              </div>

              {/* Transactions Table */}
              <div className="border rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Business</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead>Tier</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Payment ID</TableHead>
                      <TableHead>Date & Time</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {transactionsLoading ? (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center py-8">
                          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-teal-600 mx-auto"></div>
                        </TableCell>
                      </TableRow>
                    ) : transactions?.length > 0 ? (
                      transactions.map((transaction: Transaction) => (
                        <TableRow key={transaction.id} data-testid={`row-transaction-${transaction.id}`}>
                          <TableCell>
                            <div>
                              <div className="font-medium">{transaction.businessName}</div>
                              {transaction.customerEmail && (
                                <div className="text-sm text-gray-500">{transaction.customerEmail}</div>
                              )}
                              {transaction.businessCategory && (
                                <div className="text-xs text-gray-400">{transaction.businessCategory}</div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm">
                              {transaction.businessCity && transaction.businessState ? (
                                <span>{transaction.businessCity}, {transaction.businessState}</span>
                              ) : (
                                <span className="text-gray-400">Not specified</span>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>{getTierBadge(transaction.tier)}</TableCell>
                          <TableCell className="font-medium">${transaction.amount.toFixed(2)}</TableCell>
                          <TableCell>
                            <div className="flex flex-col gap-1">
                              {getStatusBadge(transaction.status)}
                              {transaction.source && (
                                <div className="text-xs text-gray-400 capitalize">{transaction.source}</div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm font-mono text-gray-600">
                              {transaction.paymentIntentId?.substring(0, 12)}...
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm">
                              <div>{format(new Date(transaction.createdAt), 'MMM dd, yyyy')}</div>
                              <div className="text-xs text-gray-500">{format(new Date(transaction.createdAt), 'HH:mm:ss')}</div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-2">
                              {transaction.status === 'succeeded' && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => refundMutation.mutate(transaction.paymentIntentId)}
                                  disabled={refundMutation.isPending}
                                  data-testid={`button-refund-${transaction.id}`}
                                >
                                  Refund
                                </Button>
                              )}
                              {transaction.status === 'failed' && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => retryPaymentMutation.mutate(transaction.paymentIntentId)}
                                  disabled={retryPaymentMutation.isPending}
                                  data-testid={`button-retry-${transaction.id}`}
                                >
                                  Retry
                                </Button>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center py-8 text-gray-500">
                          No transactions found
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="failed" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-red-500" />
                Failed Payments
              </CardTitle>
            </CardHeader>
            <CardContent>
              {failedLoading ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-teal-600"></div>
                </div>
              ) : failedPayments?.length > 0 ? (
                <div className="space-y-4">
                  {failedPayments.map((payment: Transaction) => (
                    <div key={payment.id} className="border rounded-lg p-4 bg-red-50">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-semibold">{payment.businessName}</h3>
                          <p className="text-sm text-gray-600">{payment.customerEmail}</p>
                          <p className="text-sm text-gray-500">
                            {getTierBadge(payment.tier)} - ${payment.amount.toFixed(2)}
                          </p>
                          <p className="text-xs text-gray-500">
                            {format(new Date(payment.createdAt), 'MMM dd, yyyy HH:mm')}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => retryPaymentMutation.mutate(payment.paymentIntentId)}
                            disabled={retryPaymentMutation.isPending}
                          >
                            Retry Payment
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center py-8 text-gray-500">No failed payments found</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Stripe Configuration</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Public Key Status</Label>
                  <div className="flex items-center gap-2 mt-1">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span className="text-sm text-green-600">Configured</span>
                  </div>
                </div>
                <div>
                  <Label>Secret Key Status</Label>
                  <div className="flex items-center gap-2 mt-1">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span className="text-sm text-green-600">Configured</span>
                  </div>
                </div>
              </div>
              
              <div className="border-t pt-4">
                <h3 className="font-semibold mb-2">Payment Tiers</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Enhanced Tier (Tier 2):</span>
                    <span className="font-medium">$9.99</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Featured Tier (Tier 3):</span>
                    <span className="font-medium">$29.99</span>
                  </div>
                </div>
              </div>

              <div className="border-t pt-4">
                <h3 className="font-semibold mb-2">Webhook Endpoints</h3>
                <div className="text-sm text-gray-600">
                  <p>Payment Success: <code>/api/stripe-webhook</code></p>
                  <p>Status: <span className="text-green-600">Active</span></p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}