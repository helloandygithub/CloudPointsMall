import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getPointsActivitiesFromAPI, fetchActivitiesFromAPI, type PointsActivity } from "@/lib/activitiesApi";

export default function ActivitiesDebug() {
  const [activities, setActivities] = useState<PointsActivity[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [logs, setLogs] = useState<string[]>([]);

  const addLog = (message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs(prev => [...prev, `[${timestamp}] ${message}`]);
    console.log(message);
  };

  const testFetchActivities = async () => {
    setLoading(true);
    setError(null);
    setLogs([]);
    
    try {
      addLog('🔄 开始获取活动数据...');
      
      // 测试原始API调用
      addLog('📡 调用 fetchActivitiesFromAPI()...');
      const rawActivities = await fetchActivitiesFromAPI();
      addLog(`✅ 原始API返回 ${rawActivities.length} 个活动`);
      
      // 测试过滤后的活动
      addLog('🎯 调用 getPointsActivitiesFromAPI()...');
      const filteredActivities = await getPointsActivitiesFromAPI();
      addLog(`✅ 过滤后返回 ${filteredActivities.length} 个活动`);
      
      setActivities(filteredActivities);
      addLog('🎉 活动数据设置完成');
      
    } catch (err: any) {
      const errorMsg = err.message || '未知错误';
      addLog(`❌ 获取活动失败: ${errorMsg}`);
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    testFetchActivities();
  }, []);

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold">活动数据调试</h1>
        <p className="text-muted-foreground">
          调试前端活动数据获取功能
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* 控制面板 */}
        <Card>
          <CardHeader>
            <CardTitle>测试控制</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button 
              onClick={testFetchActivities} 
              disabled={loading}
              className="w-full"
            >
              {loading ? '获取中...' : '重新获取活动'}
            </Button>
            
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded text-red-700">
                错误: {error}
              </div>
            )}
            
            <div className="space-y-2">
              <h4 className="font-medium">统计信息</h4>
              <div className="text-sm space-y-1">
                <div>活动总数: {activities.length}</div>
                <div>加载状态: {loading ? '加载中' : '已完成'}</div>
                <div>错误状态: {error ? '有错误' : '正常'}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 日志面板 */}
        <Card>
          <CardHeader>
            <CardTitle>调试日志</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-gray-50 p-3 rounded max-h-64 overflow-y-auto">
              {logs.length === 0 ? (
                <div className="text-gray-500">暂无日志</div>
              ) : (
                <div className="space-y-1 text-sm font-mono">
                  {logs.map((log, index) => (
                    <div key={index}>{log}</div>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 活动列表 */}
      <Card>
        <CardHeader>
          <CardTitle>活动列表 ({activities.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {activities.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              {loading ? '加载中...' : '暂无活动数据'}
            </div>
          ) : (
            <div className="space-y-4">
              {activities.map((activity) => (
                <div key={activity.id} className="border rounded p-4 space-y-2">
                  <div className="flex justify-between items-start">
                    <h3 className="font-medium">{activity.name}</h3>
                    <span className={`px-2 py-1 rounded text-xs ${
                      activity.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                    }`}>
                      {activity.status}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600">{activity.description}</p>
                  <div className="flex justify-between text-sm">
                    <span>积分奖励: {activity.pointsReward}</span>
                    <span>类型: {activity.type}</span>
                  </div>
                  <div className="text-xs text-gray-500">
                    ID: {activity.id}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
