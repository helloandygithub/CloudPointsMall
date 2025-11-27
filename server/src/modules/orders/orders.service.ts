import { Injectable, Inject, BadRequestException, NotFoundException } from '@nestjs/common';
import { eq, and, desc, sql } from 'drizzle-orm';
import { DATABASE_CONNECTION } from '../../database/database.module';
import { 
  exchangeOrders, 
  products,
  users,
  type ExchangeOrder, 
  type InsertExchangeOrder 
} from '../../../../shared/schema';

@Injectable()
export class OrdersService {
  constructor(
    @Inject(DATABASE_CONNECTION) private db: any,
  ) {}

  // 生成订单号
  private generateOrderSn(): string {
    const now = new Date();
    const timestamp = now.getTime().toString();
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `E${timestamp}${random}`;
  }

  // 创建兑换订单
  async createExchangeOrder(
    userId: string,
    productId: string,
    deliveryInfo: any
  ): Promise<ExchangeOrder> {
    return await this.db.transaction(async (tx: any) => {
      // 获取商品信息
      const [product] = await tx
        .select()
        .from(products)
        .where(and(
          eq(products.id, productId),
          eq(products.isShelf, true)
        ))
        .limit(1);

      if (!product) {
        throw new NotFoundException('商品不存在或已下架');
      }

      if (product.stock < 1) {
        throw new BadRequestException('商品库存不足');
      }

      // 获取用户信息
      const [user] = await tx
        .select({ pointBalance: users.pointBalance })
        .from(users)
        .where(eq(users.id, userId))
        .limit(1);

      if (!user) {
        throw new NotFoundException('用户不存在');
      }

      if (user.pointBalance < product.pricePoints) {
        throw new BadRequestException('积分余额不足');
      }

      // 扣减用户积分
      await tx
        .update(users)
        .set({ 
          pointBalance: user.pointBalance - product.pricePoints,
          updatedAt: new Date(),
        })
        .where(eq(users.id, userId));

      // 扣减商品库存
      await tx
        .update(products)
        .set({ 
          stock: product.stock - 1,
          updatedAt: new Date(),
        })
        .where(eq(products.id, productId));

      // 创建兑换订单
      const orderData: Omit<InsertExchangeOrder, 'id' | 'createdAt'> = {
        orderSn: this.generateOrderSn(),
        userId,
        productId,
        productName: product.name,
        productType: product.type,
        pointCost: product.pricePoints,
        status: 'pending_audit',
        deliveryInfo,
      };

      const [order] = await tx
        .insert(exchangeOrders)
        .values(orderData)
        .returning();

      return order;
    });
  }

  // 获取用户订单列表
  async getUserOrders(
    userId: string,
    page = 1,
    limit = 20
  ): Promise<{
    orders: (ExchangeOrder & { product: { mainImage: string } })[];
    total: number;
  }> {
    const offset = (page - 1) * limit;

    const orders = await this.db
      .select({
        id: exchangeOrders.id,
        orderSn: exchangeOrders.orderSn,
        userId: exchangeOrders.userId,
        productId: exchangeOrders.productId,
        productName: exchangeOrders.productName,
        productType: exchangeOrders.productType,
        pointCost: exchangeOrders.pointCost,
        status: exchangeOrders.status,
        deliveryInfo: exchangeOrders.deliveryInfo,
        logisticsInfo: exchangeOrders.logisticsInfo,
        deliveryProof: exchangeOrders.deliveryProof,
        adminRemark: exchangeOrders.adminRemark,
        auditTime: exchangeOrders.auditTime,
        deliveryTime: exchangeOrders.deliveryTime,
        createdAt: exchangeOrders.createdAt,
        product: {
          mainImage: products.mainImage,
        },
      })
      .from(exchangeOrders)
      .leftJoin(products, eq(exchangeOrders.productId, products.id))
      .where(eq(exchangeOrders.userId, userId))
      .orderBy(desc(exchangeOrders.createdAt))
      .limit(limit)
      .offset(offset);

    const [{ count }] = await this.db
      .select({ count: sql`count(*)` })
      .from(exchangeOrders)
      .where(eq(exchangeOrders.userId, userId));

    return {
      orders,
      total: parseInt(count),
    };
  }

