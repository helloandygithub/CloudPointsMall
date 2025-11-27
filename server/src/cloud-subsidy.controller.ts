import { Controller, Get, Post, Put, Delete, Body, Param, Query } from '@nestjs/common';

// 简化数据库连接（与其他控制器保持一致）
const { Pool } = require('pg');
const pool = new Pool({
  user: 'kongkevin',
  host: 'localhost',
  database: 'cloudpointsmall',
  password: '',
  port: 5432,
});

// DTO定义（基于积分管理的简洁模式）
interface CreateCloudSubsidyDto {
  title: string;
  description: string;
  cloudProvider: string;
  serviceType: string;
  subsidyRateMin: number; // 最小补贴比例
  subsidyRateMax: number; // 最大补贴比例
  maxSubsidyAmount: number;
  eligibilityRules: string[];
  requiredDocuments: string[];
  applicationDeadline: string;
  jumpUrl?: string; // 国补专属下单链接
}

interface UpdateCloudSubsidyDto {
  title?: string;
  description?: string;
  cloudProvider?: string;
  serviceType?: string;
  subsidyRateMin?: number; // 最小补贴比例
  subsidyRateMax?: number; // 最大补贴比例
  maxSubsidyAmount?: number;
  eligibilityRules?: string[];
  requiredDocuments?: string[];
  applicationDeadline?: string;
  jumpUrl?: string; // 国补专属下单链接
  status?: 'active' | 'inactive' | 'expired';
}

@Controller('cloud-subsidy')
export class CloudSubsidyController {
  constructor() {}

  private async query(text: string, params?: any[]) {
    const client = await pool.connect();
    try {
      const result = await client.query(text, params);
      return result.rows;
    } finally {
      client.release();
    }
  }

  // 获取国补上云活动列表（完全按照积分管理的经典模式）
  @Get('list')
  async getCloudSubsidyActivities(
    @Query('status') status?: string,
    @Query('cloudProvider') cloudProvider?: string,
    @Query('search') search?: string
  ) {
    console.log('🎯 Getting cloud subsidy activities list');
    try {
      let query = `
        SELECT 
          id,
          title,
          description,
          cloud_provider as "cloudProvider",
          service_type as "serviceType",
          subsidy_rate_min as "subsidyRateMin",
          subsidy_rate_max as "subsidyRateMax",
          max_subsidy_amount as "maxSubsidyAmount",
          eligibility_rules as "eligibilityRules",
          required_documents as "requiredDocuments",
          application_deadline as "applicationDeadline",
          jump_url as "jumpUrl",
          status,
          participant_count as "participantCount",
          total_subsidy_paid as "totalSubsidyPaid",
          created_at as "createdAt",
          updated_at as "updatedAt"
        FROM cloud_subsidy_activities
        WHERE 1=1
      `;
      
      const params: any[] = [];
      let paramIndex = 1;

      if (status) {
        query += ` AND status = $${paramIndex}`;
        params.push(status);
        paramIndex++;
      }

      if (cloudProvider) {
        query += ` AND cloud_provider = $${paramIndex}`;
        params.push(cloudProvider);
        paramIndex++;
      }

      if (search) {
        query += ` AND (title ILIKE $${paramIndex} OR description ILIKE $${paramIndex} OR cloud_provider ILIKE $${paramIndex})`;
        params.push(`%${search}%`);
        paramIndex++;
      }

      query += ' ORDER BY created_at DESC';

      const result = await this.query(query, params);
      
      // 解析JSON字段
      const processedResult = result.map((activity: any) => ({
        ...activity,
        eligibilityRules: activity.eligibilityRules ? JSON.parse(activity.eligibilityRules) : [],
        requiredDocuments: activity.requiredDocuments ? JSON.parse(activity.requiredDocuments) : []
      }));

      console.log('✅ Cloud subsidy activities fetched successfully:', processedResult.length);
      
      return {
        status: 'success',
        data: processedResult,
        count: processedResult.length
      };
    } catch (error: any) {
      console.error('❌ Error fetching cloud subsidy activities:', error);
      return {
        status: 'error',
        message: error.message
      };
    }
  }

