import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  Building,
  Star,
  Phone,
  Mail,
  MapPin,
  Plus,
  Edit,
  Eye,
  Search
} from "lucide-react";

interface Supplier {
  id: string;
  name: string;
  code: string;
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  rating: number;
  status: 'active' | 'inactive' | 'blacklisted';
  category: string;
  totalOrders: number;
  totalAmount: number;
  lastOrderDate?: string;
  createdAt: string;
}

export function SupplierManagement() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const [suppliers, setSuppliers] = useState<Supplier[]>([
    {
      id: '1',
      name: '苹果官方授权经销商',
      code: 'SUP001',
      contactPerson: '张经理',
      phone: '400-123-4567',
      email: 'zhang@apple-dealer.com',
      address: '北京市朝阳区xxx大厦',
      rating: 4.8,
      status: 'active',
      category: '电子产品',
      totalOrders: 156,
      totalAmount: 2580000,
      lastOrderDate: new Date().toISOString(),
      createdAt: new Date(Date.now() - 86400000 * 30).toISOString()
    },
    {
      id: '2',
      name: '华为企业服务商',
      code: 'SUP002',
      contactPerson: '李总监',
      phone: '400-987-6543',
      email: 'li@huawei-partner.com',
      address: '深圳市南山区xxx科技园',
      rating: 4.6,
      status: 'active',
      category: '通信设备',
      totalOrders: 89,
      totalAmount: 1890000,
      lastOrderDate: new Date(Date.now() - 86400000 * 3).toISOString(),
      createdAt: new Date(Date.now() - 86400000 * 60).toISOString()
    }
  ]);

  const loadSuppliersData = async () => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
    } catch (error) {
      toast({
        title: "加载失败",
        description: "无法加载供应商数据",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      active: { variant: 'default' as const, label: '合作中' },
      inactive: { variant: 'secondary' as const, label: '暂停合作' },
      blacklisted: { variant: 'destructive' as const, label: '黑名单' }
    };
    const config = statusConfig[status as keyof typeof statusConfig];
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const renderStarRating = (rating: number) => {
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-4 w-4 ${
              star <= rating ? 'text-yellow-400 fill-current' : 'text-slate-300'
            }`}
          />
        ))}
        <span className="text-sm text-slate-600 ml-1">{rating}</span>
      </div>
    );
  };

  const filteredSuppliers = suppliers.filter(supplier => {
    const matchesSearch = !searchTerm || 
      supplier.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      supplier.code.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = !statusFilter || supplier.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  useEffect(() => {
    loadSuppliersData();
  }, []);

  if (loading) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600">加载供应商数据中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* 供应商统计 */}
      <div className="grid md:grid-cols-4 gap-6">
        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600 font-medium">总供应商</p>
                <p className="text-3xl font-bold text-blue-700">{suppliers.length}</p>
                <p className="text-xs text-slate-500 mt-1">合作伙伴</p>
              </div>
              <Building className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-600 font-medium">活跃供应商</p>
                <p className="text-3xl font-bold text-green-700">{suppliers.filter(s => s.status === 'active').length}</p>
                <p className="text-xs text-slate-500 mt-1">正在合作</p>
              </div>
              <Building className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-purple-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-600 font-medium">采购总额</p>
                <p className="text-3xl font-bold text-purple-700">¥{(suppliers.reduce((sum, s) => sum + s.totalAmount, 0) / 10000).toFixed(1)}万</p>
                <p className="text-xs text-slate-500 mt-1">累计采购</p>
              </div>
              <Building className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-orange-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-orange-600 font-medium">平均评分</p>
                <p className="text-3xl font-bold text-orange-700">{(suppliers.reduce((sum, s) => sum + s.rating, 0) / suppliers.length).toFixed(1)}</p>
                <p className="text-xs text-slate-500 mt-1">供应商评分</p>
              </div>
              <Star className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 操作栏 */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                添加供应商
              </Button>
            </div>
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input 
                  type="text" 
                  placeholder="搜索供应商..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 border rounded-lg w-64 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <select 
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">全部状态</option>
                <option value="active">合作中</option>
                <option value="inactive">暂停合作</option>
                <option value="blacklisted">黑名单</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 供应商列表 */}
      <div className="grid gap-4">
        {filteredSuppliers.map((supplier) => (
          <Card key={supplier.id}>
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4 flex-1">
                  <div className="p-3 bg-blue-100 rounded-full">
                    <Building className="h-6 w-6 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold">{supplier.name}</h3>
                      <Badge variant="outline">{supplier.code}</Badge>
                      {getStatusBadge(supplier.status)}
                    </div>
                    
                    <div className="grid md:grid-cols-2 gap-4 mb-4">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm">
                          <Phone className="h-4 w-4 text-slate-500" />
                          <span>{supplier.contactPerson}</span>
                          <span className="text-slate-500">•</span>
                          <span>{supplier.phone}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <Mail className="h-4 w-4 text-slate-500" />
                          <span>{supplier.email}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <MapPin className="h-4 w-4 text-slate-500" />
                          <span>{supplier.address}</span>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-slate-600">供应商评分</span>
                          {renderStarRating(supplier.rating)}
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-slate-600">商品类别</span>
                          <Badge variant="outline">{supplier.category}</Badge>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-slate-600">合作订单</span>
                          <span className="font-medium">{supplier.totalOrders} 单</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-slate-600">采购总额</span>
                          <span className="font-medium text-green-600">¥{supplier.totalAmount.toLocaleString()}</span>
                        </div>
                        {supplier.lastOrderDate && (
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-slate-600">最近订单</span>
                            <span className="text-sm">{new Date(supplier.lastOrderDate).toLocaleDateString()}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <Button size="sm" variant="outline">
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button size="sm" variant="outline">
                    <Edit className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
