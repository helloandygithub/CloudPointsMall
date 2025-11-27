import { Controller, Get, Put, Body, Param, Inject } from '@nestjs/common';
import { DATABASE_CONNECTION } from './database/database.module';
import { exchangeOrders, users, deliveryOrders } from '../../shared/schema';
import { eq } from 'drizzle-orm';

interface AuditOrderDto {
  action: 'approve' | 'reject';
  adminRemark?: string;
  adminId: string;
}

interface ShipOrderDto {
  logisticsCompany?: string;
  trackingNumber?: string;
  adminId: string;
}

@Controller('admin-orders')
export class AdminOrdersController {
  constructor(
    @Inject(DATABASE_CONNECTION) private db: any,
  ) {
    console.log('🏗️ AdminOrdersController created, db:', !!this.db);
  }

  @Get('test')
  async testBasic() {
    return {
      status: 'success',
      message: 'AdminOrdersController is working!',
      timestamp: new Date().toISOString()
    };
  }

  @Get('pending')
  async getPendingOrders() {
    console.log('📋 Getting pending orders for admin review');
    
    try {
      const pendingOrders = await this.db
        .select()
        .from(exchangeOrders)
        .where(eq(exchangeOrders.status, 'pending_audit'))
        .orderBy(exchangeOrders.createdAt, 'desc');

      console.log('✅ Pending orders fetched:', pendingOrders.length);

      return {
        status: 'success',
        data: pendingOrders,
        count: pendingOrders.length
      };
    } catch (error: any) {
      console.error('❌ Error fetching pending orders:', error);
      return {
        status: 'error',
        message: error.message
      };
    }
  }

  @Get('all')
  async getAllOrders() {
    console.log('📋 Getting all orders for admin management');
    
    try {
      const allOrders = await this.db
        .select()
        .from(exchangeOrders)
        .orderBy(exchangeOrders.createdAt, 'desc');

      // 按状态分组统计
      const stats = {
        total: allOrders.length,
        pending_audit: allOrders.filter(o => o.status === 'pending_audit').length,
        pending_ship: allOrders.filter(o => o.status === 'pending_ship').length,
        shipped: allOrders.filter(o => o.status === 'shipped').length,
        completed: allOrders.filter(o => o.status === 'completed').length,
        rejected: allOrders.filter(o => o.status === 'rejected').length,
      };

      console.log('✅ All orders fetched:', allOrders.length);

      return {
        status: 'success',
        data: allOrders,
        stats: stats,
        count: allOrders.length
      };
    } catch (error: any) {
      console.error('❌ Error fetching all orders:', error);
      return {
        status: 'error',
        message: error.message
      };
    }
  }

  @Put('audit/:orderId')
  async auditOrder(@Param('orderId') orderId: string, @Body() auditDto: AuditOrderDto) {
    console.log('🔍 Auditing order:', orderId, auditDto.action);
    
    try {
      // 查找订单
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

      if (order.status !== 'pending_audit') {
        return {
          status: 'error',
          message: '订单状态不允许审核'
        };
      }

      // 更新订单状态
      const newStatus = auditDto.action === 'approve' ? 'pending_ship' : 'rejected';
      const auditTime = new Date();

      await this.db
        .update(exchangeOrders)
        .set({
          status: newStatus,
          adminRemark: auditDto.adminRemark || null,
          auditTime: auditTime
        })
        .where(eq(exchangeOrders.id, orderId));

      // 如果驳回订单，需要退还用户积分
      if (auditDto.action === 'reject') {
        // 查找用户
        const [user] = await this.db
          .select()
          .from(users)
          .where(eq(users.id, order.userId))
          .limit(1);

        if (user) {
          // 退还积分
          const newBalance = user.pointBalance + order.pointCost;
          await this.db
            .update(users)
            .set({ pointBalance: newBalance })
            .where(eq(users.id, order.userId));

          console.log('💰 Points refunded to user:', order.pointCost);
        }
      }

      // 如果审核通过，自动创建交付订单
      if (auditDto.action === 'approve') {
        try {
          // 生成交付单号
          const deliverySn = `DL${Date.now()}${Math.random().toString(36).substr(2, 4).toUpperCase()}`;

          // 确定交付方式 - 虚拟商品用邮件，实物商品用快递
          const deliveryMethod = order.productType === 'virtual' ? 'email' : 'express';

          // 准备收货信息
          const deliveryInfo = order.deliveryInfo || {};

          // 创建交付订单
          const [deliveryOrder] = await this.db
            .insert(deliveryOrders)
            .values({
              exchangeOrderId: orderId,
              userId: order.userId,
              productId: order.productId,
              orderSn: order.orderSn,
              deliverySn,
              productName: order.productName,
              productType: order.productType,
              deliveryMethod,
              status: 'pending',
              deliveryInfo,
              createdAt: new Date(),
              updatedAt: new Date(),
            })
            .returning();

          console.log('🚚 Auto-created delivery order:', deliveryOrder.id);
        } catch (deliveryError: any) {
          console.error('❌ Failed to create delivery order:', deliveryError);
          // 不影响主流程，只记录错误
        }
      }

      console.log('✅ Order audit completed:', auditDto.action);

      return {
        status: 'success',
        message: auditDto.action === 'approve' ? '订单审核通过' : '订单已驳回',
        data: {
          orderId: orderId,
          newStatus: newStatus,
          action: auditDto.action,
          auditTime: auditTime,
          pointsRefunded: auditDto.action === 'reject' ? order.pointCost : 0
        }
      };
    } catch (error: any) {
      console.error('❌ Error auditing order:', error);
      return {
        status: 'error',
        message: '审核失败：' + error.message
      };
    }
  }

