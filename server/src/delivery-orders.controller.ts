import { Controller, Get, Post, Put, Body, Param, Query, Inject } from '@nestjs/common';
import { DATABASE_CONNECTION } from './database/database.module';
import { deliveryOrders, exchangeOrders, users, products } from '../../shared/schema';
import { eq, and, desc, sql } from 'drizzle-orm';

interface CreateDeliveryOrderDto {
  exchangeOrderId: string;
  deliveryMethod: 'express' | 'email' | 'auto';
  deliveryInfo: any;
}

interface UpdateDeliveryStatusDto {
  status: 'processing' | 'shipped' | 'delivered' | 'completed' | 'failed' | 'cancelled';
  logisticsInfo?: any;
  virtualContent?: any;
  deliveryProof?: string;
  adminRemark?: string;
  failureReason?: string;
}

@Controller('delivery-orders')
export class DeliveryOrdersController {
  constructor(
    @Inject(DATABASE_CONNECTION) private db: any,
  ) {
    console.log('🏗️ DeliveryOrdersController created, db:', !!this.db);
  }

  @Get('test')
  async testBasic() {
    return {
      status: 'success',
      message: 'DeliveryOrdersController is working!',
      timestamp: new Date().toISOString()
    };
  }

  // 创建交付订单（当兑换订单审核通过时自动调用）
  @Post('create')
  async createDeliveryOrder(@Body() dto: CreateDeliveryOrderDto) {
    console.log('🚚 Creating delivery order for exchange order:', dto.exchangeOrderId);

    try {
      // 查找兑换订单
      const [exchangeOrder] = await this.db
        .select()
        .from(exchangeOrders)
        .where(eq(exchangeOrders.id, dto.exchangeOrderId))
        .limit(1);

      if (!exchangeOrder) {
        return {
          status: 'error',
          message: '兑换订单不存在'
        };
      }

      if (exchangeOrder.status !== 'pending_ship') {
        return {
          status: 'error',
          message: '兑换订单状态不允许创建交付订单'
        };
      }

      // 检查是否已存在交付订单
      const [existingDelivery] = await this.db
        .select()
        .from(deliveryOrders)
        .where(eq(deliveryOrders.exchangeOrderId, dto.exchangeOrderId))
        .limit(1);

      if (existingDelivery) {
        return {
          status: 'error',
          message: '该兑换订单已存在交付订单'
        };
      }

      // 生成交付单号
      const deliverySn = `DL${Date.now()}${Math.random().toString(36).substr(2, 4).toUpperCase()}`;

      // 确定交付方式
      let deliveryMethod = dto.deliveryMethod;
      if (deliveryMethod === 'auto') {
        deliveryMethod = exchangeOrder.productType === 'virtual' ? 'email' : 'express';
      }

      // 创建交付订单
      const [newDeliveryOrder] = await this.db
        .insert(deliveryOrders)
        .values({
          exchangeOrderId: dto.exchangeOrderId,
          userId: exchangeOrder.userId,
          productId: exchangeOrder.productId,
          orderSn: exchangeOrder.orderSn,
          deliverySn,
          productName: exchangeOrder.productName,
          productType: exchangeOrder.productType,
          deliveryMethod,
          status: 'pending',
          deliveryInfo: dto.deliveryInfo,
          createdAt: new Date(),
          updatedAt: new Date(),
        })
        .returning();

      console.log('✅ Delivery order created:', newDeliveryOrder.id);
      
      return {
        status: 'success',
        data: newDeliveryOrder,
        message: '交付订单创建成功'
      };
    } catch (error: any) {
      console.error('❌ Error creating delivery order:', error);
      return {
        status: 'error',
        message: error.message || '创建交付订单失败'
      };
    }
  }

