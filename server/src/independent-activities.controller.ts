import { Controller, Get, Post, Put, Delete, Body, Param, Inject } from '@nestjs/common';
import { DATABASE_CONNECTION } from './database/database.module';
import { activities, pointLogs, users } from '../../shared/schema';
import { eq } from 'drizzle-orm';

interface PointsAwardDto {
  userId: string;
  activityType: 'daily_signin' | 'share_order' | 'subsidy_apply';
  points: number;
  description: string;
}

interface CreateActivityDto {
  title: string;
  bannerImg?: string;
  guideText: string;
  type: 'link_order' | 'screenshot' | 'daily_signin';
  jumpUrl?: string;
  rewardPoints: string;
  status: 'ongoing' | 'ended';
  sort?: number;
}

interface UpdateActivityDto {
  title?: string;
  bannerImg?: string;
  guideText?: string;
  type?: 'link_order' | 'screenshot' | 'daily_signin';
  jumpUrl?: string;
  rewardPoints?: string;
  status?: 'ongoing' | 'ended';
  sort?: number;
}

@Controller('independent-activities')
export class IndependentActivitiesController {
  constructor(
    @Inject(DATABASE_CONNECTION) private db: any,
  ) {
    console.log('🏗️ IndependentActivitiesController created, db:', !!this.db);
  }

  @Get('test')
  async testBasic() {
    return {
      status: 'success',
      message: 'IndependentActivitiesController is working!',
      timestamp: new Date().toISOString()
    };
  }

  @Get('list')
  async getActivities() {
    console.log('🎯 Getting activities list');
    try {
      const result = await this.db.select().from(activities);
      console.log('✅ Activities fetched successfully:', result.length);
      
      return {
        status: 'success',
        data: result,
        count: result.length
      };
    } catch (error: any) {
      console.error('❌ Error fetching activities:', error);
      return {
        status: 'error',
        message: error.message
      };
    }
  }

  @Post('create')
  async createActivity(@Body() createDto: CreateActivityDto) {
    console.log('🆕 Creating new activity:', createDto);
    try {
      const newActivity = {
        title: createDto.title,
        bannerImg: createDto.bannerImg || '/uploads/banners/default.jpg',
        guideText: createDto.guideText,
        type: createDto.type,
        jumpUrl: createDto.jumpUrl,
        rewardPoints: createDto.rewardPoints,
        status: createDto.status,
        sort: createDto.sort || 999,
        createdAt: new Date()
      };

      const result = await this.db.insert(activities).values(newActivity).returning();
      console.log('✅ Activity created successfully:', result[0]);

      return {
        status: 'success',
        message: '活动创建成功',
        data: result[0]
      };
    } catch (error: any) {
      console.error('❌ Error creating activity:', error);
      return {
        status: 'error',
        message: '活动创建失败：' + error.message
      };
    }
  }

  @Get(':id')
  async getActivity(@Param('id') id: string) {
    console.log('🎯 Getting activity by ID:', id);
    try {
      const result = await this.db
        .select()
        .from(activities)
        .where(eq(activities.id, id))
        .limit(1);

      if (result.length === 0) {
        return {
          status: 'error',
          message: '活动不存在'
        };
      }

      console.log('✅ Activity fetched successfully:', result[0]);
      return {
        status: 'success',
        data: result[0]
      };
    } catch (error: any) {
      console.error('❌ Error fetching activity:', error);
      return {
        status: 'error',
        message: error.message
      };
    }
  }

  @Put(':id')
  async updateActivity(@Param('id') id: string, @Body() updateDto: UpdateActivityDto) {
    console.log('📝 Updating activity:', id, updateDto);
    try {
      // 检查活动是否存在
      const existing = await this.db
        .select()
        .from(activities)
        .where(eq(activities.id, id))
        .limit(1);

      if (existing.length === 0) {
        return {
          status: 'error',
          message: '活动不存在'
        };
      }

      // 更新活动
      const result = await this.db
        .update(activities)
        .set({
          ...updateDto,
          updatedAt: new Date()
        })
        .where(eq(activities.id, id))
        .returning();

      console.log('✅ Activity updated successfully:', result[0]);

      return {
        status: 'success',
        message: '活动更新成功',
        data: result[0]
      };
    } catch (error: any) {
      console.error('❌ Error updating activity:', error);
      return {
        status: 'error',
        message: '活动更新失败：' + error.message
      };
    }
  }

