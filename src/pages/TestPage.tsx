import { useState, useEffect } from "react";

const TestPage = () => {
  const [result, setResult] = useState("");

  useEffect(() => {
    const testAPI = async () => {
      try {
        console.log('🧪 Testing API from TestPage...');
        
        // Test simple GET
        const testResponse = await fetch('http://localhost:5000/api/test');
        console.log('Test status:', testResponse.status);
        
        if (testResponse.ok) {
          const testData = await testResponse.json();
          console.log('✅ Test API working:', testData);
          setResult("✅ API Connected: " + testData.message);
        } else {
          console.log('❌ Test API failed');
          setResult("❌ API Failed");
        }
        
        // Test POST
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
        
        console.log('Register status:', registerResponse.status);
        
        if (registerResponse.ok) {
          const registerData = await registerResponse.json();
          console.log('✅ Register API working:', registerData);
        } else {
          const errorData = await registerResponse.json();
          console.log('❌ Register API failed:', errorData);
        }
        
      } catch (error) {
        console.error('💥 Test error:', error);
        setResult("❌ Connection Error: " + error.message);
      }
    };
    
    testAPI();
  }, []);

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">API Connection Test</h1>
      <div className="p-4 bg-gray-100 rounded-lg">
        <h2 className="text-lg font-semibold mb-2">Result:</h2>
        <p className="text-lg">{result}</p>
        <p className="text-sm text-gray-600 mt-2">
          Check browser console for detailed logs
        </p>
      </div>
    </div>
  );
};

export default TestPage;
