import { useEffect } from "react";

const SimpleTest = () => {
  useEffect(() => {
    const testDirect = async () => {
      console.log('🧪 Direct API test...');
      
      try {
        const response = await fetch('http://localhost:5000/api/test');
        console.log('Response status:', response.status);
        
        if (response.ok) {
          const data = await response.json();
          console.log('✅ SUCCESS:', data);
          document.body.innerHTML = `<div style="color: green; font-size: 20px;">✅ API Connected: ${data.message}</div>`;
        } else {
          console.log('❌ FAILED');
          document.body.innerHTML = `<div style="color: red; font-size: 20px;">❌ API Failed: ${response.status}</div>`;
        }
      } catch (error) {
        console.error('💥 ERROR:', error);
        document.body.innerHTML = `<div style="color: red; font-size: 20px;">💥 Connection Error: ${error.message}</div>`;
      }
    };
    
    testDirect();
  }, []);

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold">Simple API Test</h1>
      <p>Check console and page for results</p>
    </div>
  );
};

export default SimpleTest;
