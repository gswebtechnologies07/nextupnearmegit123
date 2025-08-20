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
import { Label } from '@/components/ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Plus,
  Edit3,
  Star,
  Eye,
  EyeOff,
  Trash2,
  Tag,
} from 'lucide-react';

interface Category {
  id: string;
  name: string;
  isPopular: boolean;
  subcategoryCount: number;
  businessCount: number;
  isActive: boolean;
}

interface Subcategory {
  id: string;
  name: string;
  categoryId: string;
  categoryName: string;
  isPopular: boolean;
  businessCount: number;
  isActive: boolean;
}

export default function CategoryManagement() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isAddCategoryOpen, setIsAddCategoryOpen] = useState(false);
  const [isAddSubcategoryOpen, setIsAddSubcategoryOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newSubcategoryName, setNewSubcategoryName] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState('');

  // Fetch categories
  const { data: categories = [], isLoading: categoriesLoading } = useQuery<Category[]>({
    queryKey: ['/api/admin/categories'],
  });

  // Fetch subcategories
  const { data: subcategories = [], isLoading: subcategoriesLoading } = useQuery<Subcategory[]>({
    queryKey: ['/api/admin/subcategories'],
  });

  // Add category mutation
  const addCategoryMutation = useMutation({
    mutationFn: async (name: string) => {
      return apiRequest('POST', '/api/admin/categories', { name });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/categories'] });
      setNewCategoryName('');
      setIsAddCategoryOpen(false);
      toast({
        title: "Category Added",
        description: "New category has been created successfully.",
      });
    },
  });

  // Add subcategory mutation
  const addSubcategoryMutation = useMutation({
    mutationFn: async ({ name, categoryId }: { name: string; categoryId: string }) => {
      return apiRequest('POST', '/api/admin/subcategories', { name, categoryId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/subcategories'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/categories'] });
      setNewSubcategoryName('');
      setSelectedCategoryId('');
      setIsAddSubcategoryOpen(false);
      toast({
        title: "Subcategory Added",
        description: "New subcategory has been created successfully.",
      });
    },
  });

  // Toggle popular mutation
  const togglePopularMutation = useMutation({
    mutationFn: async ({ type, id, isPopular }: { type: 'category' | 'subcategory'; id: string; isPopular: boolean }) => {
      return apiRequest('POST', `/api/admin/${type === 'category' ? 'categories' : 'subcategories'}/${id}/toggle-popular`, { isPopular });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/categories'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/subcategories'] });
      toast({
        title: "Status Updated",
        description: "Popular status has been updated successfully.",
      });
    },
  });

  // Toggle active mutation
  const toggleActiveMutation = useMutation({
    mutationFn: async ({ type, id, isActive }: { type: 'category' | 'subcategory'; id: string; isActive: boolean }) => {
      return apiRequest('POST', `/api/admin/${type === 'category' ? 'categories' : 'subcategories'}/${id}/toggle-active`, { isActive });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/categories'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/subcategories'] });
      toast({
        title: "Status Updated",
        description: "Active status has been updated successfully.",
      });
    },
  });

  const handleAddCategory = () => {
    if (newCategoryName.trim()) {
      addCategoryMutation.mutate(newCategoryName.trim());
    }
  };

  const handleAddSubcategory = () => {
    if (newSubcategoryName.trim() && selectedCategoryId) {
      addSubcategoryMutation.mutate({
        name: newSubcategoryName.trim(),
        categoryId: selectedCategoryId,
      });
    }
  };

  if (categoriesLoading || subcategoriesLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="category-management">
      {/* Categories Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Tag className="w-5 h-5" />
                Categories ({categories.length})
              </CardTitle>
            </div>
            <Dialog open={isAddCategoryOpen} onOpenChange={setIsAddCategoryOpen}>
              <DialogTrigger asChild>
                <Button data-testid="add-category">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Category
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add New Category</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="categoryName">Category Name</Label>
                    <Input
                      id="categoryName"
                      value={newCategoryName}
                      onChange={(e) => setNewCategoryName(e.target.value)}
                      placeholder="e.g., Restaurants & Food"
                      data-testid="input-category-name"
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setIsAddCategoryOpen(false)}>
                      Cancel
                    </Button>
                    <Button 
                      onClick={handleAddCategory}
                      disabled={!newCategoryName.trim() || addCategoryMutation.isPending}
                      data-testid="confirm-add-category"
                    >
                      Add Category
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Subcategories</TableHead>
                <TableHead>Businesses</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {categories.map((category) => (
                <TableRow key={category.id}>
                  <TableCell className="font-medium">{category.name}</TableCell>
                  <TableCell>{category.subcategoryCount || 0}</TableCell>
                  <TableCell>{category.businessCount || 0}</TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      {category.isPopular && (
                        <Badge className="bg-yellow-100 text-yellow-800">Popular</Badge>
                      )}
                      {category.isActive ? (
                        <Badge className="bg-green-100 text-green-800">Active</Badge>
                      ) : (
                        <Badge variant="outline">Hidden</Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => togglePopularMutation.mutate({
                          type: 'category',
                          id: category.id,
                          isPopular: !category.isPopular
                        })}
                        data-testid={`toggle-popular-category-${category.id}`}
                      >
                        <Star className={`w-4 h-4 ${category.isPopular ? 'fill-yellow-400' : ''}`} />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => toggleActiveMutation.mutate({
                          type: 'category',
                          id: category.id,
                          isActive: !category.isActive
                        })}
                        data-testid={`toggle-active-category-${category.id}`}
                      >
                        {category.isActive ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {categories.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <Tag size={48} className="mx-auto mb-4 text-gray-400" />
              <p>No categories found</p>
              <p className="text-sm mt-2">Add your first category to get started</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Subcategories Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Tag className="w-5 h-5" />
                Subcategories ({subcategories.length})
              </CardTitle>
            </div>
            <Dialog open={isAddSubcategoryOpen} onOpenChange={setIsAddSubcategoryOpen}>
              <DialogTrigger asChild>
                <Button data-testid="add-subcategory">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Subcategory
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add New Subcategory</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="categorySelect">Category</Label>
                    <select
                      id="categorySelect"
                      className="w-full border border-gray-300 rounded-md px-3 py-2"
                      value={selectedCategoryId}
                      onChange={(e) => setSelectedCategoryId(e.target.value)}
                      data-testid="select-category"
                    >
                      <option value="">Select a category</option>
                      {categories.map((category) => (
                        <option key={category.id} value={category.id}>
                          {category.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <Label htmlFor="subcategoryName">Subcategory Name</Label>
                    <Input
                      id="subcategoryName"
                      value={newSubcategoryName}
                      onChange={(e) => setNewSubcategoryName(e.target.value)}
                      placeholder="e.g., Italian Restaurant"
                      data-testid="input-subcategory-name"
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setIsAddSubcategoryOpen(false)}>
                      Cancel
                    </Button>
                    <Button 
                      onClick={handleAddSubcategory}
                      disabled={!newSubcategoryName.trim() || !selectedCategoryId || addSubcategoryMutation.isPending}
                      data-testid="confirm-add-subcategory"
                    >
                      Add Subcategory
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Businesses</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {subcategories.map((subcategory) => (
                <TableRow key={subcategory.id}>
                  <TableCell className="font-medium">{subcategory.name}</TableCell>
                  <TableCell>{subcategory.categoryName}</TableCell>
                  <TableCell>{subcategory.businessCount || 0}</TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      {subcategory.isPopular && (
                        <Badge className="bg-yellow-100 text-yellow-800">Popular</Badge>
                      )}
                      {subcategory.isActive ? (
                        <Badge className="bg-green-100 text-green-800">Active</Badge>
                      ) : (
                        <Badge variant="outline">Hidden</Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => togglePopularMutation.mutate({
                          type: 'subcategory',
                          id: subcategory.id,
                          isPopular: !subcategory.isPopular
                        })}
                        data-testid={`toggle-popular-subcategory-${subcategory.id}`}
                      >
                        <Star className={`w-4 h-4 ${subcategory.isPopular ? 'fill-yellow-400' : ''}`} />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => toggleActiveMutation.mutate({
                          type: 'subcategory',
                          id: subcategory.id,
                          isActive: !subcategory.isActive
                        })}
                        data-testid={`toggle-active-subcategory-${subcategory.id}`}
                      >
                        {subcategory.isActive ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {subcategories.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <Tag size={48} className="mx-auto mb-4 text-gray-400" />
              <p>No subcategories found</p>
              <p className="text-sm mt-2">Add subcategories to organize your business types</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}