// Test server connection
const testServer = async () => {
  console.log('🧪 Testing server connection...');
  
  try {
    // Test the test route
    console.log('1. Testing GET /api/test...');
    const testResponse = await fetch('http://localhost:5000/api/test');
    console.log('Test response status:', testResponse.status);
    
    if (testResponse.ok) {
      const testData = await testResponse.json();
      console.log('✅ Test route working:', testData);
    } else {
      console.log('❌ Test route failed');
    }
    
    // Test the register route
    console.log('2. Testing POST /api/auth/register...');
    const registerResponse = await fetch('http://localhost:5000/api/auth/register', {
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
    
    console.log('Register response status:', registerResponse.status);
    
    if (registerResponse.ok) {
      const registerData = await registerResponse.json();
      console.log('✅ Register route working:', registerData);
    } else {
      const errorData = await registerResponse.json();
      console.log('❌ Register route failed:', errorData);
    }
    
  } catch (error) {
    console.error('💥 Connection error:', error.message);
  }
};

testServer();