  // 获取交付订单列表（管理员）
  @Get('admin/list')
  async getDeliveryOrders(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('status') status?: string,
    @Query('deliveryMethod') deliveryMethod?: string,
  ) {
    console.log('📋 Getting delivery orders for admin');
    
    try {
      const pageNum = page ? parseInt(page) : 1;
      const limitNum = limit ? parseInt(limit) : 20;
      const offset = (pageNum - 1) * limitNum;
      
      let whereConditions = [];
      
      if (status) {
        whereConditions.push(eq(deliveryOrders.status, status as any));
      }
      
      if (deliveryMethod) {
        whereConditions.push(eq(deliveryOrders.deliveryMethod, deliveryMethod as any));
      }

      const orders = await this.db
        .select({
          id: deliveryOrders.id,
          exchangeOrderId: deliveryOrders.exchangeOrderId,
          orderSn: deliveryOrders.orderSn,
          deliverySn: deliveryOrders.deliverySn,
          productName: deliveryOrders.productName,
          productType: deliveryOrders.productType,
          deliveryMethod: deliveryOrders.deliveryMethod,
          status: deliveryOrders.status,
          deliveryInfo: deliveryOrders.deliveryInfo,
          logisticsInfo: deliveryOrders.logisticsInfo,
          virtualContent: deliveryOrders.virtualContent,
          deliveryProof: deliveryOrders.deliveryProof,
          adminRemark: deliveryOrders.adminRemark,
          failureReason: deliveryOrders.failureReason,
          createdAt: deliveryOrders.createdAt,
          processedAt: deliveryOrders.processedAt,
          shippedAt: deliveryOrders.shippedAt,
          deliveredAt: deliveryOrders.deliveredAt,
          completedAt: deliveryOrders.completedAt,
          user: {
            nickname: users.nickname,
            mobile: users.mobile,
            email: users.email,
          },
          product: {
            mainImage: products.mainImage,
          },
        })
        .from(deliveryOrders)
        .leftJoin(users, eq(deliveryOrders.userId, users.id))
        .leftJoin(products, eq(deliveryOrders.productId, products.id))
        .where(whereConditions.length > 0 ? and(...whereConditions) : undefined)
        .orderBy(desc(deliveryOrders.createdAt))
        .limit(limitNum)
        .offset(offset);

      const [{ count }] = await this.db
        .select({ count: sql`count(*)` })
        .from(deliveryOrders)
        .where(whereConditions.length > 0 ? and(...whereConditions) : undefined);

      console.log('✅ Delivery orders fetched:', orders.length);

      return {
        status: 'success',
        data: orders,
        total: parseInt(count),
        page: pageNum,
        limit: limitNum,
        count: orders.length
      };
    } catch (error: any) {
      console.error('❌ Error fetching delivery orders:', error);
      return {
        status: 'error',
        message: error.message || '获取交付订单失败'
      };
    }
  }

  // 获取交付统计（管理员）
  @Get('admin/stats')
  async getDeliveryStats() {
    console.log('📊 Getting delivery statistics');
    
    try {
      const allOrders = await this.db
        .select()
        .from(deliveryOrders);

      const today = new Date().toISOString().split('T')[0];
      const todayOrders = allOrders.filter((o: any) => {
        const orderDate = new Date(o.createdAt).toISOString().split('T')[0];
        return orderDate === today;
      });

      const stats = {
        total: allOrders.length,
        today: todayOrders.length,
        pending: allOrders.filter((o: any) => o.status === 'pending').length,
        processing: allOrders.filter((o: any) => o.status === 'processing').length,
        shipped: allOrders.filter((o: any) => o.status === 'shipped').length,
        delivered: allOrders.filter((o: any) => o.status === 'delivered').length,
        completed: allOrders.filter((o: any) => o.status === 'completed').length,
        failed: allOrders.filter((o: any) => o.status === 'failed').length,
        cancelled: allOrders.filter((o: any) => o.status === 'cancelled').length,
        byMethod: {
          express: allOrders.filter((o: any) => o.deliveryMethod === 'express').length,
          email: allOrders.filter((o: any) => o.deliveryMethod === 'email').length,
          auto: allOrders.filter((o: any) => o.deliveryMethod === 'auto').length,
        },
        byType: {
          physical: allOrders.filter((o: any) => o.productType === 'physical').length,
          virtual: allOrders.filter((o: any) => o.productType === 'virtual').length,
        }
      };

      return {
        status: 'success',
        data: stats
      };
    } catch (error: any) {
      console.error('❌ Error getting delivery stats:', error);
      return {
        status: 'error',
        message: error.message || '获取交付统计失败'
      };
    }
  }

