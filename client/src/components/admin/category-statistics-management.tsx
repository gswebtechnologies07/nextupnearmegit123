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
import { Switch } from '@/components/ui/switch';
import {
  BarChart3,
  Edit3,
  Save,
  RotateCcw,
  RefreshCw,
  Plus,
  Trash2,
} from 'lucide-react';
import { ALL_CATEGORIES } from '@shared/home-config';

interface CategoryStatistic {
  id: string;
  categoryId: string;
  categoryName: string;
  listingCount: number;
  isManualMode: boolean;
  lastUpdated: string;
}

export default function CategoryStatisticsManagement() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [editingStats, setEditingStats] = useState<{ [key: string]: number }>({});
  const [isEditing, setIsEditing] = useState(false);

  // Fetch category statistics
  const { data: categoryStats = [], isLoading } = useQuery<CategoryStatistic[]>({
    queryKey: ['/api/admin/category-stats'],
  });

  // Update category statistic mutation
  const updateStatMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<CategoryStatistic> }) => {
      return apiRequest('PUT', `/api/admin/category-stats/${id}`, updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/category-stats'] });
      toast({
        title: "Statistics Updated",
        description: "Category statistics have been updated successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Update Failed",
        description: "Failed to update category statistics. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Create category statistic mutation (for missing categories)
  const createStatMutation = useMutation({
    mutationFn: async (categoryData: { categoryId: string; categoryName: string; listingCount: number }) => {
      return apiRequest('POST', '/api/admin/category-stats', {
        ...categoryData,
        isManualMode: true,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/category-stats'] });
      toast({
        title: "Category Added",
        description: "Category statistics have been created successfully.",
      });
    },
  });

  // Generate automated counts mutation
  const generateStatsMutation = useMutation({
    mutationFn: async () => {
      return apiRequest('POST', '/api/admin/category-stats/generate', {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/category-stats'] });
      toast({
        title: "Statistics Generated",
        description: "Category statistics have been automatically calculated from actual data.",
      });
    },
  });

  const handleToggleMode = async (categoryId: string, isManualMode: boolean) => {
    const stat = categoryStats.find(s => s.categoryId === categoryId);
    if (!stat) return;

    updateStatMutation.mutate({
      id: stat.id,
      updates: { isManualMode }
    });
  };

  const handleStartEdit = (categoryId: string) => {
    const stat = categoryStats.find(s => s.categoryId === categoryId);
    if (stat) {
      setEditingStats({
        ...editingStats,
        [categoryId]: stat.listingCount
      });
    }
    setIsEditing(true);
  };

  const handleSaveEdit = (categoryId: string) => {
    const stat = categoryStats.find(s => s.categoryId === categoryId);
    if (!stat) return;

    const newCount = editingStats[categoryId];
    if (newCount === undefined) return;

    updateStatMutation.mutate({
      id: stat.id,
      updates: { listingCount: newCount }
    });

    // Remove from editing state
    const { [categoryId]: removed, ...remaining } = editingStats;
    setEditingStats(remaining);
    
    if (Object.keys(remaining).length === 0) {
      setIsEditing(false);
    }
  };

  const handleCancelEdit = (categoryId: string) => {
    const { [categoryId]: removed, ...remaining } = editingStats;
    setEditingStats(remaining);
    
    if (Object.keys(remaining).length === 0) {
      setIsEditing(false);
    }
  };

  const handleCreateMissing = () => {
    // Find categories that don't have stats yet
    const existingCategoryIds = categoryStats.map(s => s.categoryId);
    const missingCategories = ALL_CATEGORIES.filter(
      cat => !existingCategoryIds.includes(cat.id)
    );

    missingCategories.forEach(category => {
      createStatMutation.mutate({
        categoryId: category.id,
        categoryName: category.name,
        listingCount: category.count // Use default count from config
      });
    });
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            Category Statistics Management
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <RefreshCw className="w-6 h-6 animate-spin" />
            <span className="ml-2">Loading category statistics...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5" />
          Category Statistics Management
        </CardTitle>
        <div className="flex gap-2">
          <Button
            onClick={() => generateStatsMutation.mutate()}
            disabled={generateStatsMutation.isPending}
            size="sm"
            variant="outline"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Generate Auto Counts
          </Button>
          {categoryStats.length < ALL_CATEGORIES.length && (
            <Button
              onClick={handleCreateMissing}
              disabled={createStatMutation.isPending}
              size="sm"
              variant="outline"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Missing Categories
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {categoryStats.map((stat) => {
            const category = ALL_CATEGORIES.find(cat => cat.id === stat.categoryId);
            const isEditingThis = editingStats[stat.categoryId] !== undefined;

            return (
              <div
                key={stat.categoryId}
                className="flex items-center justify-between p-4 border rounded-lg"
                data-testid={`category-stat-${stat.categoryId}`}
              >
                <div className="flex items-center gap-4 flex-1">
                  <div className="text-2xl">{category?.icon || '📊'}</div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium">{stat.categoryName}</h4>
                      <Badge variant={stat.isManualMode ? "secondary" : "default"}>
                        {stat.isManualMode ? "Manual" : "Automatic"}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-500 mt-1">
                      Last updated: {new Date(stat.lastUpdated).toLocaleDateString()}
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    {/* Count Display/Edit */}
                    {isEditingThis ? (
                      <div className="flex items-center gap-2">
                        <Input
                          type="number"
                          value={editingStats[stat.categoryId]}
                          onChange={(e) => setEditingStats({
                            ...editingStats,
                            [stat.categoryId]: parseInt(e.target.value) || 0
                          })}
                          className="w-20"
                          data-testid={`input-${stat.categoryId}`}
                        />
                        <Button
                          size="sm"
                          onClick={() => handleSaveEdit(stat.categoryId)}
                          disabled={updateStatMutation.isPending}
                          data-testid={`save-${stat.categoryId}`}
                        >
                          <Save className="w-3 h-3" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleCancelEdit(stat.categoryId)}
                          data-testid={`cancel-${stat.categoryId}`}
                        >
                          <RotateCcw className="w-3 h-3" />
                        </Button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <span className="text-2xl font-bold text-teal-600">
                          {stat.listingCount.toLocaleString()}
                        </span>
                        {stat.isManualMode && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleStartEdit(stat.categoryId)}
                            data-testid={`edit-${stat.categoryId}`}
                          >
                            <Edit3 className="w-3 h-3" />
                          </Button>
                        )}
                      </div>
                    )}

                    {/* Manual/Auto Toggle */}
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-500">Manual</span>
                      <Switch
                        checked={stat.isManualMode}
                        onCheckedChange={(checked) => handleToggleMode(stat.categoryId, checked)}
                        data-testid={`toggle-${stat.categoryId}`}
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          {categoryStats.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <BarChart3 size={48} className="mx-auto mb-4 text-gray-400" />
              <p>No category statistics found</p>
              <p className="text-sm mt-2">Click "Add Missing Categories" to initialize statistics</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}