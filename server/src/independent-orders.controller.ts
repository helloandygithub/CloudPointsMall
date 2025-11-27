import { Controller, Get, Post, Body, Param, Inject } from '@nestjs/common';
import { DATABASE_CONNECTION } from './database/database.module';
import { exchangeOrders, users, products, pointLogs } from '../../shared/schema';
import { eq } from 'drizzle-orm';

@Controller('independent-orders')
export class IndependentOrdersController {
  constructor(
    @Inject(DATABASE_CONNECTION) private db: any,
  ) {
    console.log('🏗️ IndependentOrdersController created, db:', !!this.db);
  }

  @Get('test')
  async testBasic() {
    return {
      status: 'success',
      message: 'IndependentOrdersController is working!',
      timestamp: new Date().toISOString()
    };
  }

  @Get('list')
  async getOrdersList() {
    console.log('📦 IndependentOrdersController.getOrdersList called');
    try {
      const result = await this.db.select().from(exchangeOrders).limit(20);
      console.log('✅ Orders fetched successfully:', result.length);
      return {
        status: 'success',
        data: result,
        count: result.length
      };
    } catch (error: any) {
      console.error('❌ Error fetching orders:', error);
      return {
        status: 'error',
        message: error.message
      };
    }
  }

  @Get('stats')
  async getOrdersStats() {
    try {
      const orders = await this.db.select().from(exchangeOrders);
      const totalOrders = orders.length;
      
      // 模拟统计数据
      return {
        status: 'success',
        data: {
          totalOrders,
          pendingOrders: Math.floor(totalOrders * 0.3),
          completedOrders: Math.floor(totalOrders * 0.6),
          cancelledOrders: Math.floor(totalOrders * 0.1),
          totalValue: totalOrders * 500 // 模拟总价值
        }
      };
    } catch (error: any) {
      return {
        status: 'error',
        message: error.message
      };
    }
  }

  @Post('exchange')
  async createExchangeOrder(@Body() exchangeDto: {
    userId: string;
    productId: string;
    quantity?: number;
    deliveryAddress?: string;
  }) {
    console.log('🛒 Creating exchange order:', exchangeDto);
    
    try {
      const { userId, productId, quantity = 1, deliveryAddress } = exchangeDto;

      // 查找用户
      const [user] = await this.db
        .select()
        .from(users)
        .where(eq(users.id, userId))
        .limit(1);

      if (!user) {
        return {
          status: 'error',
          message: '用户不存在'
        };
      }

      // 查找商品
      const [product] = await this.db
        .select()
        .from(products)
        .where(eq(products.id, productId))
        .limit(1);

      if (!product) {
        return {
          status: 'error',
          message: '商品不存在'
        };
      }

      // 检查商品是否上架
      if (!product.isShelf) {
        return {
          status: 'error',
          message: '商品已下架'
        };
      }

      // 检查库存
      if (product.stock < quantity) {
        return {
          status: 'error',
          message: '库存不足'
        };
      }

      // 计算总积分
      const totalPoints = product.pricePoints * quantity;

      // 检查用户积分是否足够
      if (user.pointBalance < totalPoints) {
        return {
          status: 'error',
          message: '积分不足',
          data: {
            required: totalPoints,
            current: user.pointBalance,
            shortage: totalPoints - user.pointBalance
          }
        };
      }

      // 生成订单号
      const orderSn = `EX${Date.now()}${Math.random().toString(36).substr(2, 4).toUpperCase()}`;

      // 创建兑换订单
      const [newOrder] = await this.db
        .insert(exchangeOrders)
        .values({
          orderSn,
          userId,
          productId,
          productName: product.name,
          productType: product.type, // 直接使用 'physical' 或 'virtual'
          pointCost: totalPoints,
          status: product.type === 'virtual' ? 'completed' : 'pending_audit', // 虚拟商品直接完成，实物商品待审核
          deliveryInfo: product.type === 'physical' ? { address: deliveryAddress } : {}
        })
        .returning();

      // 扣除用户积分
      const newBalance = user.pointBalance - totalPoints;
      await this.db
        .update(users)
        .set({ pointBalance: newBalance })
        .where(eq(users.id, userId));

      // 减少商品库存
      await this.db
        .update(products)
        .set({ stock: product.stock - quantity })
        .where(eq(products.id, productId));

      // 记录积分消费日志
      await this.db
        .insert(pointLogs)
        .values({
          userId,
          type: 'spend_mall',
          amount: -totalPoints,
          balanceSnapshot: newBalance,
          remark: `兑换商品：${product.name}`
        });

      console.log('✅ Exchange order created successfully:', orderSn);

      return {
        status: 'success',
        message: '兑换成功',
        data: {
          orderId: newOrder.id,
          orderSn: orderSn,
          productName: product.name,
          pointsUsed: totalPoints,
          newBalance: newBalance,
          orderStatus: newOrder.status,
          statusText: product.type === 'virtual' ? '兑换完成' : '待审核'
        }
      };
    } catch (error: any) {
      console.error('❌ Error creating exchange order:', error);
      return {
        status: 'error',
        message: '兑换失败：' + error.message
      };
    }
  }

  @Get('my/:userId')
  async getMyOrders(@Param('userId') userId: string) {
    console.log('📋 Getting orders for user:', userId);
    
    try {
      const orders = await this.db
        .select()
        .from(exchangeOrders)
        .where(eq(exchangeOrders.userId, userId))
        .orderBy(exchangeOrders.createdAt, 'desc');

      return {
        status: 'success',
        data: orders,
        count: orders.length
      };
    } catch (error: any) {
      console.error('❌ Error fetching user orders:', error);
      return {
        status: 'error',
        message: error.message
      };
    }
  }

  @Get('detail/:orderId')
  async getOrderDetail(@Param('orderId') orderId: string) {
    console.log('🔍 Getting order detail for:', orderId);
    
    try {
      const [order] = await this.db
        .select()
        .from(exchangeOrders)
        .where(eq(exchangeOrders.id, orderId))
        .limit(1);

      if (!order) {
        return {
          status: 'error',
          message: '订单不存在'
        };
      }

      return {
        status: 'success',
        data: order
      };
    } catch (error: any) {
      console.error('❌ Error fetching order detail:', error);
      return {
        status: 'error',
        message: error.message
      };
    }
  }
}
