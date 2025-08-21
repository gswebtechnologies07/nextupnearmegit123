import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Edit2, Save, X, RefreshCw, Plus, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface CategoryStat {
  id: string;
  categoryId: string;
  categoryName: string;
  listingCount: number;
  isActive: boolean;
  updatedAt: string;
}

interface EditingCategory {
  id: string;
  categoryName: string;
  listingCount: number;
}

export default function CategoryStatisticsManagement() {
  const [editingCategories, setEditingCategories] = useState<Record<string, EditingCategory>>({});
  const [newCategory, setNewCategory] = useState({ categoryId: '', categoryName: '', listingCount: 0 });
  const [showAddForm, setShowAddForm] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch category statistics
  const { data: categoryStats = [], isLoading } = useQuery({
    queryKey: ['/api/admin/category-stats'],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Update category statistics
  const updateCategoryStat = useMutation({
    mutationFn: async (data: { id: string; categoryName: string; listingCount: number }) => {
      const response = await apiRequest("PUT", `/api/admin/category-stats/${data.id}`, {
        categoryName: data.categoryName,
        listingCount: data.listingCount
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Category statistics updated successfully!",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/category-stats'] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update category statistics",
        variant: "destructive",
      });
    },
  });

  // Create new category statistics
  const createCategoryStat = useMutation({
    mutationFn: async (data: { categoryId: string; categoryName: string; listingCount: number }) => {
      const response = await apiRequest("POST", "/api/admin/category-stats", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "New category statistics created successfully!",
      });
      setNewCategory({ categoryId: '', categoryName: '', listingCount: 0 });
      setShowAddForm(false);
      queryClient.invalidateQueries({ queryKey: ['/api/admin/category-stats'] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create category statistics",
        variant: "destructive",
      });
    },
  });

  // Delete category statistics
  const deleteCategoryStat = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiRequest("DELETE", `/api/admin/category-stats/${id}`);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Category statistics deleted successfully!",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/category-stats'] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete category statistics",
        variant: "destructive",
      });
    },
  });

  const handleEdit = (category: CategoryStat) => {
    setEditingCategories({
      ...editingCategories,
      [category.id]: {
        id: category.id,
        categoryName: category.categoryName,
        listingCount: category.listingCount,
      }
    });
  };

  const handleSave = (categoryId: string) => {
    const editing = editingCategories[categoryId];
    if (editing) {
      updateCategoryStat.mutate(editing);
      const newEditingCategories = { ...editingCategories };
      delete newEditingCategories[categoryId];
      setEditingCategories(newEditingCategories);
    }
  };

  const handleCancel = (categoryId: string) => {
    const newEditingCategories = { ...editingCategories };
    delete newEditingCategories[categoryId];
    setEditingCategories(newEditingCategories);
  };

  const handleInputChange = (categoryId: string, field: keyof EditingCategory, value: string | number) => {
    setEditingCategories({
      ...editingCategories,
      [categoryId]: {
        ...editingCategories[categoryId],
        [field]: value,
      }
    });
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <RefreshCw className="animate-spin" size={20} />
            Loading Category Statistics...
          </CardTitle>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Category Statistics Management</span>
          <Button
            onClick={() => setShowAddForm(!showAddForm)}
            className="bg-num-teal hover:bg-num-dark-teal"
            data-testid="button-add-category"
          >
            <Plus size={16} className="mr-2" />
            Add Category
          </Button>
        </CardTitle>
        <p className="text-sm text-gray-600">
          Manage the listing counts displayed for each category on the Browse Categories page
        </p>
      </CardHeader>
      <CardContent>
        {/* Add New Category Form */}
        {showAddForm && (
          <Card className="mb-6 border-num-teal">
            <CardContent className="pt-6">
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="new-category-id">Category ID</Label>
                    <Input
                      id="new-category-id"
                      value={newCategory.categoryId}
                      onChange={(e) => setNewCategory({ ...newCategory, categoryId: e.target.value })}
                      placeholder="e.g., food-drink"
                      data-testid="input-new-category-id"
                    />
                  </div>
                  <div>
                    <Label htmlFor="new-category-name">Category Name</Label>
                    <Input
                      id="new-category-name"
                      value={newCategory.categoryName}
                      onChange={(e) => setNewCategory({ ...newCategory, categoryName: e.target.value })}
                      placeholder="e.g., Food & Drink"
                      data-testid="input-new-category-name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="new-listing-count">Listing Count</Label>
                    <Input
                      id="new-listing-count"
                      type="number"
                      value={newCategory.listingCount}
                      onChange={(e) => setNewCategory({ ...newCategory, listingCount: parseInt(e.target.value) || 0 })}
                      placeholder="245"
                      data-testid="input-new-listing-count"
                    />
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    onClick={() => createCategoryStat.mutate(newCategory)}
                    disabled={!newCategory.categoryId || !newCategory.categoryName || createCategoryStat.isPending}
                    className="bg-num-teal hover:bg-num-dark-teal"
                    data-testid="button-save-new-category"
                  >
                    <Save size={16} className="mr-2" />
                    {createCategoryStat.isPending ? "Creating..." : "Create Category"}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setShowAddForm(false);
                      setNewCategory({ categoryId: '', categoryName: '', listingCount: 0 });
                    }}
                    data-testid="button-cancel-new-category"
                  >
                    <X size={16} className="mr-2" />
                    Cancel
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Existing Categories */}
        <div className="space-y-4">
          {categoryStats.map((category: CategoryStat) => {
            const isEditing = editingCategories[category.id];
            return (
              <Card key={category.id} className="border-l-4 border-l-num-teal">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4">
                      {/* Category ID */}
                      <div>
                        <Label className="text-xs text-gray-500">Category ID</Label>
                        <div className="font-mono text-sm text-gray-700 bg-gray-50 p-2 rounded">
                          {category.categoryId}
                        </div>
                      </div>

                      {/* Category Name */}
                      <div>
                        <Label className="text-xs text-gray-500">Category Name</Label>
                        {isEditing ? (
                          <Input
                            value={isEditing.categoryName}
                            onChange={(e) => handleInputChange(category.id, 'categoryName', e.target.value)}
                            className="mt-1"
                            data-testid={`input-category-name-${category.id}`}
                          />
                        ) : (
                          <div className="font-medium p-2">
                            {category.categoryName}
                          </div>
                        )}
                      </div>

                      {/* Listing Count */}
                      <div>
                        <Label className="text-xs text-gray-500">Listing Count</Label>
                        {isEditing ? (
                          <Input
                            type="number"
                            value={isEditing.listingCount}
                            onChange={(e) => handleInputChange(category.id, 'listingCount', parseInt(e.target.value) || 0)}
                            className="mt-1"
                            data-testid={`input-listing-count-${category.id}`}
                          />
                        ) : (
                          <div className="flex items-center gap-2 p-2">
                            <Badge variant="secondary" className="bg-num-teal text-white">
                              {category.listingCount} listings
                            </Badge>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 ml-4">
                      {isEditing ? (
                        <>
                          <Button
                            size="sm"
                            onClick={() => handleSave(category.id)}
                            disabled={updateCategoryStat.isPending}
                            className="bg-green-600 hover:bg-green-700"
                            data-testid={`button-save-${category.id}`}
                          >
                            <Save size={14} />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleCancel(category.id)}
                            data-testid={`button-cancel-${category.id}`}
                          >
                            <X size={14} />
                          </Button>
                        </>
                      ) : (
                        <>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleEdit(category)}
                            data-testid={`button-edit-${category.id}`}
                          >
                            <Edit2 size={14} />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              if (confirm(`Are you sure you want to delete the category "${category.categoryName}"?`)) {
                                deleteCategoryStat.mutate(category.id);
                              }
                            }}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            data-testid={`button-delete-${category.id}`}
                          >
                            <Trash2 size={14} />
                          </Button>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Status and Last Updated */}
                  <div className="flex items-center justify-between mt-4 pt-4 border-t text-xs text-gray-500">
                    <div className="flex items-center gap-2">
                      <span>Status:</span>
                      <Badge variant={category.isActive ? "default" : "secondary"}>
                        {category.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                    <div>
                      Last updated: {new Date(category.updatedAt).toLocaleDateString()}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
          
          {categoryStats.length === 0 && (
            <Card>
              <CardContent className="pt-6 text-center text-gray-500">
                <p>No category statistics found. Create your first category above.</p>
              </CardContent>
            </Card>
          )}
        </div>
      </CardContent>
    </Card>
  );
}