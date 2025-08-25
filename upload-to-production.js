const fs = require('fs');

// Get the first Nashville business from our development data
async function uploadNashvilleBusiness() {
  const businessData = {
    name: "The Modern Dog Company",
    description: "East Nashville boutique pet store specializing in high-quality pet food, treats, toys, and accessories for discerning pet owners.",
    category: "retail",
    address: "1200 Woodland St, Nashville, TN 37206",
    city: "Nashville",
    state: "TN",
    zipCode: "37206",
    phone: "(615) 555-0212",
    email: "hello@moderndogcompany.com",
    website: "https://moderndogcompany.com",
    status: "live",
    listingType: "business",
    tier: "basic-paid",
    isFeatured: false,
    ownerName: "Modern Dog Company",
    ownerEmail: "owner@moderndogcompany.com"
  };

  try {
    const response = await fetch('https://nextupnearme.com/api/businesses', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(businessData)
    });

    if (response.ok) {
      const result = await response.json();
      console.log('✅ Successfully uploaded:', result);
      return true;
    } else {
      const error = await response.text();
      console.log('❌ Upload failed:', error.substring(0, 200));
      return false;
    }
  } catch (error) {
    console.log('❌ Error:', error.message);
    return false;
  }
}

uploadNashvilleBusiness();