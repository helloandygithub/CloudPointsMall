import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  Package,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Plus,
  Edit,
  Search,
  Download,
  RefreshCw
} from "lucide-react";

interface InventoryItem {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  currentStock: number;
  minStock: number;
  maxStock: number;
  reservedStock: number;
  availableStock: number;
  unitCost: number;
  totalValue: number;
  lastUpdated: string;
  status: 'normal' | 'low' | 'out_of_stock' | 'overstock';
}

export function InventoryManagement() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const [inventory, setInventory] = useState<InventoryItem[]>([
    {
      id: '1',
      productId: 'p1',
      productName: 'iPhone 15 Pro',
      sku: 'IPH15P-256-BLU',
      currentStock: 45,
      minStock: 20,
      maxStock: 100,
      reservedStock: 8,
      availableStock: 37,
      unitCost: 7500,
      totalValue: 337500,
      lastUpdated: new Date().toISOString(),
      status: 'normal'
    },
    {
      id: '2',
      productId: 'p2',
      productName: 'MacBook Pro',
      sku: 'MBP14-512-SLV',
      currentStock: 12,
      minStock: 15,
      maxStock: 50,
      reservedStock: 3,
      availableStock: 9,
      unitCost: 15000,
      totalValue: 180000,
      lastUpdated: new Date(Date.now() - 3600000).toISOString(),
      status: 'low'
    },
    {
      id: '3',
      productId: 'p3',
      productName: 'AirPods Pro',
      sku: 'APP-2ND-WHT',
      currentStock: 0,
      minStock: 30,
      maxStock: 200,
      reservedStock: 0,
      availableStock: 0,
      unitCost: 1800,
      totalValue: 0,
      lastUpdated: new Date(Date.now() - 86400000).toISOString(),
      status: 'out_of_stock'
    }
  ]);

  const loadInventoryData = async () => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
    } catch (error) {
      toast({
        title: "加载失败",
        description: "无法加载库存数据",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      normal: { variant: 'default' as const, label: '正常' },
      low: { variant: 'secondary' as const, label: '库存不足' },
      out_of_stock: { variant: 'destructive' as const, label: '缺货' },
      overstock: { variant: 'outline' as const, label: '库存过多' }
    };
    const config = statusConfig[status as keyof typeof statusConfig];
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const filteredInventory = inventory.filter(item => {
    const matchesSearch = !searchTerm || 
      item.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.sku.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = !statusFilter || item.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  useEffect(() => {
    loadInventoryData();
  }, []);

  if (loading) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600">加载库存数据中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* 库存统计 */}
      <div className="grid md:grid-cols-4 gap-6">
        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600 font-medium">总商品数</p>
                <p className="text-3xl font-bold text-blue-700">{inventory.length}</p>
                <p className="text-xs text-slate-500 mt-1">库存商品种类</p>
              </div>
              <Package className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-red-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-red-600 font-medium">库存预警</p>
                <p className="text-3xl font-bold text-red-700">{inventory.filter(i => i.status === 'low' || i.status === 'out_of_stock').length}</p>
                <p className="text-xs text-slate-500 mt-1">需要补货</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-600 font-medium">库存总值</p>
                <p className="text-3xl font-bold text-green-700">¥{(inventory.reduce((sum, i) => sum + i.totalValue, 0) / 10000).toFixed(1)}万</p>
                <p className="text-xs text-slate-500 mt-1">当前库存价值</p>
              </div>
              <TrendingUp className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-purple-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-600 font-medium">可用库存</p>
                <p className="text-3xl font-bold text-purple-700">{inventory.reduce((sum, i) => sum + i.availableStock, 0)}</p>
                <p className="text-xs text-slate-500 mt-1">可销售数量</p>
              </div>
              <Package className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 操作栏 */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button onClick={() => loadInventoryData()} disabled={loading} className="gap-2">
                <RefreshCw className="h-4 w-4" />
                刷新数据
              </Button>
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                库存调整
              </Button>
              <Button variant="outline" className="gap-2">
                <Download className="h-4 w-4" />
                导出库存
              </Button>
            </div>
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input 
                  type="text" 
                  placeholder="搜索商品..." 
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
                <option value="normal">正常</option>
                <option value="low">库存不足</option>
                <option value="out_of_stock">缺货</option>
                <option value="overstock">库存过多</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 库存列表 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            库存管理
          </CardTitle>
          <CardDescription>监控和管理商品库存状态</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-left p-3 font-medium text-slate-600">商品信息</th>
                  <th className="text-left p-3 font-medium text-slate-600">当前库存</th>
                  <th className="text-left p-3 font-medium text-slate-600">可用库存</th>
                  <th className="text-left p-3 font-medium text-slate-600">预留库存</th>
                  <th className="text-left p-3 font-medium text-slate-600">库存范围</th>
                  <th className="text-left p-3 font-medium text-slate-600">库存价值</th>
                  <th className="text-left p-3 font-medium text-slate-600">状态</th>
                  <th className="text-left p-3 font-medium text-slate-600">操作</th>
                </tr>
              </thead>
              <tbody>
                {filteredInventory.map((item) => (
                  <tr key={item.id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="p-3">
                      <div>
                        <p className="font-medium">{item.productName}</p>
                        <p className="text-sm text-slate-500">{item.sku}</p>
                      </div>
                    </td>
                    <td className="p-3">
                      <span className="font-medium text-lg">{item.currentStock}</span>
                    </td>
                    <td className="p-3">
                      <span className="font-medium text-green-600">{item.availableStock}</span>
                    </td>
                    <td className="p-3">
                      <span className="text-orange-600">{item.reservedStock}</span>
                    </td>
                    <td className="p-3">
                      <div className="text-sm">
                        <p>最小: {item.minStock}</p>
                        <p>最大: {item.maxStock}</p>
                      </div>
                    </td>
                    <td className="p-3">
                      <div className="text-sm">
                        <p className="font-medium">¥{item.totalValue.toLocaleString()}</p>
                        <p className="text-slate-500">单价: ¥{item.unitCost}</p>
                      </div>
                    </td>
                    <td className="p-3">
                      {getStatusBadge(item.status)}
                    </td>
                    <td className="p-3">
                      <div className="flex items-center gap-1">
                        <Button size="sm" variant="ghost">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="ghost">
                          调整
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
