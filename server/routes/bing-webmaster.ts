import type { Express } from "express";

/**
 * Bing Webmaster Tools Integration Routes
 * Handles Bing verification, URL submission, and IndexNow protocol
 */
export function setupBingWebmasterRoutes(app: Express) {

  // Serve Bing verification file
  app.get('/BingSiteAuth.xml', (req, res) => {
    const bingVerificationCode = process.env.BING_VERIFICATION_CODE;
    
    if (!bingVerificationCode) {
      return res.status(404).send('Bing verification not configured');
    }

    res.setHeader('Content-Type', 'application/xml');
    res.send(`<?xml version="1.0"?>
<users>
  <user>${bingVerificationCode}</user>
</users>`);
  });

  // IndexNow endpoint for real-time URL submission to Bing
  app.post('/api/bing/indexnow', async (req, res) => {
    try {
      const { urls } = req.body;
      
      if (!urls || !Array.isArray(urls)) {
        return res.status(400).json({ 
          error: 'URLs array is required' 
        });
      }

      const indexNowKey = process.env.INDEXNOW_KEY;
      const host = req.get('host') || 'nextupnearme.com';

      if (!indexNowKey) {
        return res.status(500).json({ 
          error: 'IndexNow key not configured' 
        });
      }

      // Submit to IndexNow API
      const indexNowPayload = {
        host: host,
        key: indexNowKey,
        keyLocation: `https://${host}/${indexNowKey}.txt`,
        urlList: urls
      };

      const response = await fetch('https://api.indexnow.org/indexnow', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(indexNowPayload)
      });

      if (response.ok) {
        console.log(`[BING INDEXNOW] Successfully submitted ${urls.length} URLs to IndexNow`);
        res.json({ 
          success: true, 
          message: `${urls.length} URLs submitted to IndexNow`,
          urls: urls
        });
      } else {
        console.error(`[BING INDEXNOW] Failed to submit URLs:`, response.status, await response.text());
        res.status(500).json({ 
          error: 'Failed to submit URLs to IndexNow' 
        });
      }

    } catch (error) {
      console.error('[BING INDEXNOW] Error:', error);
      res.status(500).json({ 
        error: 'Internal server error during IndexNow submission' 
      });
    }
  });

  // Get Bing verification status
  app.get('/api/bing/verification-status', (req, res) => {
    const hasVerificationCode = !!process.env.BING_VERIFICATION_CODE;
    const hasIndexNowKey = !!process.env.INDEXNOW_KEY;
    
    res.json({
      bingVerified: hasVerificationCode,
      indexNowEnabled: hasIndexNowKey,
      verificationFile: hasVerificationCode ? '/BingSiteAuth.xml' : null,
      indexNowKeyFile: hasIndexNowKey ? `/${process.env.INDEXNOW_KEY}.txt` : null
    });
  });

  // Bulk URL submission for Bing (for admin use)
  app.post('/api/admin/bing/submit-urls', async (req, res) => {
    try {
      const { urls } = req.body;
      
      if (!urls || !Array.isArray(urls)) {
        return res.status(400).json({ 
          error: 'URLs array is required' 
        });
      }

      if (urls.length > 100) {
        return res.status(400).json({ 
          error: 'Maximum 100 URLs per request for Bing submission' 
        });
      }

      // Auto-submit via IndexNow for immediate indexing
      const indexNowKey = process.env.INDEXNOW_KEY;
      const host = req.get('host') || 'nextupnearme.com';

      if (indexNowKey) {
        const indexNowPayload = {
          host: host,
          key: indexNowKey,
          keyLocation: `https://${host}/${indexNowKey}.txt`,
          urlList: urls
        };

        try {
          const response = await fetch('https://api.indexnow.org/indexnow', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(indexNowPayload)
          });

          if (response.ok) {
            console.log(`[ADMIN BING] Successfully submitted ${urls.length} URLs via IndexNow`);
            res.json({ 
              success: true, 
              method: 'IndexNow',
              message: `${urls.length} URLs submitted to Bing via IndexNow`,
              urls: urls
            });
            return;
          }
        } catch (indexNowError) {
          console.error('[ADMIN BING] IndexNow submission failed:', indexNowError);
        }
      }

      // Fallback response
      res.json({ 
        success: false,
        message: 'Bing URL submission requires IndexNow configuration',
        urls: urls
      });

    } catch (error) {
      console.error('[ADMIN BING] Error:', error);
      res.status(500).json({ 
        error: 'Internal server error during Bing URL submission' 
      });
    }
  });
}