  // 获取订单详情
  async getOrderById(orderId: string, userId?: string): Promise<ExchangeOrder | null> {
    let whereConditions = [eq(exchangeOrders.id, orderId)];
    
    if (userId) {
      whereConditions.push(eq(exchangeOrders.userId, userId));
    }

    const [order] = await this.db
      .select()
      .from(exchangeOrders)
      .where(and(...whereConditions))
      .limit(1);

    return order || null;
  }

  // 管理员功能：获取所有订单
  async getAllOrders(
    page = 1,
    limit = 20,
    status?: string
  ): Promise<{
    orders: (ExchangeOrder & { 
      user: { nickname: string; mobile: string };
      product: { mainImage: string };
    })[];
    total: number;
  }> {
    const offset = (page - 1) * limit;
    
    let whereConditions = [];
    
    if (status) {
      whereConditions.push(eq(exchangeOrders.status, status as any));
    }

    const orders = await this.db
      .select({
        id: exchangeOrders.id,
        orderSn: exchangeOrders.orderSn,
        userId: exchangeOrders.userId,
        productId: exchangeOrders.productId,
        productName: exchangeOrders.productName,
        productType: exchangeOrders.productType,
        pointCost: exchangeOrders.pointCost,
        status: exchangeOrders.status,
        deliveryInfo: exchangeOrders.deliveryInfo,
        logisticsInfo: exchangeOrders.logisticsInfo,
        deliveryProof: exchangeOrders.deliveryProof,
        adminRemark: exchangeOrders.adminRemark,
        auditTime: exchangeOrders.auditTime,
        deliveryTime: exchangeOrders.deliveryTime,
        createdAt: exchangeOrders.createdAt,
        user: {
          nickname: users.nickname,
          mobile: users.mobile,
        },
        product: {
          mainImage: products.mainImage,
        },
      })
      .from(exchangeOrders)
      .leftJoin(users, eq(exchangeOrders.userId, users.id))
      .leftJoin(products, eq(exchangeOrders.productId, products.id))
      .where(whereConditions.length > 0 ? and(...whereConditions) : undefined)
      .orderBy(desc(exchangeOrders.createdAt))
      .limit(limit)
      .offset(offset);

    const [{ count }] = await this.db
      .select({ count: sql`count(*)` })
      .from(exchangeOrders)
      .where(whereConditions.length > 0 ? and(...whereConditions) : undefined);

    return {
      orders,
      total: parseInt(count),
    };
  }

  // 管理员功能：审核订单
  async auditOrder(
    orderId: string,
    status: 'pending_ship' | 'rejected',
    adminRemark?: string
  ): Promise<void> {
    const [updatedOrder] = await this.db
      .update(exchangeOrders)
      .set({
        status,
        adminRemark,
        auditTime: new Date(),
      })
      .where(eq(exchangeOrders.id, orderId))
      .returning();

    if (!updatedOrder) {
      throw new NotFoundException('订单不存在');
    }

    // 如果拒绝订单，需要退还积分和库存
    if (status === 'rejected') {
      await this.db.transaction(async (tx: any) => {
        // 退还用户积分
        await tx
          .update(users)
          .set({
            pointBalance: sql`${users.pointBalance} + ${updatedOrder.pointCost}`,
            updatedAt: new Date(),
          })
          .where(eq(users.id, updatedOrder.userId));

        // 退还商品库存
        await tx
          .update(products)
          .set({
            stock: sql`${products.stock} + 1`,
            updatedAt: new Date(),
          })
          .where(eq(products.id, updatedOrder.productId));
      });
    }
  }

  // 管理员功能：发货
  async shipOrder(
    orderId: string,
    logisticsInfo: any,
    deliveryProof?: string
  ): Promise<void> {
    const [updatedOrder] = await this.db
      .update(exchangeOrders)
      .set({
        status: 'shipped',
        logisticsInfo,
        deliveryProof,
        deliveryTime: new Date(),
      })
      .where(eq(exchangeOrders.id, orderId))
      .returning();

    if (!updatedOrder) {
      throw new NotFoundException('订单不存在');
    }
  }

  // 管理员功能：完成订单
  async completeOrder(orderId: string): Promise<void> {
    const result = await this.db
      .update(exchangeOrders)
      .set({ status: 'completed' })
      .where(eq(exchangeOrders.id, orderId));

    if (result.rowCount === 0) {
      throw new NotFoundException('订单不存在');
    }
  }
}
