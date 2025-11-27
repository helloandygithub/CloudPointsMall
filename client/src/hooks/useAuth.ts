import { useState, useEffect } from 'react';

export interface User {
  userId: string;
  phone: string;
  name: string;
  pointBalance: number;
}

export function useAuth() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = () => {
      const auth = localStorage.getItem("cloudshare_auth");
      const userData = localStorage.getItem("cloudshare_user");
      
      if (auth && userData) {
        try {
          setUser(JSON.parse(userData));
          setIsLoggedIn(true);
        } catch (error) {
          // 如果用户数据解析失败，使用默认数据
          setUser({
            userId: 'user_123',
            phone: '13800000000',
            name: '用户123',
            pointBalance: 100
          });
          setIsLoggedIn(true);
        }
      } else if (auth) {
        // 如果只有认证标记，创建默认用户数据
        const defaultUser = {
          userId: 'user_123',
          phone: '13800000000',
          name: '用户123',
          pointBalance: 100
        };
        setUser(defaultUser);
        setIsLoggedIn(true);
        localStorage.setItem("cloudshare_user", JSON.stringify(defaultUser));
      } else {
        setIsLoggedIn(false);
        setUser(null);
      }
      setLoading(false);
    };

    checkAuth();

    // 监听认证状态变化
    const handleAuthChange = () => checkAuth();
    window.addEventListener("auth-change", handleAuthChange);

    return () => {
      window.removeEventListener("auth-change", handleAuthChange);
    };
  }, []);

  const logout = () => {
    localStorage.removeItem("cloudshare_auth");
    localStorage.removeItem("cloudshare_user");
    setIsLoggedIn(false);
    setUser(null);
    window.dispatchEvent(new Event("auth-change"));
  };

  return {
    isLoggedIn,
    user,
    loading,
    logout
  };
}
