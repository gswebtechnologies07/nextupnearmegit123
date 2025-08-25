// AMP Validation Utilities for NextUpNearMe
// Tools for validating AMP HTML and troubleshooting issues

import { spawn } from 'child_process';

export interface AMPValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  url: string;
}

// Validate AMP HTML using AMP Validator
export async function validateAMPHTML(html: string, url: string): Promise<AMPValidationResult> {
  return new Promise((resolve) => {
    const result: AMPValidationResult = {
      isValid: true,
      errors: [],
      warnings: [],
      url
    };

    // Basic AMP validation checks (client-side validation)
    const basicValidation = performBasicAMPValidation(html);
    result.errors.push(...basicValidation.errors);
    result.warnings.push(...basicValidation.warnings);
    result.isValid = basicValidation.isValid && result.errors.length === 0;

    resolve(result);
  });
}

// Basic AMP validation without external validator
function performBasicAMPValidation(html: string): { isValid: boolean; errors: string[]; warnings: string[] } {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Check for required AMP attributes
  if (!html.includes('<html ⚡') && !html.includes('<html amp')) {
    errors.push('Missing AMP attribute on <html> tag');
  }

  // Check for required AMP runtime script
  if (!html.includes('https://cdn.ampproject.org/v0.js')) {
    errors.push('Missing required AMP runtime script');
  }

  // Check for AMP boilerplate
  if (!html.includes('amp-boilerplate')) {
    errors.push('Missing AMP boilerplate CSS');
  }

  // Check viewport meta tag
  if (!html.includes('width=device-width')) {
    errors.push('Missing or incorrect viewport meta tag');
  }

  // Check for canonical link
  if (!html.includes('rel="canonical"')) {
    warnings.push('Missing canonical link');
  }

  // Check for forbidden tags
  const forbiddenTags = ['<script', '<form', '<input', '<link rel="stylesheet"'];
  forbiddenTags.forEach(tag => {
    if (html.includes(tag) && !isAllowedAMPScript(html, tag)) {
      if (tag === '<script') {
        errors.push(`Forbidden script tag found. Only AMP runtime scripts are allowed.`);
      } else {
        errors.push(`Forbidden HTML tag: ${tag}`);
      }
    }
  });

  // Check for inline styles (should be in <style amp-custom>)
  const inlineStyleMatches = html.match(/style="[^"]*"/g);
  if (inlineStyleMatches && inlineStyleMatches.length > 5) {
    warnings.push('Consider moving inline styles to <style amp-custom> for better performance');
  }

  // Check CSS size (AMP limit is 50KB)
  const customStyleMatch = html.match(/<style amp-custom>([\s\S]*?)<\/style>/);
  if (customStyleMatch) {
    const cssSize = new Blob([customStyleMatch[1]]).size;
    if (cssSize > 50000) {
      errors.push(`Custom CSS exceeds 50KB limit (${Math.round(cssSize / 1000)}KB)`);
    } else if (cssSize > 40000) {
      warnings.push(`Custom CSS is approaching 50KB limit (${Math.round(cssSize / 1000)}KB)`);
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings
  };
}

// Check if script tag is allowed in AMP
function isAllowedAMPScript(html: string, scriptTag: string): boolean {
  const ampScriptPatterns = [
    'https://cdn.ampproject.org/',
    'application/ld+json',
    'amp-custom',
    'amp-boilerplate'
  ];

  return ampScriptPatterns.some(pattern => 
    html.includes(pattern) && html.indexOf(pattern) < html.indexOf(scriptTag) + 100
  );
}

// Validate multiple AMP pages
export async function validateAMPSite(): Promise<{ [key: string]: AMPValidationResult }> {
  const results: { [key: string]: AMPValidationResult } = {};

  // Test URLs to validate
  const testUrls = [
    { path: '/amp/', name: 'Home' },
    { path: '/amp/categories', name: 'Categories' },
    { path: '/amp/just-opened', name: 'Just Opened' },
    { path: '/amp/categories/food-drink', name: 'Food & Drink Category' }
  ];

  for (const testUrl of testUrls) {
    try {
      // In a real implementation, you would fetch the HTML from the server
      // For now, we'll simulate validation
      const mockHTML = generateMockAMPHTML(testUrl.path);
      results[testUrl.name] = await validateAMPHTML(mockHTML, testUrl.path);
    } catch (error) {
      results[testUrl.name] = {
        isValid: false,
        errors: [`Failed to validate: ${error}`],
        warnings: [],
        url: testUrl.path
      };
    }
  }

  return results;
}

// Generate mock AMP HTML for validation (in real implementation, fetch from server)
function generateMockAMPHTML(path: string): string {
  return `<!doctype html>
<html ⚡ lang="en">
<head>
  <meta charset="utf-8">
  <script async src="https://cdn.ampproject.org/v0.js"></script>
  <title>Test AMP Page</title>
  <link rel="canonical" href="https://www.nextupnearme.com${path}">
  <meta name="viewport" content="width=device-width,minimum-scale=1,initial-scale=1">
  <style amp-boilerplate>body{-webkit-animation:-amp-start 8s steps(1,end) 0s 1 normal both;-moz-animation:-amp-start 8s steps(1,end) 0s 1 normal both;-ms-animation:-amp-start 8s steps(1,end) 0s 1 normal both;animation:-amp-start 8s steps(1,end) 0s 1 normal both}@-webkit-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@-moz-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@-ms-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@-o-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}</style><noscript><style amp-boilerplate>body{-webkit-animation:none;-moz-animation:none;-ms-animation:none;animation:none}</style></noscript>
  <style amp-custom>body{font-family:Arial,sans-serif}</style>
</head>
<body>
  <h1>Test AMP Page</h1>
  <p>This is a test AMP page for validation.</p>
</body>
</html>`;
}

// AMP Testing Utilities
export class AMPTester {
  private baseUrl: string;

  constructor(baseUrl = 'http://localhost:5000') {
    this.baseUrl = baseUrl;
  }

  // Test AMP page loading times
  async testAMPPerformance(path: string): Promise<{ loadTime: number; status: number }> {
    const startTime = Date.now();
    
    try {
      const response = await fetch(`${this.baseUrl}${path}`);
      const endTime = Date.now();
      
      return {
        loadTime: endTime - startTime,
        status: response.status
      };
    } catch (error) {
      return {
        loadTime: -1,
        status: 500
      };
    }
  }

  // Test all AMP pages
  async runAMPTests(): Promise<{ [key: string]: any }> {
    const testResults: { [key: string]: any } = {};

    const testPaths = [
      '/amp/',
      '/amp/categories',
      '/amp/just-opened',
      '/amp/categories/food-drink'
    ];

    for (const path of testPaths) {
      const performance = await this.testAMPPerformance(path);
      testResults[path] = {
        performance,
        path
      };
    }

    return testResults;
  }
}

// Console logging for AMP validation results
export function logAMPValidationResults(results: { [key: string]: AMPValidationResult }): void {
  console.log('\n=== AMP Validation Results ===');
  
  for (const [pageName, result] of Object.entries(results)) {
    console.log(`\n📄 ${pageName} (${result.url})`);
    console.log(`Status: ${result.isValid ? '✅ Valid' : '❌ Invalid'}`);
    
    if (result.errors.length > 0) {
      console.log('🚨 Errors:');
      result.errors.forEach(error => console.log(`  - ${error}`));
    }
    
    if (result.warnings.length > 0) {
      console.log('⚠️  Warnings:');
      result.warnings.forEach(warning => console.log(`  - ${warning}`));
    }
  }
  
  const validPages = Object.values(results).filter(r => r.isValid).length;
  const totalPages = Object.keys(results).length;
  
  console.log(`\n📊 Summary: ${validPages}/${totalPages} pages are AMP valid\n`);
}