  // 创建国补上云活动（完全按照积分管理的经典模式）
  @Post('create')
  async createCloudSubsidyActivity(@Body() createDto: CreateCloudSubsidyDto) {
    console.log('🆕 Creating new cloud subsidy activity:', createDto);
    try {
      const newActivity = {
        id: `cloud_subsidy_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        title: createDto.title,
        description: createDto.description,
        cloud_provider: createDto.cloudProvider,
        service_type: createDto.serviceType,
        subsidy_rate_min: createDto.subsidyRateMin,
        subsidy_rate_max: createDto.subsidyRateMax,
        max_subsidy_amount: createDto.maxSubsidyAmount,
        eligibility_rules: JSON.stringify(createDto.eligibilityRules),
        required_documents: JSON.stringify(createDto.requiredDocuments),
        application_deadline: createDto.applicationDeadline,
        jump_url: createDto.jumpUrl || null, // 国补专属下单链接
        status: 'active',
        participant_count: 0,
        total_subsidy_paid: 0,
        created_at: new Date(),
        updated_at: new Date()
      };

      const insertQuery = `
        INSERT INTO cloud_subsidy_activities (
          id, title, description, cloud_provider, service_type, subsidy_rate_min, subsidy_rate_max,
          max_subsidy_amount, eligibility_rules, required_documents, application_deadline,
          jump_url, status, participant_count, total_subsidy_paid, created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)
        RETURNING *
      `;

      const result = await this.query(insertQuery, [
        newActivity.id,
        newActivity.title,
        newActivity.description,
        newActivity.cloud_provider,
        newActivity.service_type,
        newActivity.subsidy_rate_min,
        newActivity.subsidy_rate_max,
        newActivity.max_subsidy_amount,
        newActivity.eligibility_rules,
        newActivity.required_documents,
        newActivity.application_deadline,
        newActivity.jump_url,
        newActivity.status,
        newActivity.participant_count,
        newActivity.total_subsidy_paid,
        newActivity.created_at,
        newActivity.updated_at
      ]);

      console.log('✅ Cloud subsidy activity created successfully:', result[0]);

      return {
        status: 'success',
        message: '国补上云活动创建成功',
        data: result[0]
      };
    } catch (error: any) {
      console.error('❌ Error creating cloud subsidy activity:', error);
      return {
        status: 'error',
        message: '国补上云活动创建失败：' + error.message
      };
    }
  }

  // 更新国补上云活动（扩展积分管理的更新模式）
  @Put(':id')
  async updateCloudSubsidyActivity(@Param('id') id: string, @Body() updateDto: UpdateCloudSubsidyDto) {
    console.log('📝 Updating cloud subsidy activity:', id, updateDto);
    try {
      const updateData: any = {
        updated_at: new Date()
      };
      
      if (updateDto.title !== undefined) updateData.title = updateDto.title;
      if (updateDto.description !== undefined) updateData.description = updateDto.description;
      if (updateDto.cloudProvider !== undefined) updateData.cloud_provider = updateDto.cloudProvider;
      if (updateDto.serviceType !== undefined) updateData.service_type = updateDto.serviceType;
      if (updateDto.subsidyRate !== undefined) updateData.subsidy_rate = updateDto.subsidyRate;
      if (updateDto.maxSubsidyAmount !== undefined) updateData.max_subsidy_amount = updateDto.maxSubsidyAmount;
      if (updateDto.eligibilityRules !== undefined) updateData.eligibility_rules = JSON.stringify(updateDto.eligibilityRules);
      if (updateDto.requiredDocuments !== undefined) updateData.required_documents = JSON.stringify(updateDto.requiredDocuments);
      if (updateDto.applicationDeadline !== undefined) updateData.application_deadline = updateDto.applicationDeadline;
      if (updateDto.status !== undefined) updateData.status = updateDto.status;

      const updateQuery = `
        UPDATE cloud_subsidy_activities 
        SET ${Object.keys(updateData).map((key, index) => `${key} = $${index + 2}`).join(', ')}
        WHERE id = $1
        RETURNING *
      `;

      const result = await this.query(updateQuery, [id, ...Object.values(updateData)]);

      if (result.length === 0) {
        return {
          status: 'error',
          message: '国补上云活动不存在'
        };
      }

      console.log('✅ Cloud subsidy activity updated successfully:', result[0]);
      return {
        status: 'success',
        message: '国补上云活动更新成功',
        data: result[0]
      };

    } catch (error: any) {
      console.error('❌ Error updating cloud subsidy activity:', error);
      return {
        status: 'error',
        message: '国补上云活动更新失败：' + error.message
      };
    }
  }

  // 删除国补上云活动（完全按照积分管理的经典模式）
  @Delete(':id')
  async deleteCloudSubsidyActivity(@Param('id') id: string) {
    console.log('🗑️ Deleting cloud subsidy activity:', id);
    try {
      const deleteQuery = `DELETE FROM cloud_subsidy_activities WHERE id = $1 RETURNING *`;
      const result = await this.query(deleteQuery, [id]);

      if (result.length === 0) {
        return {
          status: 'error',
          message: '国补上云活动不存在'
        };
      }

      console.log('✅ Cloud subsidy activity deleted successfully');
      return {
        status: 'success',
        message: '国补上云活动删除成功'
      };

    } catch (error: any) {
      console.error('❌ Error deleting cloud subsidy activity:', error);
      return {
        status: 'error',
        message: '国补上云活动删除失败：' + error.message
      };
    }
  }

  // 激活/停用活动（扩展状态管理）
  @Put(':id/toggle-status')
  async toggleActivityStatus(@Param('id') id: string) {
    console.log('🔄 Toggling cloud subsidy activity status:', id);
    try {
      // 先获取当前状态
      const currentActivity = await this.query('SELECT status FROM cloud_subsidy_activities WHERE id = $1', [id]);
      
      if (currentActivity.length === 0) {
        return {
          status: 'error',
          message: '国补上云活动不存在'
        };
      }

      const newStatus = currentActivity[0].status === 'active' ? 'inactive' : 'active';
      
      return this.updateCloudSubsidyActivity(id, { status: newStatus });
    } catch (error: any) {
      console.error('❌ Error toggling activity status:', error);
      return {
        status: 'error',
        message: '切换活动状态失败：' + error.message
      };
    }
  }

  // 用户提交国补上云申请
  @Post('applications')
  async createCloudSubsidyApplication(@Body() applicationData: {
    activityId: string;
    orderNumber: string;
    orderAmount?: number;
    userId: string;
    userName?: string;
    userPhone?: string;
  }) {
    try {
      console.log('🔄 Creating cloud subsidy application:', applicationData);

      // 验证活动是否存在且有效
      const activityQuery = `
        SELECT id, title, cloud_provider, service_type, status 
        FROM cloud_subsidy_activities 
        WHERE id = $1 AND status = 'active'
      `;
      const activityResult = await this.query(activityQuery, [applicationData.activityId]);
      
      if (activityResult.length === 0) {
        return {
          status: 'error',
          message: '活动不存在或已结束'
        };
      }

      const activity = activityResult[0];
      
      // 创建申请记录
      const applicationId = `cloud_app_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      const insertQuery = `
        INSERT INTO cloud_subsidy_applications (
          id, activity_id, activity_title, cloud_provider, service_type,
          user_id, user_name, user_phone, order_number, order_amount,
          status, created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
        RETURNING *
      `;

      const values = [
        applicationId,
        applicationData.activityId,
        activity.title,
        activity.cloud_provider,
        activity.service_type,
        applicationData.userId,
        applicationData.userName || '用户',
        applicationData.userPhone || '',
        applicationData.orderNumber,
        applicationData.orderAmount || null,
        'pending',
        new Date(),
        new Date()
      ];

      const result = await this.query(insertQuery, values);
      
      console.log('✅ Cloud subsidy application created successfully:', result[0]);
      
      return {
        status: 'success',
        message: '国补申请提交成功',
        data: result[0]
      };
    } catch (error: any) {
      console.error('❌ Error creating cloud subsidy application:', error);
      return {
        status: 'error',
        message: '提交申请失败：' + error.message
      };
    }
  }

  // 获取用户的国补申请列表
  @Get('applications/user/:userId')
  async getUserCloudSubsidyApplications(@Param('userId') userId: string) {
    try {
      console.log('🔄 Fetching cloud subsidy applications for user:', userId);
      
      const query = `
        SELECT * FROM cloud_subsidy_applications 
        WHERE user_id = $1 
        ORDER BY created_at DESC
      `;
      
      const applications = await this.query(query, [userId]);
      
      console.log('✅ Found cloud subsidy applications:', applications.length);
      
      return {
        status: 'success',
        data: applications,
        count: applications.length
      };
    } catch (error: any) {
      console.error('❌ Error fetching user cloud subsidy applications:', error);
      return {
        status: 'error',
        message: '获取申请列表失败：' + error.message,
        data: [],
        count: 0
      };
    }
  }

  // 获取所有国补申请列表（管理后台用）
  @Get('applications')
  async getAllCloudSubsidyApplications(@Query() query: {
    page?: string;
    limit?: string;
    status?: string;
    search?: string;
  }) {
    try {
      const page = parseInt(query.page || '1');
      const limit = parseInt(query.limit || '10');
      const offset = (page - 1) * limit;
      
      let whereClause = '';
      const queryParams: any[] = [];
      let paramIndex = 1;

      if (query.status) {
        whereClause += ` WHERE status = $${paramIndex}`;
        queryParams.push(query.status);
        paramIndex++;
      }

      if (query.search) {
        const searchClause = whereClause ? ' AND ' : ' WHERE ';
        whereClause += `${searchClause}(activity_title ILIKE $${paramIndex} OR user_name ILIKE $${paramIndex} OR order_number ILIKE $${paramIndex})`;
        queryParams.push(`%${query.search}%`);
        paramIndex++;
      }

      // 获取总数
      const countQuery = `SELECT COUNT(*) as total FROM cloud_subsidy_applications${whereClause}`;
      const countResult = await this.query(countQuery, queryParams);
      const total = parseInt(countResult[0].total);

      // 获取数据
      const dataQuery = `
        SELECT * FROM cloud_subsidy_applications 
        ${whereClause}
        ORDER BY created_at DESC 
        LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
      `;
      queryParams.push(limit, offset);
      
      const applications = await this.query(dataQuery, queryParams);
      
      return {
        status: 'success',
        data: applications,
        count: applications.length,
        total,
        page,
        totalPages: Math.ceil(total / limit)
      };
    } catch (error: any) {
      console.error('❌ Error fetching cloud subsidy applications:', error);
      return {
        status: 'error',
        message: '获取申请列表失败：' + error.message,
        data: [],
        count: 0,
        total: 0,
        page: 1,
        totalPages: 1
      };
    }
  }

  // 更新国补申请状态（管理后台用）- 集成积分系统
  @Post('applications/:id/update')
  async updateCloudSubsidyApplication(@Param('id') id: string, @Body() updateData: {
    status?: 'pending' | 'approved' | 'rejected';
    adminNotes?: string;
    subsidyAmount?: number;
    pointsAwarded?: number;
  }) {
    try {
      console.log('🔄 Updating cloud subsidy application:', id, updateData);

      // 首先获取当前申请状态
      const currentApplicationQuery = `
        SELECT user_id, status, points_awarded 
        FROM cloud_subsidy_applications 
        WHERE id = $1
      `;
      const currentApplication = await this.query(currentApplicationQuery, [id]);
      
      if (currentApplication.length === 0) {
        return {
          status: 'error',
          message: '申请记录不存在'
        };
      }

      const currentApp = currentApplication[0];
      const userId = currentApp.user_id;
      const oldStatus = currentApp.status;
      const oldPoints = currentApp.points_awarded || 0;
      const newStatus = updateData.status || oldStatus;
      const newPoints = updateData.pointsAwarded || 0;

      // 更新申请状态
      const updateQuery = `
        UPDATE cloud_subsidy_applications 
        SET status = COALESCE($1, status),
            admin_notes = COALESCE($2, admin_notes),
            subsidy_amount = COALESCE($3, subsidy_amount),
            points_awarded = COALESCE($4, points_awarded),
            updated_at = $5
        WHERE id = $6
        RETURNING *
      `;

      const values = [
        updateData.status || null,
        updateData.adminNotes || null,
        updateData.subsidyAmount || null,
        updateData.pointsAwarded !== undefined ? updateData.pointsAwarded : null,
        new Date(),
        id
      ];

      const result = await this.query(updateQuery, values);

      // 积分变化逻辑
      let pointsChange = 0;
      
      if (oldStatus === 'pending' && newStatus === 'approved' && newPoints > 0) {
        // 从待审核到通过：增加积分
        pointsChange = newPoints;
        console.log(`💰 Adding ${newPoints} points to user ${userId}`);
      } else if (oldStatus === 'approved' && newStatus === 'pending') {
        // 从通过到待审核（撤销）：减少积分
        pointsChange = -oldPoints;
        console.log(`💸 Removing ${oldPoints} points from user ${userId}`);
      } else if (oldStatus === 'rejected' && newStatus === 'pending') {
        // 从拒绝到待审核（撤销）：无积分变化
        pointsChange = 0;
        console.log(`🔄 Status change from rejected to pending, no points change`);
      } else if (oldStatus === 'approved' && newStatus === 'approved' && newPoints !== oldPoints) {
        // 已通过状态下修改积分：计算差值
        pointsChange = newPoints - oldPoints;
        console.log(`🔄 Adjusting points from ${oldPoints} to ${newPoints}, change: ${pointsChange}`);
      }

      // 如果有积分变化，更新用户积分余额
      if (pointsChange !== 0) {
        await this.updateUserPoints(userId, pointsChange);
      }

      console.log('✅ Cloud subsidy application updated successfully');
      
      return {
        status: 'success',
        message: '申请状态更新成功',
        data: result[0]
      };
    } catch (error: any) {
      console.error('❌ Error updating cloud subsidy application:', error);
      return {
        status: 'error',
        message: '更新申请状态失败：' + error.message
      };
    }
  }

  // 更新用户积分余额的辅助方法
  private async updateUserPoints(userId: string, pointsChange: number) {
    try {
      console.log(`🔄 Updating user ${userId} points by ${pointsChange}`);
      
      // 获取当前积分余额
      const getCurrentPointsQuery = `
        SELECT point_balance FROM users WHERE id = $1
      `;
      const currentPointsResult = await this.query(getCurrentPointsQuery, [userId]);
      
      if (currentPointsResult.length === 0) {
        console.error(`❌ User ${userId} not found`);
        return;
      }

      const currentPoints = currentPointsResult[0].point_balance || 0;
      const newBalance = Math.max(0, currentPoints + pointsChange); // 确保积分不为负数

      // 更新积分余额
      const updatePointsQuery = `
        UPDATE users 
        SET point_balance = $1, updated_at = $2 
        WHERE id = $3
      `;
      
      await this.query(updatePointsQuery, [newBalance, new Date(), userId]);
      
      console.log(`✅ User ${userId} points updated: ${currentPoints} -> ${newBalance} (change: ${pointsChange})`);
      
      // 记录积分变动历史（如果需要的话）
      await this.recordPointsHistory(userId, pointsChange, newBalance, 'cloud_subsidy');
      
    } catch (error: any) {
      console.error('❌ Error updating user points:', error);
      throw error;
    }
  }

  // 记录积分变动历史的辅助方法
  private async recordPointsHistory(userId: string, pointsChange: number, newBalance: number, source: string) {
    try {
      const historyQuery = `
        INSERT INTO user_points_history (
          id, user_id, points_change, balance_after, source, description, created_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      `;
      
      const historyId = `points_history_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const description = pointsChange > 0 ? '国补上云申请审核通过' : '国补上云申请撤销';
      
      await this.query(historyQuery, [
        historyId,
        userId,
        pointsChange,
        newBalance,
        source,
        description,
        new Date()
      ]);
      
      console.log(`✅ Points history recorded for user ${userId}`);
    } catch (error: any) {
      console.error('❌ Error recording points history:', error);
      // 不抛出错误，因为这不是关键功能
    }
  }

  // 创建国补申请表
  @Post('migrate/create-applications-table')
  async createCloudSubsidyApplicationsTable() {
    try {
      console.log('🔧 Creating cloud_subsidy_applications table...');
      
      const createTableQuery = `
        CREATE TABLE IF NOT EXISTS cloud_subsidy_applications (
          id VARCHAR(255) PRIMARY KEY,
          activity_id VARCHAR(255) NOT NULL,
          activity_title VARCHAR(255) NOT NULL,
          cloud_provider VARCHAR(100) NOT NULL,
          service_type VARCHAR(100) NOT NULL,
          user_id VARCHAR(255) NOT NULL,
          user_name VARCHAR(100),
          user_phone VARCHAR(20),
          order_number VARCHAR(255) NOT NULL,
          order_amount DECIMAL(10,2),
          status VARCHAR(20) DEFAULT 'pending',
          admin_notes TEXT,
          subsidy_amount DECIMAL(10,2),
          points_awarded INTEGER,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `;
      
      await this.query(createTableQuery);
      
      console.log('✅ Successfully created cloud_subsidy_applications table');
      
      return {
        status: 'success',
        message: '国补申请表创建成功'
      };
    } catch (error: any) {
      console.error('❌ Error creating applications table:', error);
      return {
        status: 'error',
        message: '创建申请表失败：' + error.message
      };
    }
  }

  // 临时数据库迁移端点 - 添加jump_url字段
  @Post('migrate/add-jump-url')
  async addJumpUrlColumn() {
    try {
      console.log('🔧 Adding jump_url column to cloud_subsidy_activities table...');
      
      const alterQuery = `
        ALTER TABLE cloud_subsidy_activities 
        ADD COLUMN IF NOT EXISTS jump_url TEXT
      `;
      
      await this.query(alterQuery);
      
      console.log('✅ Successfully added jump_url column');
      
      return {
        status: 'success',
        message: 'jump_url字段已成功添加到数据库表中'
      };
    } catch (error: any) {
      console.error('❌ Error adding jump_url column:', error);
      return {
        status: 'error',
        message: '添加jump_url字段失败：' + error.message
      };
    }
  }

  // 数据库迁移端点 - 更新补贴比例为区间字段
  @Post('migrate/update-subsidy-rate-range')
  async updateSubsidyRateToRange() {
    try {
      console.log('🔧 Updating subsidy rate to range fields...');
      
      // 添加新的区间字段并迁移数据
      const alterQueries = [
        `ALTER TABLE cloud_subsidy_activities ADD COLUMN IF NOT EXISTS subsidy_rate_min DECIMAL(5,2)`,
        `ALTER TABLE cloud_subsidy_activities ADD COLUMN IF NOT EXISTS subsidy_rate_max DECIMAL(5,2)`,
        // 将现有的 subsidy_rate 数据迁移到新字段
        `UPDATE cloud_subsidy_activities 
         SET subsidy_rate_min = subsidy_rate, 
             subsidy_rate_max = subsidy_rate 
         WHERE subsidy_rate_min IS NULL AND subsidy_rate_max IS NULL`,
        // 删除旧字段的非空约束（如果存在）
        `ALTER TABLE cloud_subsidy_activities ALTER COLUMN subsidy_rate DROP NOT NULL`,
      ];
      
      for (const query of alterQueries) {
        try {
          await this.query(query);
        } catch (err: any) {
          console.log(`⚠️ Query warning (may be expected): ${err.message}`);
        }
      }
      
      console.log('✅ Successfully updated subsidy rate to range fields');
      
      return {
        status: 'success',
        message: '补贴比例区间字段已成功更新'
      };
    } catch (error: any) {
      console.error('❌ Error updating subsidy rate fields:', error);
      return {
        status: 'error',
        message: '更新补贴比例字段失败：' + error.message
      };
    }
  }

  // 获取国补上云活动统计数据（扩展积分管理的统计模式）
  @Get('stats')
  async getCloudSubsidyStats() {
    console.log('📊 Getting cloud subsidy statistics');
    try {
      const statsQuery = `
        SELECT 
          status,
          COUNT(*) as count,
          COALESCE(SUM(participant_count), 0) as total_participants,
          COALESCE(SUM(total_subsidy_paid), 0) as total_subsidy_paid
        FROM cloud_subsidy_activities 
        GROUP BY status
      `;

      const result = await this.query(statsQuery);
      
      const stats = {
        total: 0,
        active: 0,
        inactive: 0,
        expired: 0,
        totalParticipants: 0,
        totalSubsidyPaid: 0
      };

      result.forEach((row: any) => {
        stats.total += parseInt(row.count);
        stats.totalParticipants += parseInt(row.total_participants);
        stats.totalSubsidyPaid += parseFloat(row.total_subsidy_paid);
        
        switch (row.status) {
          case 'active':
            stats.active = parseInt(row.count);
            break;
          case 'inactive':
            stats.inactive = parseInt(row.count);
            break;
          case 'expired':
            stats.expired = parseInt(row.count);
            break;
        }
      });

      console.log('✅ Cloud subsidy stats fetched:', stats);
      return {
        status: 'success',
        data: stats
      };
    } catch (error: any) {
      console.error('❌ Error fetching cloud subsidy stats:', error);
      return {
        status: 'error',
        message: error.message
      };
    }
  }
}
