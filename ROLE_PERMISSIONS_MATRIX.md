# Admin Role Permissions Matrix - NextUpNearMe

## Quick Reference Table

| Permission / Action | Super Admin | Content Moderator | Business Support | Revenue Manager |
|-------------------|-------------|-----------------|-----------------|----------------|
| **Content Management** | | | | |
| Approve/Reject Listings | ✅ | ✅ | ❌ | ❌ |
| Flag Duplicate Content | ✅ | ✅ | ❌ | ❌ |
| Manage Business Categories | ✅ | ✅ | ❌ | ❌ |
| Archive Expired Listings | ✅ | ✅ | ❌ | ❌ |
| Handle Spam Reports | ✅ | ✅ | ❌ | ❌ |
| **Business Support** | | | | |
| View Business Accounts | ✅ | ❌ | ✅ | ❌ |
| Update Business Info | ✅ | ❌ | ✅ | ❌ |
| Send Notifications | ✅ | ❌ | ✅ | ❌ |
| Handle Support Tickets | ✅ | ❌ | ✅ | ❌ |
| Manage City Waitlists | ✅ | ❌ | ✅ | ❌ |
| **Revenue & Sponsorship** | | | | |
| View Revenue Reports | ✅ | ❌ | ❌ | ✅ |
| Manage Featured Slots | ✅ | ❌ | ❌ | ✅ |
| Handle Sponsorships | ✅ | ❌ | ❌ | ✅ |
| Access Payment Data | ✅ | ❌ | ❌ | ✅ |
| Performance Analytics | ✅ | ❌ | ❌ | ✅ |
| **System Administration** | | | | |
| Create/Delete Admin Accounts | ✅ | ❌ | ❌ | ❌ |
| Modify Global Settings | ✅ | ❌ | ❌ | ❌ |
| Access System Logs | ✅ | ❌ | ❌ | ❌ |
| Manage Branding/Homepage | ✅ | ❌ | ❌ | ❌ |
| Database Management | ✅ | ❌ | ❌ | ❌ |

---

## Role Definitions

### 1. Super Admin (Platform Owner)
**Suggested Count:** 1 person (you)
- **Full Access:** Complete platform control
- **Exclusive Powers:** Create admins, system settings, branding
- **Revenue Access:** Full financial dashboard and payout controls
- **Technical Access:** System logs, database, integrations

### 2. Content Moderator (Junior Admin A)
**Suggested Count:** 2-3 people
- **Primary Focus:** Listing quality and content moderation
- **Daily Tasks:**
  - Review pending business listings
  - Approve/reject new submissions
  - Flag duplicates and spam
  - Manage business type categories
  - Handle content violation reports
- **Cannot Access:** Revenue data, system settings, business accounts

### 3. Business Support Admin (Junior Admin B)
**Suggested Count:** 1-2 people
- **Primary Focus:** Customer service and communication
- **Daily Tasks:**
  - Help businesses update their information
  - Manage email notifications and campaigns
  - Handle customer support tickets
  - Oversee city waitlist signups
  - Assist with verification processes
- **Cannot Access:** Listing approvals, revenue reports, system settings

### 4. Revenue & Sponsorship Manager (Junior Admin C)
**Suggested Count:** 1-2 people
- **Primary Focus:** Business revenue and premium features
- **Daily Tasks:**
  - Track featured listing availability
  - Manage sponsorship campaigns
  - Monitor revenue performance
  - Handle premium upgrade requests
  - Generate business performance reports
- **Cannot Access:** Listing moderation, customer support, system administration

---

## Account Creation Process

### For Super Admin (You):
1. Go to `/admin` → **"Create Admin Account"**
2. Select role type and assign permissions
3. Enter admin details and credentials
4. Account is immediately active with role-based restrictions

### Login Process:
- **URL:** `/admin/login`
- All admin types use the same login endpoint
- Dashboard adapts based on role permissions
- Role-specific navigation and features

### Permission Enforcement:
- API endpoints check admin role before allowing actions
- UI elements are hidden/shown based on permissions
- Database queries are filtered by role capabilities
- Audit log tracks all admin actions with role context

---

*This matrix ensures clear separation of duties while maintaining operational efficiency for NextUpNearMe platform management.*