  // 获取交付订单详情
  @Get('admin/:id')
  async getDeliveryOrderById(@Param('id') id: string) {
    console.log('🔍 Getting delivery order detail:', id);
    
    try {
      const [order] = await this.db
        .select({
          id: deliveryOrders.id,
          exchangeOrderId: deliveryOrders.exchangeOrderId,
          userId: deliveryOrders.userId,
          productId: deliveryOrders.productId,
          orderSn: deliveryOrders.orderSn,
          deliverySn: deliveryOrders.deliverySn,
          productName: deliveryOrders.productName,
          productType: deliveryOrders.productType,
          deliveryMethod: deliveryOrders.deliveryMethod,
          status: deliveryOrders.status,
          deliveryInfo: deliveryOrders.deliveryInfo,
          logisticsInfo: deliveryOrders.logisticsInfo,
          virtualContent: deliveryOrders.virtualContent,
          deliveryProof: deliveryOrders.deliveryProof,
          adminRemark: deliveryOrders.adminRemark,
          userRemark: deliveryOrders.userRemark,
          failureReason: deliveryOrders.failureReason,
          createdAt: deliveryOrders.createdAt,
          processedAt: deliveryOrders.processedAt,
          shippedAt: deliveryOrders.shippedAt,
          deliveredAt: deliveryOrders.deliveredAt,
          completedAt: deliveryOrders.completedAt,
          updatedAt: deliveryOrders.updatedAt,
          user: {
            nickname: users.nickname,
            mobile: users.mobile,
            email: users.email,
          },
          product: {
            name: products.name,
            mainImage: products.mainImage,
            type: products.type,
          },
        })
        .from(deliveryOrders)
        .leftJoin(users, eq(deliveryOrders.userId, users.id))
        .leftJoin(products, eq(deliveryOrders.productId, products.id))
        .where(eq(deliveryOrders.id, id))
        .limit(1);

      if (!order) {
        return {
          status: 'error',
          message: '交付订单不存在'
        };
      }

      return {
        status: 'success',
        data: order
      };
    } catch (error: any) {
      console.error('❌ Error fetching delivery order:', error);
      return {
        status: 'error',
        message: error.message || '获取交付订单详情失败'
      };
    }
  }

  // 更新交付状态（管理员）
  @Put('admin/:id/status')
  async updateDeliveryStatus(@Param('id') id: string, @Body() dto: UpdateDeliveryStatusDto) {
    console.log('📦 Updating delivery status:', id, dto.status);

    try {
      const [existingOrder] = await this.db
        .select()
        .from(deliveryOrders)
        .where(eq(deliveryOrders.id, id))
        .limit(1);

      if (!existingOrder) {
        return {
          status: 'error',
          message: '交付订单不存在'
        };
      }

      // 验证状态流转
      const validTransitions: Record<string, string[]> = {
        pending: ['processing', 'cancelled'],
        processing: ['shipped', 'failed', 'cancelled'],
        shipped: ['delivered', 'failed'],
        delivered: ['completed'],
        completed: [],
        failed: ['processing'],
        cancelled: [],
      };

      if (!validTransitions[existingOrder.status]?.includes(dto.status)) {
        return {
          status: 'error',
          message: `不能从 ${existingOrder.status} 状态转换到 ${dto.status} 状态`
        };
      }

      // 准备更新数据
      const updateData: any = {
        status: dto.status,
        updatedAt: new Date(),
      };

      // 根据状态设置时间戳
      const now = new Date();
      switch (dto.status) {
        case 'processing':
          updateData.processedAt = now;
          break;
        case 'shipped':
          updateData.shippedAt = now;
          if (dto.logisticsInfo) {
            updateData.logisticsInfo = dto.logisticsInfo;
          }
          if (dto.virtualContent) {
            updateData.virtualContent = dto.virtualContent;
          }
          break;
        case 'delivered':
          updateData.deliveredAt = now;
          break;
        case 'completed':
          updateData.completedAt = now;
          break;
      }

      // 设置其他字段
      if (dto.deliveryProof) {
        updateData.deliveryProof = dto.deliveryProof;
      }
      if (dto.adminRemark) {
        updateData.adminRemark = dto.adminRemark;
      }
      if (dto.failureReason) {
        updateData.failureReason = dto.failureReason;
      }

      const [updatedOrder] = await this.db
        .update(deliveryOrders)
        .set(updateData)
        .where(eq(deliveryOrders.id, id))
        .returning();

      console.log('✅ Delivery status updated:', dto.status);
      
      return {
        status: 'success',
        data: updatedOrder,
        message: '交付状态更新成功'
      };
    } catch (error: any) {
      console.error('❌ Error updating delivery status:', error);
      return {
        status: 'error',
        message: error.message || '更新交付状态失败'
      };
    }
  }

