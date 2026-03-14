// Test direct API connection from browser context
const testConnection = async () => {
  console.log('🧪 Testing API connection...');
  
  try {
    // Test basic connection
    console.log('1. Testing basic connection...');
    const response = await fetch('http://localhost:5000/api/auth/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        username: 'testuser' + Date.now(),
        email: 'test' + Date.now() + '@example.com',
        password: 'password123'
      })
    });
    
    console.log('Response status:', response.status);
    console.log('Response headers:', [...response.headers.entries()]);
    
    const data = await response.json();
    console.log('Response data:', data);
    
    if (response.ok) {
      console.log('✅ API connection successful');
    } else {
      console.log('❌ API connection failed:', data.error);
    }
    
  } catch (error) {
    console.error('❌ Connection error:', error);
    console.log('Possible issues:');
    console.log('1. Server not running on port 5000');
    console.log('2. CORS not configured properly');
    console.log('3. Network/firewall blocking connection');
  }
};

testConnection();
