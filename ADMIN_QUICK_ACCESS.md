# Quick Account Access - NextUpNearMe

## Admin Console Access

### Current Admin Credentials
Access the admin console at: `/admin`

**Option 1:**
- Username: `admin`  
- Password: `admin123`

**Option 2:**
- Username: `nextupnearme`
- Password: `NextUp2024!`

### Admin Features Available:
- Business listings management
- User account oversight
- Static content management
- Analytics and reporting
- City launch management
- Featured business controls

---

## Business Dashboard Access

### Pre-configured Business Accounts
Access business dashboard at: `/business/dashboard`

**Tier 3 (Featured) Business Accounts:**

1. **Joe's Pizza**
   - Email: `joe@joespizza.com`
   - Password: `business123`
   - Business ID: `1`

2. **Sweat Society**  
   - Email: `sarah@sweatsociety.com`
   - Password: `business123`
   - Business ID: `2`

3. **Brew & Bites Café**
   - Email: `mike@brewandbites.com` 
   - Password: `business123`
   - Business ID: `3`

### Business Dashboard Features (Tier 3 Only):
- View analytics and performance metrics
- Update business information
- Manage photos and content
- View customer engagement data
- Access to premium features

---

## Quick Login URLs

- **Admin Console:** `yoursite.com/admin`
- **Business Login:** `yoursite.com/business/login`
- **Business Dashboard:** `yoursite.com/business/dashboard`

---

## Creating New Accounts

### New Admin Account:
Currently hardcoded in `server/routes.ts` and `server/routes/admin.ts`. To add new admin:
1. Update `ADMIN_CREDENTIALS` object
2. Add email to `ADMIN_EMAILS` object

### New Business Account:
1. Submit business through `/list-business` form
2. Set tier to "tier3" for dashboard access
3. System auto-creates login credentials
4. Business password defaults to "business123"

---

*Last Updated: August 20, 2025*