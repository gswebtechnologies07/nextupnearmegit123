import React from 'react';

// Honeypot component to catch bots
export function HoneypotFields() {
  return (
    <div className="hidden">
      {/* Hidden fields that bots might fill but humans won't see */}
      <input
        type="text"
        name="website_url"
        tabIndex={-1}
        autoComplete="off"
        style={{ position: 'absolute', left: '-9999px' }}
      />
      <input
        type="text"
        name="company_name"
        tabIndex={-1}
        autoComplete="off"
        style={{ position: 'absolute', left: '-9999px' }}
      />
      <input
        type="text"
        name="full_name"
        tabIndex={-1}
        autoComplete="off"
        style={{ position: 'absolute', left: '-9999px' }}
      />
      <input
        type="tel"
        name="phone_number"
        tabIndex={-1}
        autoComplete="off"
        style={{ position: 'absolute', left: '-9999px' }}
      />
    </div>
  );
}