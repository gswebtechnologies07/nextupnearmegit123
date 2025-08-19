// All approved subcategories from our platform - server-side validation
export const APPROVED_SUBCATEGORIES = [
  // Food & Drink
  'Restaurants', 'Cafés & Coffee Shops', 'Juice Bars & Smoothies', 'Bakeries & Dessert Shops', 'Fast Food & Takeout', 
  'Fine Dining', 'Bars & Pubs', 'Breweries', 'Wineries', 'Food Trucks', 'Supermarkets & Specialty Grocers',
  
  // Health & Wellness
  'Gyms & Fitness Centers', 'Yoga & Pilates Studios', 'Martial Arts & Boxing Gyms', 'Physical Therapy Clinics', 
  'Chiropractors', 'Nutritionists & Diet Centers', 'Spas & Wellness Centers', 'Meditation Centers', 'Holistic Health Clinics',
  
  // Beauty & Grooming
  'Hair Salons', 'Barber Shops', 'Nail Salons', 'Day Spas', 'Massage Therapy', 'Skin Care Clinics', 
  'Cosmetic Clinics', 'Makeup Studios', 'Tanning Salons',
  
  // Retail & Shopping
  'Clothing Boutiques', 'Shoe Stores', 'Jewelry Stores', 'Bookstores', 'Electronics Stores', 'Furniture Stores', 
  'Home Goods & Decor', 'Toy Stores', 'Sporting Goods Stores', 'Thrift & Vintage Shops', 'Shopping Malls', 
  'Pet Supply Stores', 'Gas Stations',
  
  // Events & Experiences
  'Concerts & Live Music', 'Festivals & Fairs', 'Farmers Markets', 'Art Galleries & Exhibitions', 
  'Theater & Performing Arts', 'Sports Games & Tournaments', 'Pop-Up Shops', 'Conferences & Conventions', 
  'Networking Events', 'Comedy Shows', 'Nightclubs & Dance Venues',
  
  // Home & Local Services
  'Cleaning Companies', 'Plumbers', 'Electricians', 'General Contractors', 'Moving Companies', 'Real Estate Offices', 
  'Storage Facilities', 'Landscaping & Lawn Care', 'Pest Control', 'Car Washes & Auto Detailers', 'Auto Repair Shops', 
  'Handyman Services',
  
  // Professional Services
  'Law Firms', 'Accounting & Tax Services', 'Financial Advisors', 'Marketing Agencies', 'Business Consultants', 
  'IT & Tech Services', 'Printing & Copy Shops', 'Coworking Spaces', 'Staffing Agencies',
  
  // Kids & Education
  'Preschools & Daycares', 'Tutoring Centers', 'Music Schools', 'Art Schools', 'Dance Schools', 'Martial Arts for Kids', 
  'Toy & Hobby Shops', 'After-School Programs', 'Summer Camps',
  
  // Pets
  'Veterinary Clinics', 'Pet Groomers', 'Dog Daycare & Boarding', 'Pet Training Centers', 'Pet Stores & Boutiques', 
  'Animal Shelters & Adoption Centers',
  
  // Entertainment & Leisure
  'Movie Theaters', 'Bowling Alleys', 'Escape Rooms', 'Arcades', 'Golf Courses & Mini Golf', 'Amusement Parks', 
  'Water Parks', 'Museums', 'Zoos & Aquariums', 'Private Clubs',
  
  // Deals & Launch Offers
  'Grand Opening Discounts', 'Buy-One-Get-One Offers', 'Membership & Subscription Deals', 'Free Trials & Samples', 
  'Limited-Time Promotions',
  
  // Coming Soon & Pre-Launch
  'Relocating Businesses', 'Expanding Businesses', 'Seasonal Pop-Ups', 'Opening Soon Announcements', 
  'Pre-Launch Signups & Waitlists'
];

/**
 * Check if a category is approved or needs flagging for admin review
 */
export function isCategoryApproved(category: string): boolean {
  return APPROVED_SUBCATEGORIES.includes(category);
}

/**
 * Add category validation to business submission
 */
export function validateAndFlagCategory(category: string): { isApproved: boolean; flagReason?: string } {
  const isApproved = isCategoryApproved(category);
  
  if (!isApproved) {
    return {
      isApproved: false,
      flagReason: `New category "${category}" submitted for admin review and potential addition to platform`
    };
  }
  
  return { isApproved: true };
}