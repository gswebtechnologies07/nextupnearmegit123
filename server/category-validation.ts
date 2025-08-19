// All approved subcategories from our platform - server-side validation
export const APPROVED_SUBCATEGORIES = [
  // Food & Drink
  'Coffee Store', 'Restaurant', 'Bar & Lounge', 'Food Truck', 'Bakery', 'Fast Casual', 'Fine Dining',
  // Retail & Stores  
  'Clothing Store', 'Electronics', 'Home & Garden', 'Bookstore', 'Jewelry', 'Specialty Store', 'Department Store',
  // Fitness & Wellness
  'Gym', 'Yoga Studio', 'Spa', 'Martial Arts', 'Dance Studio', 'Pilates', 'Wellness Center',
  // Entertainment
  'Movie Theater', 'Live Music Venue', 'Comedy Club', 'Gaming Center', 'Bowling Alley', 'Arcade', 'Event Venue',
  // Services
  'Hair Salon', 'Barber Shop', 'Nail Salon', 'Repair Shop', 'Cleaning Service', 'Pet Grooming', 'Laundry Service',
  // Healthcare
  'Dental Office', 'Medical Clinic', 'Pharmacy', 'Urgent Care', 'Veterinary Clinic', 'Eye Care', 'Physical Therapy',
  // Automotive
  'Auto Repair', 'Car Dealership', 'Car Wash', 'Auto Parts', 'Gas Station', 'Tire Shop', 'Oil Change',
  // Professional Services
  'Law Firm', 'Accounting', 'Real Estate', 'Insurance', 'Consulting', 'Marketing Agency', 'Financial Services'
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