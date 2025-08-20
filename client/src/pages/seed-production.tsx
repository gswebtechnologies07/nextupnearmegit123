import ProductionSeeder from "@/components/admin/production-seeder";
import SEOHead from "@/components/layout/seo-head";

export default function SeedProduction() {
  return (
    <>
      <SEOHead 
        seoData={{
          title: "Production Database Seeding | NextUpNearMe Admin",
          description: "One-time production database setup for NextUpNearMe",
          keywords: "admin, database, seeding, production"
        }}
      />
      
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Production Database Setup</h1>
            <p className="text-gray-600 mt-2">
              Initialize your production database with starter businesses
            </p>
          </div>
          
          <ProductionSeeder />
        </div>
      </div>
    </>
  );
}