  @Put('ship/:orderId')
  async shipOrder(@Param('orderId') orderId: string, @Body() shipDto: ShipOrderDto) {
    console.log('🚚 Shipping order:', orderId);
    
    try {
      // 查找订单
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

      if (order.status !== 'pending_ship') {
        return {
          status: 'error',
          message: '订单状态不允许发货'
        };
      }

      // 更新订单状态和物流信息
      const deliveryTime = new Date();
      const logisticsInfo = {
        company: shipDto.logisticsCompany || '默认物流',
        trackingNumber: shipDto.trackingNumber || `TN${Date.now()}`,
        shippedAt: deliveryTime,
        adminId: shipDto.adminId
      };

      await this.db
        .update(exchangeOrders)
        .set({
          status: 'shipped',
          logisticsInfo: logisticsInfo,
          deliveryTime: deliveryTime
        })
        .where(eq(exchangeOrders.id, orderId));

      console.log('✅ Order shipped successfully');

      return {
        status: 'success',
        message: '订单已发货',
        data: {
          orderId: orderId,
          trackingNumber: logisticsInfo.trackingNumber,
          logisticsCompany: logisticsInfo.company,
          shippedAt: deliveryTime
        }
      };
    } catch (error: any) {
      console.error('❌ Error shipping order:', error);
      return {
        status: 'error',
        message: '发货失败：' + error.message
      };
    }
  }

  @Put('complete/:orderId')
  async completeOrder(@Param('orderId') orderId: string, @Body() { adminId }: { adminId: string }) {
    console.log('✅ Completing order:', orderId);
    
    try {
      // 查找订单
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

      if (order.status !== 'shipped') {
        return {
          status: 'error',
          message: '订单状态不允许完成'
        };
      }

      // 更新订单状态
      await this.db
        .update(exchangeOrders)
        .set({
          status: 'completed'
        })
        .where(eq(exchangeOrders.id, orderId));

      console.log('✅ Order completed successfully');

      return {
        status: 'success',
        message: '订单已完成',
        data: {
          orderId: orderId,
          completedAt: new Date().toISOString()
        }
      };
    } catch (error: any) {
      console.error('❌ Error completing order:', error);
      return {
        status: 'error',
        message: '完成订单失败：' + error.message
      };
    }
  }

  @Get('stats')
  async getOrderStats() {
    console.log('📊 Getting order statistics');
    
    try {
      const allOrders = await this.db
        .select()
        .from(exchangeOrders);

      const today = new Date().toISOString().split('T')[0];
      const todayOrders = allOrders.filter(o => {
        const orderDate = new Date(o.createdAt).toISOString().split('T')[0];
        return orderDate === today;
      });

      const stats = {
        total: allOrders.length,
        today: todayOrders.length,
        pending_audit: allOrders.filter(o => o.status === 'pending_audit').length,
        pending_ship: allOrders.filter(o => o.status === 'pending_ship').length,
        shipped: allOrders.filter(o => o.status === 'shipped').length,
        completed: allOrders.filter(o => o.status === 'completed').length,
        rejected: allOrders.filter(o => o.status === 'rejected').length,
        totalValue: allOrders.reduce((sum, o) => sum + o.pointCost, 0)
      };

      return {
        status: 'success',
        data: stats
      };
    } catch (error: any) {
      console.error('❌ Error getting order stats:', error);
      return {
        status: 'error',
        message: error.message
      };
    }
  }
}
