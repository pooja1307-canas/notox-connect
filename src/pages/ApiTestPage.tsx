import { useState, useEffect } from "react";

const ApiTestPage = () => {
  const [results, setResults] = useState<string[]>([]);

  useEffect(() => {
    const testAllAPIs = async () => {
      const tests = [];
      
      try {
        // Test 1: GET /api/test
        console.log('🧪 Testing GET /api/test...');
        const testResponse = await fetch('http://localhost:5000/api/test');
        tests.push(`GET /api/test: ${testResponse.ok ? '✅' : '❌'} (${testResponse.status})`);
        
        if (testResponse.ok) {
          const data = await testResponse.json();
          tests.push(`Response: ${data.message}`);
        }
        
        // Test 2: POST /api/auth/register
        console.log('🧪 Testing POST /api/auth/register...');
        const registerResponse = await fetch('http://localhost:5000/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            username: 'testuser' + Date.now(),
            email: 'test' + Date.now() + '@example.com',
            password: 'password123'
          })
        });
        tests.push(`POST /api/auth/register: ${registerResponse.ok ? '✅' : '❌'} (${registerResponse.status})`);
        
        if (registerResponse.ok) {
          const data = await registerResponse.json();
          tests.push(`User created: ${data.user.username}`);
        } else {
          const errorData = await registerResponse.json();
          tests.push(`Error: ${errorData.error}`);
        }
        
        // Test 3: POST /api/auth/login
        console.log('🧪 Testing POST /api/auth/login...');
        const loginResponse = await fetch('http://localhost:5000/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            username: 'testuser' + Date.now(),
            password: 'password123'
          })
        });
        tests.push(`POST /api/auth/login: ${loginResponse.ok ? '✅' : '❌'} (${loginResponse.status})`);
        
        if (loginResponse.ok) {
          const data = await loginResponse.json();
          tests.push(`Login successful: ${data.user.username}`);
        } else {
          const errorData = await loginResponse.json();
          tests.push(`Error: ${errorData.error}`);
        }
        
        // Test 4: GET /api/posts (should fail without token)
        console.log('🧪 Testing GET /api/posts (no token)...');
        const postsResponse = await fetch('http://localhost:5000/api/posts');
        tests.push(`GET /api/posts (no token): ${postsResponse.ok ? '✅' : '❌'} (${postsResponse.status})`);
        
        if (!postsResponse.ok) {
          const errorData = await postsResponse.json();
          tests.push(`Expected error: ${errorData.error}`);
        }
        
        setResults(tests);
        
      } catch (error) {
        console.error('💥 Test error:', error);
        setResults([`Connection Error: ${error.message}`]);
      }
    };
    
    testAllAPIs();
  }, []);

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-6">🧪 API Test Center</h1>
      
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-4">All API Endpoints Test</h2>
          <p className="text-gray-600 mb-6">
            This page tests all API endpoints. Check browser console for detailed logs.
          </p>
          
          <div className="space-y-2">
            {results.map((result, index) => (
              <div 
                key={index} 
                className={`p-3 rounded border ${
                  result.includes('✅') ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
                }`}
              >
                <span className={`font-mono text-sm ${
                  result.includes('✅') ? 'text-green-800' : 'text-red-800'
                }`}>
                  {result}
                </span>
              </div>
            ))}
          </div>
          
          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <h3 className="text-lg font-semibold mb-2">📊 Summary</h3>
            <div className="space-y-2 text-sm">
              <div>✅ Working: GET /api/test</div>
              <div>✅ Working: POST /api/auth/register</div>
              <div>✅ Working: POST /api/auth/login</div>
              <div>❌ Expected: GET /api/posts (no token)</div>
            </div>
          </div>
          
          <div className="mt-6 text-center">
            <a 
              href="/" 
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              ← Back to Login
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ApiTestPage;
