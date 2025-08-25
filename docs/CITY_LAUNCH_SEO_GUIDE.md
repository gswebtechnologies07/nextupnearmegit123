# City Launch SEO Setup Guide

## Quick Setup for New Cities

When launching a new city, simply add it to the `shared/city-seo-config.ts` file to get automatic SEO optimization.

## Configuration Structure

Each city needs the following configuration:

```typescript
'city-slug': {
  city: 'City Name',
  state: 'ST', 
  nickname: 'City Nickname', // Optional
  title: 'SEO Title',
  description: 'SEO Description', 
  keywords: 'SEO Keywords',
  neighborhoods: [
    { name: 'Neighborhood 1', description: 'what it's known for' },
    { name: 'Neighborhood 2', description: 'what it's known for' },
    // 2-4 key neighborhoods
  ],
  introText: {
    heading: 'City Intro Heading',
    mainParagraph: 'Main description with neighborhoods',
    subParagraph: 'Call to action text'
  }
}
```

## What Gets Automatically Optimized

1. **SEO Meta Tags**: Custom title, description, keywords
2. **Structured Data**: Local business schema and ItemList schema
3. **City Landing Page**: Custom intro section with neighborhood targeting
4. **Local Keywords**: City-specific "opening soon" optimization

## SEO Best Practices for Cities

### Title Format
`Coming Soon to [City] – New Restaurants & Shops Opening Soon | NextUpNearMe`

### Description Format
- Mention the city's personality/vibe
- Include 2-3 specific neighborhoods
- Use "opening soon", "launching", "new businesses"
- End with city nickname or full name

### Keywords Format
`restaurants opening soon [City], new businesses in [City], shops opening soon [City], [City] coming soon, [City] business directory, [nickname] new openings, [City] local businesses`

### Neighborhoods
- Choose 2-4 most recognizable/popular areas
- Include what each is known for (dining, shopping, etc.)
- Use in both description and intro text

### Intro Text
- **Heading**: "[City]'s [Adjective] New Businesses Opening Soon"
- **Main Paragraph**: Mention city personality, business types, and weave in neighborhood names with their specialties
- **Sub Paragraph**: Standard call-to-action about early access and grand openings

## Examples

See Atlanta, Austin, Chicago, and New York configurations in the config file for reference.

## Adding a New City

1. Add city slug to `LIVE_CITIES` array in `city-listings.tsx`
2. Add city mapping in `cityNameMap` for API calls  
3. Add city configuration to `CITY_SEO_CONFIGS`
4. Test the `/city/[city-slug]` page

That's it! The city will automatically get optimized SEO content.