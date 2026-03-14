// Test simple API connection
const testAPI = async () => {
  console.log('🧪 Testing simple API...');
  
  try {
    // Test GET first
    console.log('1. Testing GET /api/test...');
    const getResponse = await fetch('http://localhost:5000/api/test');
    console.log('GET status:', getResponse.status);
    const getData = await getResponse.json();
    console.log('GET data:', getData);
    
    // Test POST
    console.log('2. Testing POST /api/auth/register...');
    const postResponse = await fetch('http://localhost:5000/api/auth/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123'
      })
    });
    
    console.log('POST status:', postResponse.status);
    const postData = await postResponse.json();
    console.log('POST data:', postData);
    
  } catch (error) {
    console.error('❌ Connection error:', error.message);
  }
};

testAPI();
