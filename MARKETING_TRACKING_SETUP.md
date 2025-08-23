# Marketing Tracking IDs Setup Guide

This guide shows you exactly how to get the tracking IDs needed for Google Analytics, Meta (Facebook) Pixel, and TikTok Pixel integration.

## 🔍 Google Analytics 4 (GA4) Measurement ID

### Step 1: Access Google Analytics
1. Go to [Google Analytics](https://analytics.google.com/)
2. Sign in with your Google account
3. If you don't have an account, click "Start measuring" to create one

### Step 2: Create or Select Property
1. **If creating new**: Click "Start measuring" → Enter account name → Create property
2. **If existing**: Select your website property from the dropdown

### Step 3: Get Measurement ID
1. In the left sidebar, click **Admin** (gear icon)
2. In the **Property** column, click **Data Streams**
3. Click on your website stream (or create one if none exists)
4. Your **Measurement ID** starts with `G-` (example: `G-ABC123XYZ`)
5. Copy this ID - this is your `VITE_GA4_MEASUREMENT_ID`

**Environment Variable:**
```
VITE_GA4_MEASUREMENT_ID=G-ABC123XYZ
```

---

## 📘 Meta Pixel ID (Facebook Ads)

### Step 1: Access Meta Business Manager
1. Go to [Meta Business Manager](https://business.facebook.com/)
2. Sign in with your Facebook account
3. If you don't have a business account, click "Create Account"

### Step 2: Navigate to Events Manager
1. In the top menu, click **All Tools**
2. Under **Measure & Report**, click **Events Manager**
3. Or go directly to [Events Manager](https://business.facebook.com/events_manager2/)

### Step 3: Create or Select Pixel
1. **If creating new**: Click **Connect Data Sources** → **Web** → **Meta Pixel** → **Connect**
2. **If existing**: Select your existing pixel from the list

### Step 4: Get Pixel ID
1. Click on your pixel name
2. In the **Settings** tab, you'll see your **Pixel ID**
3. It's a 15-16 digit number (example: `123456789012345`)
4. Copy this number - this is your `VITE_META_PIXEL_ID`

**Environment Variable:**
```
VITE_META_PIXEL_ID=123456789012345
```

---

## 🎵 TikTok Pixel ID

### Step 1: Access TikTok Ads Manager
1. Go to [TikTok Ads Manager](https://ads.tiktok.com/)
2. Sign in with your TikTok account
3. If you don't have a business account, click "Create an Ad Account"

### Step 2: Navigate to Events
1. In the left sidebar, click **Assets**
2. Click **Events** from the dropdown menu
3. Or go directly to the Events section in your ads dashboard

### Step 3: Create or Select Pixel
1. **If creating new**: Click **Create Pixel** → **Web** → Enter website URL → **Create**
2. **If existing**: Select your existing pixel from the list

### Step 4: Get Pixel ID
1. Click on your pixel name
2. In the pixel details, you'll see the **Pixel ID**
3. It starts with `C` followed by numbers (example: `C12345678901234567890`)
4. Copy this ID - this is your `VITE_TIKTOK_PIXEL_ID`

**Environment Variable:**
```
VITE_TIKTOK_PIXEL_ID=C12345678901234567890
```

---

## 🏷️ Google Tag Manager (Optional but Recommended)

### Step 1: Access Google Tag Manager
1. Go to [Google Tag Manager](https://tagmanager.google.com/)
2. Sign in with your Google account

### Step 2: Create or Select Container
1. **If creating new**: Click **Create Account** → Enter account and container name → Select **Web** → **Create**
2. **If existing**: Select your website container

### Step 3: Get Container ID
1. In your container dashboard, the **Container ID** is displayed at the top
2. It starts with `GTM-` (example: `GTM-ABC123D`)
3. Copy this ID - this is your `VITE_GTM_ID`

**Environment Variable:**
```
VITE_GTM_ID=GTM-ABC123D
```

---

## 📝 Setting Up Environment Variables

### Step 1: Create .env File
1. In your project root, create a `.env` file (if it doesn't exist)
2. Add your tracking IDs:

```env
# Marketing Analytics Configuration
VITE_GA4_MEASUREMENT_ID=G-ABC123XYZ
VITE_META_PIXEL_ID=123456789012345
VITE_TIKTOK_PIXEL_ID=C12345678901234567890
VITE_GTM_ID=GTM-ABC123D

# Enable debug mode in development
VITE_ANALYTICS_DEBUG=true
```

### Step 2: Restart Your Application
1. Stop your development server (`Ctrl+C`)
2. Restart it to load the new environment variables

### Step 3: Test Your Setup
1. Visit `/analytics-test` in your browser
2. Check that all tracking IDs show as "Configured"
3. Click the test buttons to verify tracking is working

---

## 🧪 Testing Your Tracking

### Google Analytics 4
1. Open [Google Analytics Real-time reports](https://analytics.google.com/analytics/web/#/realtime)
2. Click test buttons on `/analytics-test`
3. Verify events appear in Real-time Events

### Meta Pixel
1. Install [Facebook Pixel Helper](https://chrome.google.com/webstore/detail/facebook-pixel-helper/fdgfkebogiimcoedlicjlajpkdmockpc) Chrome extension
2. Visit your website and check the extension shows the pixel is active
3. Go to [Meta Events Manager](https://business.facebook.com/events_manager2/) → Test Events
4. Click test buttons and verify events appear

### TikTok Pixel
1. Install [TikTok Pixel Helper](https://chrome.google.com/webstore/detail/tiktok-pixel-helper/aelgobmabdmlfmiblddjfnjodalhidnn) Chrome extension
2. Enable Test Mode in [TikTok Events Manager](https://ads.tiktok.com/help/article/events-manager)
3. Click test buttons and verify events appear in Events Manager

---

## 🚨 Important Notes

- **Keep IDs Secure**: Never commit your `.env` file to version control
- **Testing**: Use browser extensions to verify pixels are firing correctly
- **Data Processing**: It may take 24-48 hours for data to appear in full reports
- **Compliance**: Ensure you have proper privacy policies and cookie consent
- **Verification**: Use the debug console (F12) to see tracking events in development mode

---

## 📞 Need Help?

If you encounter issues:
1. Double-check your IDs are correct and properly formatted
2. Ensure your `.env` file is in the project root
3. Verify the environment variables are loading on `/analytics-test`
4. Check browser developer console for any error messages
5. Use the browser extensions to debug pixel firing

Your NextUpNearMe platform will now track user interactions across all major advertising platforms!