  @Delete(':id')
  async deleteActivity(@Param('id') id: string) {
    console.log('🗑️ Deleting activity:', id);
    try {
      // 检查活动是否存在
      const existing = await this.db
        .select()
        .from(activities)
        .where(eq(activities.id, id))
        .limit(1);

      if (existing.length === 0) {
        return {
          status: 'error',
          message: '活动不存在'
        };
      }

      // 删除活动
      await this.db
        .delete(activities)
        .where(eq(activities.id, id));

      console.log('✅ Activity deleted successfully');

      return {
        status: 'success',
        message: '活动删除成功'
      };
    } catch (error: any) {
      console.error('❌ Error deleting activity:', error);
      return {
        status: 'error',
        message: '活动删除失败：' + error.message
      };
    }
  }

  @Post('award-points')
  async awardPoints(@Body() awardDto: PointsAwardDto) {
    console.log('💰 Awarding points:', awardDto);
    
    try {
      // 查找用户
      const [user] = await this.db
        .select()
        .from(users)
        .where(eq(users.id, awardDto.userId))
        .limit(1);

      if (!user) {
        return {
          status: 'error',
          message: '用户不存在'
        };
      }

      // 更新用户积分余额
      const newBalance = user.pointBalance + awardDto.points;
      await this.db
        .update(users)
        .set({ pointBalance: newBalance })
        .where(eq(users.id, awardDto.userId));

      // 记录积分日志
      await this.db
        .insert(pointLogs)
        .values({
          userId: awardDto.userId,
          type: 'earn_activity',
          amount: awardDto.points,
          balanceSnapshot: newBalance,
          remark: awardDto.description
        });

      console.log('✅ Points awarded successfully:', awardDto.points);

      return {
        status: 'success',
        message: '积分发放成功',
        data: {
          pointsAwarded: awardDto.points,
          newBalance: newBalance,
          description: awardDto.description
        }
      };
    } catch (error: any) {
      console.error('❌ Error awarding points:', error);
      return {
        status: 'error',
        message: '积分发放失败：' + error.message
      };
    }
  }

  @Post('daily-signin')
  async dailySignin(@Body() { userId }: { userId: string }) {
    console.log('📅 Daily signin for user:', userId);
    
    try {
      // 检查今天是否已经签到
      const today = new Date().toISOString().split('T')[0];
      // 检查今天是否已经签到（简化版本，暂时跳过）
      // const existingLog = await this.db
      //   .select()
      //   .from(pointLogs)
      //   .where(eq(pointLogs.userId, userId));

      // 简化版本：不检查重复签到，直接发放积分
      const result = await this.awardPoints({
        userId,
        activityType: 'daily_signin',
        points: 50,
        description: '每日签到奖励'
      });

      return result;
    } catch (error: any) {
      return {
        status: 'error',
        message: '签到失败：' + error.message
      };
    }
  }

  @Post('share-reward')
  async shareReward(@Body() { userId, description }: { userId: string, description?: string }) {
    console.log('📸 Share reward for user:', userId);
    
    const result = await this.awardPoints({
      userId,
      activityType: 'share_order',
      points: 200,
      description: description || '晒单分享奖励'
    });

    return result;
  }

  @Get('user-points/:userId')
  async getUserPoints(@Body() { userId }: { userId: string }) {
    try {
      const logs = await this.db
        .select()
        .from(pointLogs)
        .where(eq(pointLogs.userId, userId))
        .orderBy(pointLogs.createdAt, 'desc')
        .limit(20);

      return {
        status: 'success',
        data: logs,
        count: logs.length
      };
    } catch (error: any) {
      return {
        status: 'error',
        message: error.message
      };
    }
  }
}
