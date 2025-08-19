/**
 * SEO-optimized image naming utilities for business and event photos
 * Generates descriptive, keyword-rich filenames that enhance search visibility
 */

/**
 * Sanitizes text for use in filenames (removes special chars, converts to lowercase, replaces spaces with hyphens)
 */
function sanitizeForFilename(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '') // Remove special characters except spaces and hyphens
    .replace(/\s+/g, '-') // Replace spaces with hyphens
    .replace(/-+/g, '-') // Replace multiple hyphens with single hyphen
    .replace(/^-|-$/g, ''); // Remove leading/trailing hyphens
}

/**
 * Generates SEO-optimized filename for business photos
 */
export function generateBusinessPhotoName(
  businessName: string,
  businessCategory: string,
  city: string,
  state: string,
  photoIndex: number,
  originalExtension: string
): string {
  const sanitizedName = sanitizeForFilename(businessName);
  const sanitizedCategory = sanitizeForFilename(businessCategory);
  const sanitizedCity = sanitizeForFilename(city);
  const sanitizedState = sanitizeForFilename(state);
  
  // Structure: business-name-category-city-state-photo-number.ext
  // Example: "joes-pizza-restaurant-austin-texas-photo-1.jpg"
  const filename = `${sanitizedName}-${sanitizedCategory}-${sanitizedCity}-${sanitizedState}-photo-${photoIndex}${originalExtension}`;
  
  // Ensure filename isn't too long (max 200 chars to be safe)
  if (filename.length > 200) {
    const shortName = sanitizedName.substring(0, 30);
    const shortCategory = sanitizedCategory.substring(0, 20);
    return `${shortName}-${shortCategory}-${sanitizedCity}-${sanitizedState}-photo-${photoIndex}${originalExtension}`;
  }
  
  return filename;
}

/**
 * Generates SEO-optimized filename for event photos
 */
export function generateEventPhotoName(
  eventTitle: string,
  eventType: string,
  city: string,
  photoIndex: number,
  originalExtension: string
): string {
  const sanitizedTitle = sanitizeForFilename(eventTitle);
  const sanitizedType = sanitizeForFilename(eventType);
  const sanitizedCity = sanitizeForFilename(city);
  
  // Structure: event-title-type-city-photo-number.ext
  // Example: "summer-music-festival-concert-austin-photo-1.jpg"
  const filename = `${sanitizedTitle}-${sanitizedType}-${sanitizedCity}-photo-${photoIndex}${originalExtension}`;
  
  // Ensure filename isn't too long
  if (filename.length > 200) {
    const shortTitle = sanitizedTitle.substring(0, 40);
    const shortType = sanitizedType.substring(0, 20);
    return `${shortTitle}-${shortType}-${sanitizedCity}-photo-${photoIndex}${originalExtension}`;
  }
  
  return filename;
}

/**
 * Generates SEO-optimized alt text for business photos
 */
export function generateBusinessPhotoAlt(
  businessName: string,
  businessCategory: string,
  city: string,
  state: string,
  photoIndex: number
): string {
  const baseAlt = `${businessName} ${businessCategory} in ${city}, ${state}`;
  
  // Add descriptive context based on photo position
  const photoContext = photoIndex === 1 ? 'exterior' : 
                      photoIndex === 2 ? 'interior' : 
                      'additional view';
  
  return `${baseAlt} - ${photoContext} photo`;
}

/**
 * Generates SEO-optimized alt text for event photos
 */
export function generateEventPhotoAlt(
  eventTitle: string,
  eventType: string,
  city: string,
  photoIndex: number
): string {
  const baseAlt = `${eventTitle} ${eventType} event in ${city}`;
  
  const photoContext = photoIndex === 1 ? 'main event' : 
                      photoIndex === 2 ? 'venue or activity' : 
                      'additional event';
  
  return `${baseAlt} - ${photoContext} photo`;
}

/**
 * Generates structured data-friendly image object
 */
export function generateImageStructuredData(
  filename: string,
  altText: string,
  baseUrl: string
): object {
  return {
    "@type": "ImageObject",
    "url": `${baseUrl}/images/${filename}`,
    "description": altText,
    "contentUrl": `${baseUrl}/images/${filename}`
  };
}

/**
 * SEO best practices for image naming:
 * 
 * 1. Use descriptive, keyword-rich filenames
 * 2. Include business/event name, category/type, and location
 * 3. Use hyphens to separate words (better than underscores for SEO)
 * 4. Keep filenames under 200 characters
 * 5. Use lowercase for consistency
 * 6. Include relevant keywords that users might search for
 * 7. Make filenames human-readable and meaningful
 * 
 * Examples of good SEO filenames:
 * - "marios-italian-restaurant-downtown-chicago-illinois-photo-1.jpg"
 * - "tech-startup-meetup-networking-event-san-francisco-photo-1.jpg"
 * - "organic-coffee-shop-cafe-austin-texas-photo-2.jpg"
 * 
 * This approach helps with:
 * - Google Image Search rankings
 * - Local SEO optimization
 * - Accessibility (screen readers)
 * - Content organization
 * - Search engine understanding of image content
 */