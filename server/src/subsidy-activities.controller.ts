import { Controller, Get, Post, Put, Delete, Body, Param, Inject } from '@nestjs/common';
import { DATABASE_CONNECTION } from './database/database.module';
import { subsidyActivities, activities } from '../../shared/schema';
import { eq, sql } from 'drizzle-orm';

interface CreateSubsidyActivityDto {
  title: string;
  bannerImg?: string;
  description: string;
  subsidyAmount: number;
  originalPrice: number;
  subsidyPrice: number;
  category: string;
  eligibilityRules: string[];
  requiredDocuments: string[];
  applicationDeadline?: string;
  maxParticipants?: number;
  status: 'ongoing' | 'ended';
  sort?: number;
}

interface UpdateSubsidyActivityDto {
  title?: string;
  bannerImg?: string;
  description?: string;
  subsidyAmount?: number;
  originalPrice?: number;
  subsidyPrice?: number;
  category?: string;
  eligibilityRules?: string[];
  requiredDocuments?: string[];
  applicationDeadline?: string;
  maxParticipants?: number;
  status?: 'ongoing' | 'ended';
  sort?: number;
}

@Controller('subsidy-activities')
export class SubsidyActivitiesController {
  constructor(
    @Inject(DATABASE_CONNECTION) private db: any,
  ) {
    console.log('🏗️ SubsidyActivitiesController created, db:', !!this.db);
  }

  @Get('test')
  async testBasic() {
    console.log('🧪 Testing subsidy activities controller');
    return {
      status: 'success',
      message: 'Subsidy Activities Controller is working',
      timestamp: new Date().toISOString()
    };
  }

  @Get('test-activities')
  async testActivitiesTable() {
    console.log('🔍 Testing activities table access...');
    try {
      // 测试积分活动表（已知工作正常）
      const activitiesResult = await this.db.select().from(activities);
      console.log('✅ Activities table works:', activitiesResult.length);
      
      return {
        status: 'success',
        message: 'Activities table accessible',
        count: activitiesResult.length
      };
    } catch (error: any) {
      console.error('❌ Activities table test failed:', error);
      return {
        status: 'error',
        message: error.message
      };
    }
  }

  @Post('create-test')
  async createTestActivity(@Body() createDto: any) {
    console.log('🧪 Creating test activity in activities table:', createDto);
    try {
      // 临时解决方案：在积分活动表中创建测试数据
      const newActivity = {
        title: `[补贴活动] ${createDto.title}`,
        bannerImg: createDto.bannerImg || '/uploads/banners/subsidy-default.jpg',
        guideText: createDto.description,
        type: 'link_order', // 使用有效的枚举值
        jumpUrl: '/subsidy-zone',
        rewardPoints: '补贴活动奖励',
        status: createDto.status || 'ongoing',
        sort: createDto.sort || 999,
        createdAt: new Date()
      };

      const result = await this.db.insert(activities).values(newActivity).returning();
      console.log('✅ Test activity created successfully:', result[0]);

      return {
        status: 'success',
        message: '测试补贴活动创建成功',
        data: result[0]
      };
    } catch (error: any) {
      console.error('❌ Error creating test activity:', error);
      return {
        status: 'error',
        message: '测试补贴活动创建失败：' + error.message
      };
    }
  }

  @Get('list')
  async getSubsidyActivities() {
    console.log('🎯 Getting subsidy activities list');
    try {
      // 完全按照积分活动的经典模式：直接查询activities表中的补贴活动
      const result = await this.db.select().from(activities);
      const subsidyActivities = result.filter((activity: any) => 
        activity.title && activity.title.includes('[补贴活动]')
      );
      console.log('✅ Subsidy activities fetched successfully:', subsidyActivities.length);
      
      return {
        status: 'success',
        data: subsidyActivities,
        count: subsidyActivities.length
      };
    } catch (error: any) {
      console.error('❌ Error fetching subsidy activities:', error);
      return {
        status: 'error',
        message: error.message
      };
    }
  }

