// 生产环境活动数据管理Hook
import { useState, useEffect, useCallback } from 'react';
import { getActiveActivities, getAllActivities, getActivitiesByCategory, type PointsActivity } from '@/lib/api/activities';

export function useActiveActivities() {
  const [activities, setActivities] = useState<PointsActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchActivities = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getActiveActivities();
      setActivities(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : '获取活动失败');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchActivities();
  }, [fetchActivities]);

  return {
    activities,
    loading,
    error,
    refetch: fetchActivities
  };
}

export function useAllActivities() {
  const [activities, setActivities] = useState<PointsActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchActivities = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getAllActivities();
      setActivities(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : '获取活动失败');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchActivities();
  }, [fetchActivities]);

  return {
    activities,
    loading,
    error,
    refetch: fetchActivities
  };
}

export function useActivitiesByCategory(category: 'points' | 'subsidy') {
  const [activities, setActivities] = useState<PointsActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchActivities = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getActivitiesByCategory(category);
      setActivities(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : '获取活动失败');
    } finally {
      setLoading(false);
    }
  }, [category]);

  useEffect(() => {
    fetchActivities();
  }, [fetchActivities]);

  return {
    activities,
    loading,
    error,
    refetch: fetchActivities
  };
}

// WebSocket实时更新Hook
export function useActivityUpdates() {
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  useEffect(() => {
    // 在生产环境中，这里会连接WebSocket
    const ws = new WebSocket(process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:3001/activities');
    
    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'ACTIVITY_UPDATED') {
        setLastUpdate(new Date());
        // 触发全局状态更新
        window.dispatchEvent(new CustomEvent('activityUpdated', { detail: data.activity }));
      }
    };

    return () => {
      ws.close();
    };
  }, []);

  return lastUpdate;
}
