import { Injectable, Inject, BadRequestException, NotFoundException } from '@nestjs/common';
import { eq, and, desc, sql } from 'drizzle-orm';
import { DATABASE_CONNECTION } from '../../database/database.module';
import { 
  pointLogs, 
  users, 
  subsidyApplications,
  activities,
  type PointLog, 
  type InsertPointLog 
} from '../../../../shared/schema';

@Injectable()
export class PointsService {
  constructor(
    @Inject(DATABASE_CONNECTION) private db: any,
  ) {}

  // 获取用户积分余额
  async getUserPointBalance(userId: string): Promise<number> {
    const [user] = await this.db
      .select({ pointBalance: users.pointBalance })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    return user?.pointBalance || 0;
  }

  // 获取用户积分流水
  async getUserPointLogs(
    userId: string, 
    page = 1, 
    limit = 20
  ): Promise<{
    logs: PointLog[];
    total: number;
  }> {
    const offset = (page - 1) * limit;

    const logs = await this.db
      .select()
      .from(pointLogs)
      .where(eq(pointLogs.userId, userId))
      .orderBy(desc(pointLogs.createdAt))
      .limit(limit)
      .offset(offset);

    const [{ count }] = await this.db
      .select({ count: sql`count(*)` })
      .from(pointLogs)
      .where(eq(pointLogs.userId, userId));

    return {
      logs,
      total: parseInt(count),
    };
  }

  // 增加积分（事务处理）
  async addPoints(
    userId: string, 
    amount: number, 
    type: 'earn_activity' | 'system_adjust',
    relatedId: string,
    remark: string
  ): Promise<void> {
    await this.db.transaction(async (tx: any) => {
      // 获取当前余额
      const [user] = await tx
        .select({ pointBalance: users.pointBalance })
        .from(users)
        .where(eq(users.id, userId))
        .limit(1);

      if (!user) {
        throw new NotFoundException('用户不存在');
      }

      const newBalance = user.pointBalance + amount;

      // 更新用户积分余额
      await tx
        .update(users)
        .set({ 
          pointBalance: newBalance,
          updatedAt: new Date(),
        })
        .where(eq(users.id, userId));

      // 记录积分流水
      await tx.insert(pointLogs).values({
        userId,
        type,
        amount,
        balanceSnapshot: newBalance,
        relatedId,
        remark,
      });
    });
  }

  // 扣减积分（事务处理）
  async deductPoints(
    userId: string, 
    amount: number, 
    type: 'spend_mall' | 'system_adjust',
    relatedId: string,
    remark: string
  ): Promise<void> {
    await this.db.transaction(async (tx: any) => {
      // 获取当前余额
      const [user] = await tx
        .select({ pointBalance: users.pointBalance })
        .from(users)
        .where(eq(users.id, userId))
        .limit(1);

      if (!user) {
        throw new NotFoundException('用户不存在');
      }

      if (user.pointBalance < amount) {
        throw new BadRequestException('积分余额不足');
      }

      const newBalance = user.pointBalance - amount;

      // 更新用户积分余额
      await tx
        .update(users)
        .set({ 
          pointBalance: newBalance,
          updatedAt: new Date(),
        })
        .where(eq(users.id, userId));

      // 记录积分流水
      await tx.insert(pointLogs).values({
        userId,
        type,
        amount: -amount, // 负数表示扣减
        balanceSnapshot: newBalance,
        relatedId,
        remark,
      });
    });
  }

  // 获取积分统计信息
  async getPointsStatistics(userId: string): Promise<{
    totalEarned: number;
    totalSpent: number;
    currentBalance: number;
    recentLogs: PointLog[];
  }> {
    // 获取总收入积分
    const [earnedResult] = await this.db
      .select({ 
        total: sql`COALESCE(SUM(${pointLogs.amount}), 0)` 
      })
      .from(pointLogs)
      .where(
        and(
          eq(pointLogs.userId, userId),
          sql`${pointLogs.amount} > 0`
        )
      );

    // 获取总支出积分
    const [spentResult] = await this.db
      .select({ 
        total: sql`COALESCE(ABS(SUM(${pointLogs.amount})), 0)` 
      })
      .from(pointLogs)
      .where(
        and(
          eq(pointLogs.userId, userId),
          sql`${pointLogs.amount} < 0`
        )
      );

    // 获取当前余额
    const currentBalance = await this.getUserPointBalance(userId);

    // 获取最近的流水记录
    const recentLogs = await this.db
      .select()
      .from(pointLogs)
      .where(eq(pointLogs.userId, userId))
      .orderBy(desc(pointLogs.createdAt))
      .limit(5);

    return {
      totalEarned: parseInt(earnedResult.total),
      totalSpent: parseInt(spentResult.total),
      currentBalance,
      recentLogs,
    };
  }

  // 管理员功能：获取所有积分流水
  async getAllPointLogs(
    page = 1, 
    limit = 20
  ): Promise<{
    logs: (PointLog & { user: { nickname: string; mobile: string } })[];
    total: number;
  }> {
    const offset = (page - 1) * limit;

    const logs = await this.db
      .select({
        id: pointLogs.id,
        userId: pointLogs.userId,
        type: pointLogs.type,
        amount: pointLogs.amount,
        balanceSnapshot: pointLogs.balanceSnapshot,
        relatedId: pointLogs.relatedId,
        remark: pointLogs.remark,
        createdAt: pointLogs.createdAt,
        user: {
          nickname: users.nickname,
          mobile: users.mobile,
        },
      })
      .from(pointLogs)
      .leftJoin(users, eq(pointLogs.userId, users.id))
      .orderBy(desc(pointLogs.createdAt))
      .limit(limit)
      .offset(offset);

    const [{ count }] = await this.db
      .select({ count: sql`count(*)` })
      .from(pointLogs);

    return {
      logs,
      total: parseInt(count),
    };
  }

  // 管理员功能：系统调整积分
  async systemAdjustPoints(
    userId: string,
    amount: number,
    remark: string,
    adminId: string
  ): Promise<void> {
    const adjustRemark = `系统调整 - ${remark} (操作员: ${adminId})`;
    
    if (amount > 0) {
      await this.addPoints(userId, amount, 'system_adjust', adminId, adjustRemark);
    } else {
      await this.deductPoints(userId, Math.abs(amount), 'system_adjust', adminId, adjustRemark);
    }
  }
}
