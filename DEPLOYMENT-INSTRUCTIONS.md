# 🚀 Production Deployment Instructions

## Critical: Data Migration Required

**⚠️ IMPORTANT**: Replit deployments only copy your code and schema, NOT your database data. Your 96 real Atlanta businesses will NOT automatically transfer to production.

## Before Deployment

### 1. Export Your Real Data
```bash
# Run this in your development environment
node export-production-data.js
```
This creates a file like `production-data-export-2025-08-23.json` containing:
- ✅ All 96 real Atlanta businesses
- ✅ Real cities (Atlanta, Decatur) 
- ✅ Testimonials and configuration
- ❌ No fake/test data

### 2. Verify Export
Check the generated file contains your real data:
- Should show 96 businesses from Atlanta/Decatur
- Should NOT contain any Chicago or fake businesses

## During Deployment

### 3. Deploy Your App
Use Replit's deployment feature as normal. Your code and schema will deploy, but you'll have an empty database.

### 4. Import Real Data to Production
After deployment, in your production environment:
```bash
# Upload your export file to production environment
# Then run:
node import-production-data.js production-data-export-2025-08-23.json
```

## Safety Measures Implemented

### ✅ Fake Data Blocked
- Seed functions now block in production
- Test business creation routes disabled in production
- Warning messages added to prevent accidents

### ✅ Real Data Protected  
- Export script only includes Atlanta/Decatur data
- Import script safely handles conflicts
- Production data validation included

## Post-Deployment Verification

After importing, verify your production database:
1. Check business count: Should be 96 
2. Check cities: Should only be Atlanta/Decatur
3. Check no fake data: No Chicago businesses
4. Test your live site: All real businesses should appear

## Files Created
- `export-production-data.js` - Exports real data from dev
- `import-production-data.js` - Imports real data to production  
- Updated `server/seed-data.ts` - Blocks fake data in production

## Result
Your production site will have **identical real data** to development - 96 authentic Atlanta businesses, no fake data, no empty database!