  // 获取用户的交付订单
  @Get('my/:userId')
  async getUserDeliveryOrders(
    @Param('userId') userId: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    console.log('📋 Getting user delivery orders:', userId);
    
    try {
      const pageNum = page ? parseInt(page) : 1;
      const limitNum = limit ? parseInt(limit) : 20;
      const offset = (pageNum - 1) * limitNum;

      const orders = await this.db
        .select({
          id: deliveryOrders.id,
          orderSn: deliveryOrders.orderSn,
          deliverySn: deliveryOrders.deliverySn,
          productName: deliveryOrders.productName,
          productType: deliveryOrders.productType,
          deliveryMethod: deliveryOrders.deliveryMethod,
          status: deliveryOrders.status,
          deliveryInfo: deliveryOrders.deliveryInfo,
          logisticsInfo: deliveryOrders.logisticsInfo,
          virtualContent: deliveryOrders.virtualContent,
          userRemark: deliveryOrders.userRemark,
          createdAt: deliveryOrders.createdAt,
          shippedAt: deliveryOrders.shippedAt,
          deliveredAt: deliveryOrders.deliveredAt,
          completedAt: deliveryOrders.completedAt,
          product: {
            mainImage: products.mainImage,
          },
        })
        .from(deliveryOrders)
        .leftJoin(products, eq(deliveryOrders.productId, products.id))
        .where(eq(deliveryOrders.userId, userId))
        .orderBy(desc(deliveryOrders.createdAt))
        .limit(limitNum)
        .offset(offset);

      const [{ count }] = await this.db
        .select({ count: sql`count(*)` })
        .from(deliveryOrders)
        .where(eq(deliveryOrders.userId, userId));

      return {
        status: 'success',
        data: orders,
        total: parseInt(count),
        page: pageNum,
        limit: limitNum,
        count: orders.length
      };
    } catch (error: any) {
      console.error('❌ Error fetching user delivery orders:', error);
      return {
        status: 'error',
        message: error.message || '获取用户交付订单失败'
      };
    }
  }

  // 用户确认收货
  @Put(':id/confirm')
  async confirmDelivery(
    @Param('id') id: string,
    @Body() body: { userId: string; userRemark?: string }
  ) {
    console.log('📦 User confirming delivery:', id, body.userId);

    try {
      const [order] = await this.db
        .select()
        .from(deliveryOrders)
        .where(and(
          eq(deliveryOrders.id, id),
          eq(deliveryOrders.userId, body.userId)
        ))
        .limit(1);

      if (!order) {
        return {
          status: 'error',
          message: '交付订单不存在'
        };
      }

      if (order.status !== 'delivered') {
        return {
          status: 'error',
          message: '只有已送达的订单才能确认收货'
        };
      }

      const [updatedOrder] = await this.db
        .update(deliveryOrders)
        .set({
          status: 'completed',
          completedAt: new Date(),
          userRemark: body.userRemark || null,
          updatedAt: new Date(),
        })
        .where(eq(deliveryOrders.id, id))
        .returning();

      console.log('✅ Delivery confirmed by user');
      
      return {
        status: 'success',
        data: updatedOrder,
        message: '确认收货成功'
      };
    } catch (error: any) {
      console.error('❌ Error confirming delivery:', error);
      return {
        status: 'error',
        message: error.message || '确认收货失败'
      };
    }
  }

}
