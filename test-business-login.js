// Test business login credentials for NextUpNearMe
// Updated 2025-08-20 - Using actual database businesses

const testCredentials = [
  {
    name: "Login Test Restaurant",
    email: "owner@logintest.com", 
    password: "0qamkvngrd8f.E0HGQUIO0HO123!",
    businessId: "258a6131-6ab0-4bec-843b-b81d46d03f6a"
  },
  {
    name: "Top barber",
    email: "tl@mail.com",
    password: ".cw1myfdyvbw0.XJUUXD5N9J123!",
    businessId: "c56a2b51-8d1a-4b6f-926e-ca49c8cd2f46"
  }
];

async function testLogin(credentials) {
  try {
    const response = await fetch('http://localhost:5000/api/business/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: credentials.email,
        password: credentials.password
      })
    });
    
    const result = await response.json();
    
    if (response.ok) {
      console.log(`✅ ${credentials.name} (${credentials.email}): Login successful`);
      console.log(`   Token: ${result.token}`);
      console.log(`   Business ID: ${result.business.id}`);
    } else {
      console.log(`❌ ${credentials.name} (${credentials.email}): ${result.message}`);
    }
  } catch (error) {
    console.log(`❌ ${credentials.name} (${credentials.email}): ${error.message}`);
  }
}

async function runTests() {
  console.log("Testing business login credentials...\n");
  
  for (const credentials of testCredentials) {
    await testLogin(credentials);
  }
  
  console.log("\nTest completed.");
}

// Run tests if script is executed directly
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

if (import.meta.url === `file://${process.argv[1]}`) {
  runTests();
}

export { testCredentials, testLogin, runTests };