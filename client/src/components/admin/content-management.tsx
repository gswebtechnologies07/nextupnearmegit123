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
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import {
  FileText,
  Home,
  Info,
  HelpCircle,
  Mail,
  Save,
  RefreshCw,
} from 'lucide-react';

interface HomeContent {
  heroTitle: string;
  heroSubtitle: string;
  heroCtaText: string;
  featuredCitiesTitle: string;
  categoriesTitle: string;
  statsTitle: string;
}

interface StaticPage {
  id: string;
  slug: string;
  title: string;
  content: string;
  metaDescription: string;
  lastUpdated: string;
}

export default function ContentManagement() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Fetch home content
  const { data: homeContent, isLoading: homeLoading } = useQuery<HomeContent>({
    queryKey: ['/api/admin/content/home'],
  });

  // Fetch static pages
  const { data: staticPages = [], isLoading: pagesLoading } = useQuery<StaticPage[]>({
    queryKey: ['/api/admin/content/pages'],
  });

  // Update home content mutation
  const updateHomeMutation = useMutation({
    mutationFn: async (content: HomeContent) => {
      return apiRequest('PUT', '/api/admin/content/home', content);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/content/home'] });
      toast({
        title: "Home Content Updated",
        description: "Homepage content has been saved successfully.",
      });
    },
  });

  // Update static page mutation
  const updatePageMutation = useMutation({
    mutationFn: async ({ id, content }: { id: string; content: Partial<StaticPage> }) => {
      return apiRequest('PUT', `/api/admin/content/pages/${id}`, content);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/content/pages'] });
      toast({
        title: "Page Updated",
        description: "Page content has been saved successfully.",
      });
    },
  });

  const [homeForm, setHomeForm] = useState<HomeContent>(
    homeContent || {
      heroTitle: '',
      heroSubtitle: '',
      heroCtaText: '',
      featuredCitiesTitle: '',
      categoriesTitle: '',
      statsTitle: '',
    }
  );

  const [selectedPage, setSelectedPage] = useState<StaticPage | null>(null);
  const [pageForm, setPageForm] = useState<Partial<StaticPage>>({});

  // Update form when data loads
  useState(() => {
    if (homeContent) {
      setHomeForm(homeContent);
    }
  });

  const handleHomeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateHomeMutation.mutate(homeForm);
  };

  const handlePageSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedPage && pageForm) {
      updatePageMutation.mutate({
        id: selectedPage.id,
        content: pageForm,
      });
    }
  };

  const selectPage = (page: StaticPage) => {
    setSelectedPage(page);
    setPageForm({
      title: page.title,
      content: page.content,
      metaDescription: page.metaDescription,
    });
  };

  if (homeLoading || pagesLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="content-management">
      <Tabs defaultValue="homepage" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="homepage" data-testid="tab-homepage">
            <Home className="w-4 h-4 mr-2" />
            Homepage
          </TabsTrigger>
          <TabsTrigger value="pages" data-testid="tab-pages">
            <FileText className="w-4 h-4 mr-2" />
            Static Pages
          </TabsTrigger>
        </TabsList>

        {/* Homepage Content Management */}
        <TabsContent value="homepage">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Home className="w-5 h-5" />
                Homepage Content
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleHomeSubmit} className="space-y-6">
                <div className="grid grid-cols-1 gap-6">
                  <div>
                    <Label htmlFor="heroTitle">Hero Section Title</Label>
                    <Input
                      id="heroTitle"
                      value={homeForm.heroTitle}
                      onChange={(e) => setHomeForm({ ...homeForm, heroTitle: e.target.value })}
                      placeholder="Find What's Opening Near You"
                      data-testid="input-hero-title"
                    />
                  </div>

                  <div>
                    <Label htmlFor="heroSubtitle">Hero Section Subtitle</Label>
                    <Textarea
                      id="heroSubtitle"
                      value={homeForm.heroSubtitle}
                      onChange={(e) => setHomeForm({ ...homeForm, heroSubtitle: e.target.value })}
                      placeholder="Discover new businesses, restaurants, and events opening in your city before everyone else knows about them."
                      rows={3}
                      data-testid="input-hero-subtitle"
                    />
                  </div>

                  <div>
                    <Label htmlFor="heroCtaText">Hero CTA Button Text</Label>
                    <Input
                      id="heroCtaText"
                      value={homeForm.heroCtaText}
                      onChange={(e) => setHomeForm({ ...homeForm, heroCtaText: e.target.value })}
                      placeholder="Explore Your City"
                      data-testid="input-hero-cta"
                    />
                  </div>

                  <div>
                    <Label htmlFor="featuredCitiesTitle">Featured Cities Section Title</Label>
                    <Input
                      id="featuredCitiesTitle"
                      value={homeForm.featuredCitiesTitle}
                      onChange={(e) => setHomeForm({ ...homeForm, featuredCitiesTitle: e.target.value })}
                      placeholder="Popular Cities"
                      data-testid="input-cities-title"
                    />
                  </div>

                  <div>
                    <Label htmlFor="categoriesTitle">Categories Section Title</Label>
                    <Input
                      id="categoriesTitle"
                      value={homeForm.categoriesTitle}
                      onChange={(e) => setHomeForm({ ...homeForm, categoriesTitle: e.target.value })}
                      placeholder="Browse by Category"
                      data-testid="input-categories-title"
                    />
                  </div>

                  <div>
                    <Label htmlFor="statsTitle">Statistics Section Title</Label>
                    <Input
                      id="statsTitle"
                      value={homeForm.statsTitle}
                      onChange={(e) => setHomeForm({ ...homeForm, statsTitle: e.target.value })}
                      placeholder="NextUpNearMe by the Numbers"
                      data-testid="input-stats-title"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setHomeForm(homeContent || homeForm)}
                    data-testid="reset-home-form"
                  >
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Reset
                  </Button>
                  <Button
                    type="submit"
                    disabled={updateHomeMutation.isPending}
                    data-testid="save-home-content"
                  >
                    <Save className="w-4 h-4 mr-2" />
                    Save Changes
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Static Pages Management */}
        <TabsContent value="pages">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Page List */}
            <Card>
              <CardHeader>
                <CardTitle>Static Pages</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {staticPages.map((page) => (
                    <Button
                      key={page.id}
                      variant={selectedPage?.id === page.id ? "default" : "outline"}
                      className="w-full justify-start"
                      onClick={() => selectPage(page)}
                      data-testid={`select-page-${page.slug}`}
                    >
                      <FileText className="w-4 h-4 mr-2" />
                      {page.title}
                    </Button>
                  ))}
                </div>

                {staticPages.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <FileText size={48} className="mx-auto mb-4 text-gray-400" />
                    <p>No static pages found</p>
                    <p className="text-sm mt-2">Pages will be created automatically</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Page Editor */}
            <div className="lg:col-span-2">
              {selectedPage ? (
                <Card>
                  <CardHeader>
                    <CardTitle>Edit: {selectedPage.title}</CardTitle>
                    <p className="text-sm text-gray-600">/{selectedPage.slug}</p>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handlePageSubmit} className="space-y-6">
                      <div>
                        <Label htmlFor="pageTitle">Page Title</Label>
                        <Input
                          id="pageTitle"
                          value={pageForm.title || ''}
                          onChange={(e) => setPageForm({ ...pageForm, title: e.target.value })}
                          data-testid="input-page-title"
                        />
                      </div>

                      <div>
                        <Label htmlFor="metaDescription">Meta Description (SEO)</Label>
                        <Textarea
                          id="metaDescription"
                          value={pageForm.metaDescription || ''}
                          onChange={(e) => setPageForm({ ...pageForm, metaDescription: e.target.value })}
                          placeholder="Brief description for search engines (150-160 characters)"
                          rows={2}
                          data-testid="input-meta-description"
                        />
                      </div>

                      <div>
                        <Label htmlFor="pageContent">Page Content (Markdown supported)</Label>
                        <Textarea
                          id="pageContent"
                          value={pageForm.content || ''}
                          onChange={(e) => setPageForm({ ...pageForm, content: e.target.value })}
                          placeholder="Write your page content here..."
                          rows={15}
                          className="font-mono text-sm"
                          data-testid="input-page-content"
                        />
                      </div>

                      <div className="flex justify-end gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setPageForm({
                            title: selectedPage.title,
                            content: selectedPage.content,
                            metaDescription: selectedPage.metaDescription,
                          })}
                          data-testid="reset-page-form"
                        >
                          <RefreshCw className="w-4 h-4 mr-2" />
                          Reset
                        </Button>
                        <Button
                          type="submit"
                          disabled={updatePageMutation.isPending}
                          data-testid="save-page-content"
                        >
                          <Save className="w-4 h-4 mr-2" />
                          Save Page
                        </Button>
                      </div>
                    </form>
                  </CardContent>
                </Card>
              ) : (
                <Card>
                  <CardContent className="py-12">
                    <div className="text-center text-gray-500">
                      <FileText size={48} className="mx-auto mb-4 text-gray-400" />
                      <p>Select a page from the left to edit</p>
                      <p className="text-sm mt-2">Click on any page to start editing its content</p>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}