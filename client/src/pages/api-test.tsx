import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { API_ENDPOINTS, apiGet } from '@/lib/api';

interface TestResult {
  endpoint: string;
  status: 'pending' | 'success' | 'error';
  data?: any;
  error?: string;
  duration?: number;
}

export default function ApiTestPage() {
  const [results, setResults] = useState<TestResult[]>([]);
  const [isRunning, setIsRunning] = useState(false);

  const testEndpoints = [
    { name: '健康检查', endpoint: API_ENDPOINTS.health },
    { name: '活动列表', endpoint: API_ENDPOINTS.activities.list },
    { name: '活动测试', endpoint: API_ENDPOINTS.activities.test },
    { name: '商品分类', endpoint: API_ENDPOINTS.products.categories },
    { name: '商品测试', endpoint: API_ENDPOINTS.products.test },
    { name: '用户列表', endpoint: API_ENDPOINTS.users.list },
    { name: '用户统计', endpoint: API_ENDPOINTS.users.count },
    { name: '积分日志', endpoint: API_ENDPOINTS.points.logs },
    { name: '积分统计', endpoint: API_ENDPOINTS.points.stats },
    { name: '订单列表', endpoint: API_ENDPOINTS.orders.list },
    { name: '订单统计', endpoint: API_ENDPOINTS.orders.stats },
    { name: '数据库连接', endpoint: API_ENDPOINTS.database.connection },
    { name: 'API状态', endpoint: API_ENDPOINTS.test.status },
  ];

  const runSingleTest = async (endpoint: string) => {
    const startTime = Date.now();
    try {
      const data = await apiGet(endpoint);
      const duration = Date.now() - startTime;
      return {
        endpoint,
        status: 'success' as const,
        data,
        duration,
      };
    } catch (error: any) {
      const duration = Date.now() - startTime;
      return {
        endpoint,
        status: 'error' as const,
        error: error.message,
        duration,
      };
    }
  };

  const runAllTests = async () => {
    setIsRunning(true);
    setResults([]);

    for (const test of testEndpoints) {
      // 添加pending状态
      setResults(prev => [...prev, {
        endpoint: test.endpoint,
        status: 'pending'
      }]);

      const result = await runSingleTest(test.endpoint);
      
      // 更新结果
      setResults(prev => 
        prev.map(r => 
          r.endpoint === test.endpoint ? result : r
        )
      );
    }

    setIsRunning(false);
  };

  const getStatusBadge = (status: TestResult['status']) => {
    switch (status) {
      case 'pending':
        return <Badge variant="secondary">测试中...</Badge>;
      case 'success':
        return <Badge variant="default" className="bg-green-500">成功</Badge>;
      case 'error':
        return <Badge variant="destructive">失败</Badge>;
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold">API 联调测试</h1>
        <p className="text-muted-foreground">
          测试前后端API接口连接状态
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>测试控制</CardTitle>
          <CardDescription>
            点击按钮开始测试所有API接口
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button 
            onClick={runAllTests} 
            disabled={isRunning}
            className="w-full"
          >
            {isRunning ? '测试进行中...' : '开始测试'}
          </Button>
        </CardContent>
      </Card>

      {results.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>测试结果</CardTitle>
            <CardDescription>
              API接口测试结果详情
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {results.map((result, index) => (
              <div key={index} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="font-medium">
                      {testEndpoints.find(t => t.endpoint === result.endpoint)?.name}
                    </span>
                    {getStatusBadge(result.status)}
                  </div>
                  {result.duration && (
                    <span className="text-sm text-muted-foreground">
                      {result.duration}ms
                    </span>
                  )}
                </div>
                
                <div className="text-sm text-muted-foreground">
                  {result.endpoint}
                </div>

                {result.error && (
                  <div className="text-sm text-red-600 bg-red-50 p-2 rounded">
                    错误: {result.error}
                  </div>
                )}

                {result.data && (
                  <div className="text-sm bg-gray-50 p-2 rounded">
                    <pre className="whitespace-pre-wrap">
                      {JSON.stringify(result.data, null, 2)}
                    </pre>
                  </div>
                )}

                {index < results.length - 1 && <Separator />}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>API端点信息</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {testEndpoints.map((test, index) => (
              <div key={index} className="flex justify-between items-center">
                <span className="font-medium">{test.name}</span>
                <code className="text-sm bg-gray-100 px-2 py-1 rounded">
                  {test.endpoint}
                </code>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
