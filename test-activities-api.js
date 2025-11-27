// 测试活动API调用
const API_BASE_URL = 'http://localhost:3001/api';

async function testActivitiesAPI() {
  try {
    console.log('🔄 Testing activities API...');
    
    const response = await fetch(`${API_BASE_URL}/independent-activities/list`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Origin': 'http://localhost:5002'
      },
      credentials: 'include',
    });

    console.log('Response status:', response.status);
    console.log('Response headers:', Object.fromEntries(response.headers.entries()));

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();
    console.log('✅ API Response:', data);
    console.log('📊 Activities count:', data.count);
    
    if (data.data && data.data.length > 0) {
      console.log('🎯 First activity:', data.data[0]);
    }
    
    return data;
  } catch (error) {
    console.error('❌ API Test failed:', error);
    throw error;
  }
}

// 运行测试
testActivitiesAPI()
  .then(() => console.log('✅ Test completed successfully'))
  .catch(() => console.log('❌ Test failed'));