  @Get(':id')
  async getSubsidyActivity(@Param('id') id: string) {
    console.log('🎯 Getting subsidy activity by ID:', id);
    try {
      const result = await this.db
        .select()
        .from(subsidyActivities)
        .where(eq(subsidyActivities.id, id))
        .limit(1);

      if (result.length === 0) {
        return {
          status: 'error',
          message: '补贴活动不存在'
        };
      }

      console.log('✅ Subsidy activity fetched successfully:', result[0]);
      return {
        status: 'success',
        data: result[0]
      };
    } catch (error: any) {
      console.error('❌ Error fetching subsidy activity:', error);
      return {
        status: 'error',
        message: error.message
      };
    }
  }

  @Post('create')
  async createSubsidyActivity(@Body() createDto: CreateSubsidyActivityDto) {
    console.log('🆕 Creating new subsidy activity:', createDto);
    try {
      // 完全按照积分活动的经典模式：直接插入activities表
      const newActivity = {
        title: `[补贴活动] ${createDto.title}`,
        bannerImg: createDto.bannerImg || '/uploads/banners/subsidy-default.jpg',
        guideText: createDto.description,
        type: 'link_order',
        jumpUrl: '/subsidy-zone',
        rewardPoints: `补贴金额: ¥${createDto.subsidyAmount}`,
        status: createDto.status || 'ongoing',
        sort: createDto.sort || 999,
        createdAt: new Date()
      };

      const result = await this.db.insert(activities).values(newActivity).returning();
      console.log('✅ Subsidy activity created successfully:', result[0]);

      return {
        status: 'success',
        message: '补贴活动创建成功',
        data: result[0]
      };
    } catch (error: any) {
      console.error('❌ Error creating subsidy activity:', error);
      return {
        status: 'error',
        message: '补贴活动创建失败：' + error.message
      };
    }
  }

  @Put(':id')
  async updateSubsidyActivity(@Param('id') id: string, @Body() updateDto: UpdateSubsidyActivityDto) {
    console.log('📝 Updating subsidy activity:', id, updateDto);
    try {
      // 完全按照积分活动的经典模式：直接更新activities表
      const existingActivity = await this.db
        .select()
        .from(activities)
        .where(eq(activities.id, id))
        .limit(1);

      if (existingActivity.length === 0) {
        return {
          status: 'error',
          message: '补贴活动不存在'
        };
      }

      // 准备更新数据
      const updateData: any = {};
      
      if (updateDto.status !== undefined) {
        updateData.status = updateDto.status;
      }
      
      if (updateDto.title !== undefined) {
        updateData.title = `[补贴活动] ${updateDto.title}`;
      }
      
      if (updateDto.description !== undefined) {
        updateData.guideText = updateDto.description;
      }
      
      if (updateDto.subsidyAmount !== undefined) {
        updateData.rewardPoints = `补贴金额: ¥${updateDto.subsidyAmount}`;
      }

      const result = await this.db
        .update(activities)
        .set(updateData)
        .where(eq(activities.id, id))
        .returning();

      console.log('✅ Subsidy activity updated successfully:', result[0]);
      return {
        status: 'success',
        message: '补贴活动更新成功',
        data: result[0]
      };

    } catch (error: any) {
      console.error('❌ Error updating subsidy activity:', error);
      return {
        status: 'error',
        message: '补贴活动更新失败：' + error.message
      };
    }
  }

  @Delete(':id')
  async deleteSubsidyActivity(@Param('id') id: string) {
    console.log('🗑️ Deleting subsidy activity:', id);
    try {
      // 完全按照积分活动的经典模式：直接删除activities表中的记录
      const existingActivity = await this.db
        .select()
        .from(activities)
        .where(eq(activities.id, id))
        .limit(1);

      if (existingActivity.length === 0) {
        return {
          status: 'error',
          message: '补贴活动不存在'
        };
      }

      await this.db
        .delete(activities)
        .where(eq(activities.id, id));

      console.log('✅ Subsidy activity deleted successfully');
      return {
        status: 'success',
        message: '补贴活动删除成功'
      };

    } catch (error: any) {
      console.error('❌ Error deleting subsidy activity:', error);
      return {
        status: 'error',
        message: '补贴活动删除失败：' + error.message
      };
    }
  }
}
