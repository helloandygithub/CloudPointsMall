import { Injectable, NotFoundException, BadRequestException, Inject } from '@nestjs/common';
import { DATABASE_CONNECTION } from '../../database/database.module';
import { deliveryOrders, exchangeOrders, users, products } from '../../../../shared/schema';
import { eq, and, desc, sql } from 'drizzle-orm';

export interface CreateDeliveryOrderDto {
  exchangeOrderId: string;
  deliveryMethod: 'express' | 'email' | 'auto';
  deliveryInfo: any;
}

export interface UpdateDeliveryStatusDto {
  status: 'processing' | 'shipped' | 'delivered' | 'completed' | 'failed' | 'cancelled';
  logisticsInfo?: any;
  virtualContent?: any;
  deliveryProof?: string;
  adminRemark?: string;
  failureReason?: string;
}

@Injectable()
export class DeliveryService {
  constructor(
    @Inject(DATABASE_CONNECTION) private db: any,
  ) {}

  // 创建交付订单（当兑换订单审核通过时自动调用）
  async createDeliveryOrder(dto: CreateDeliveryOrderDto) {
    console.log('🚚 Creating delivery order for exchange order:', dto.exchangeOrderId);

    // 查找兑换订单
    const [exchangeOrder] = await this.db
      .select()
      .from(exchangeOrders)
      .where(eq(exchangeOrders.id, dto.exchangeOrderId))
      .limit(1);

    if (!exchangeOrder) {
      throw new NotFoundException('兑换订单不存在');
    }

    if (exchangeOrder.status !== 'pending_ship') {
      throw new BadRequestException('兑换订单状态不允许创建交付订单');
    }

    // 检查是否已存在交付订单
    const [existingDelivery] = await this.db
      .select()
      .from(deliveryOrders)
      .where(eq(deliveryOrders.exchangeOrderId, dto.exchangeOrderId))
      .limit(1);

    if (existingDelivery) {
      throw new BadRequestException('该兑换订单已存在交付订单');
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
    return newDeliveryOrder;
  }

  // 获取交付订单列表（管理员）
  async getDeliveryOrders(
    page = 1,
    limit = 20,
    status?: string,
    deliveryMethod?: string
  ) {
    const offset = (page - 1) * limit;
    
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
      .limit(limit)
      .offset(offset);

    const [{ count }] = await this.db
      .select({ count: sql`count(*)` })
      .from(deliveryOrders)
      .where(whereConditions.length > 0 ? and(...whereConditions) : undefined);

    return {
      orders,
      total: parseInt(count),
      page,
      limit,
    };
  }

  // 获取交付订单详情
  async getDeliveryOrderById(id: string) {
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
      throw new NotFoundException('交付订单不存在');
    }

    return order;
  }

  // 更新交付状态（管理员）
  async updateDeliveryStatus(id: string, dto: UpdateDeliveryStatusDto) {
    console.log('📦 Updating delivery status:', id, dto.status);

    const [existingOrder] = await this.db
      .select()
      .from(deliveryOrders)
      .where(eq(deliveryOrders.id, id))
      .limit(1);

    if (!existingOrder) {
      throw new NotFoundException('交付订单不存在');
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
      throw new BadRequestException(`不能从 ${existingOrder.status} 状态转换到 ${dto.status} 状态`);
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
    return updatedOrder;
  }

  // 获取用户的交付订单
  async getUserDeliveryOrders(userId: string, page = 1, limit = 20) {
    const offset = (page - 1) * limit;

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
      .limit(limit)
      .offset(offset);

    const [{ count }] = await this.db
      .select({ count: sql`count(*)` })
      .from(deliveryOrders)
      .where(eq(deliveryOrders.userId, userId));

    return {
      orders,
      total: parseInt(count),
      page,
      limit,
    };
  }

  // 用户确认收货
  async confirmDelivery(id: string, userId: string, userRemark?: string) {
    console.log('📦 User confirming delivery:', id, userId);

    const [order] = await this.db
      .select()
      .from(deliveryOrders)
      .where(and(
        eq(deliveryOrders.id, id),
        eq(deliveryOrders.userId, userId)
      ))
      .limit(1);

    if (!order) {
      throw new NotFoundException('交付订单不存在');
    }

    if (order.status !== 'delivered') {
      throw new BadRequestException('只有已送达的订单才能确认收货');
    }

    const [updatedOrder] = await this.db
      .update(deliveryOrders)
      .set({
        status: 'completed',
        completedAt: new Date(),
        userRemark: userRemark || null,
        updatedAt: new Date(),
      })
      .where(eq(deliveryOrders.id, id))
      .returning();

    console.log('✅ Delivery confirmed by user');
    return updatedOrder;
  }

  // 获取交付统计
  async getDeliveryStats() {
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

    return stats;
  }
}
