# Admin Console Quick Access

## Testing the Fix

The admin authentication issue has been resolved by updating the API request functions to automatically include admin tokens. Here's how to test:

### Step 1: Access Admin Console
1. Go to: https://nextupnearme.com/admin/login
2. Login with: `nextupnearme` / `NextUp2024!`

### Step 2: Test Company Information Update
1. Navigate to "Company Information" tab
2. Try saving any changes - should work without 401 error
3. All admin functions should now work properly

### What Was Fixed
- Updated `client/src/lib/queryClient.ts` to automatically include `Authorization: Bearer {admin_token}` headers
- All admin API calls now authenticate properly
- Both POST requests (apiRequest) and GET requests (query function) include admin tokens

### If Issues Persist
1. Clear browser cache and localStorage
2. Log out and log back in to refresh the admin token
3. Check browser console for any remaining authentication errors

The fix ensures all admin routes automatically receive proper authentication headers without manual configuration for each API call.