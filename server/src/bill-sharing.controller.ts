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
interface CreateBillSharingDto {
  title: string;
  description: string;
  billType: string;
  subsidyPerBill: number;
  maxBillsPerUser: number;
  verificationRules: string[];
  sharingPlatforms: string[];
  startDate: string;
  endDate: string;
}

interface UpdateBillSharingDto {
  title?: string;
  description?: string;
  billType?: string;
  subsidyPerBill?: number;
  maxBillsPerUser?: number;
  verificationRules?: string[];
  sharingPlatforms?: string[];
  startDate?: string;
  endDate?: string;
  status?: 'active' | 'inactive' | 'expired';
}

@Controller('bill-sharing')
export class BillSharingController {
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

  // 获取晒单领积分活动列表（完全按照积分管理的经典模式）
  @Get('list')
  async getBillSharingActivities(
    @Query('status') status?: string,
    @Query('billType') billType?: string,
    @Query('search') search?: string
  ) {
    console.log('🎯 Getting bill sharing activities list');
    try {
      let query = `
        SELECT 
          id,
          title,
          description,
          bill_type as "billType",
          subsidy_per_bill as "subsidyPerBill",
          max_bills_per_user as "maxBillsPerUser",
          verification_rules as "verificationRules",
          sharing_platforms as "sharingPlatforms",
          start_date as "startDate",
          end_date as "endDate",
          status,
          participant_count as "participantCount",
          total_bills_shared as "totalBillsShared",
          total_subsidy_paid as "totalSubsidyPaid",
          created_at as "createdAt",
          updated_at as "updatedAt"
        FROM bill_sharing_activities
        WHERE 1=1
      `;
      
      const params: any[] = [];
      let paramIndex = 1;

      if (status) {
        query += ` AND status = $${paramIndex}`;
        params.push(status);
        paramIndex++;
      }

      if (billType) {
        query += ` AND bill_type = $${paramIndex}`;
        params.push(billType);
        paramIndex++;
      }

      if (search) {
        query += ` AND (title ILIKE $${paramIndex} OR description ILIKE $${paramIndex} OR bill_type ILIKE $${paramIndex})`;
        params.push(`%${search}%`);
        paramIndex++;
      }

      query += ' ORDER BY created_at DESC';

      const result = await this.query(query, params);
      
      // 解析JSON字段
      const processedResult = result.map((activity: any) => ({
        ...activity,
        verificationRules: activity.verificationRules ? JSON.parse(activity.verificationRules) : [],
        sharingPlatforms: activity.sharingPlatforms ? JSON.parse(activity.sharingPlatforms) : []
      }));

      console.log('✅ Bill sharing activities fetched successfully:', processedResult.length);
      
      return {
        status: 'success',
        data: processedResult,
        count: processedResult.length
      };
    } catch (error: any) {
      console.error('❌ Error fetching bill sharing activities:', error);
      return {
        status: 'error',
        message: error.message
      };
    }
  }

  // 创建晒单领积分活动（完全按照积分管理的经典模式）
  @Post('create')
  async createBillSharingActivity(@Body() createDto: CreateBillSharingDto) {
    console.log('🆕 Creating new bill sharing activity:', createDto);
    try {
      const newActivity = {
        id: `bill_sharing_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        title: createDto.title,
        description: createDto.description,
        bill_type: createDto.billType,
        subsidy_per_bill: createDto.subsidyPerBill,
        max_bills_per_user: createDto.maxBillsPerUser,
        verification_rules: JSON.stringify(createDto.verificationRules),
        sharing_platforms: JSON.stringify(createDto.sharingPlatforms),
        start_date: createDto.startDate,
        end_date: createDto.endDate,
        status: 'active',
        participant_count: 0,
        total_bills_shared: 0,
        total_subsidy_paid: 0,
        created_at: new Date(),
        updated_at: new Date()
      };

      const insertQuery = `
        INSERT INTO bill_sharing_activities (
          id, title, description, bill_type, subsidy_per_bill, max_bills_per_user,
          verification_rules, sharing_platforms, start_date, end_date, status,
          participant_count, total_bills_shared, total_subsidy_paid, created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
        RETURNING *
      `;

      const result = await this.query(insertQuery, [
        newActivity.id,
        newActivity.title,
        newActivity.description,
        newActivity.bill_type,
        newActivity.subsidy_per_bill,
        newActivity.max_bills_per_user,
        newActivity.verification_rules,
        newActivity.sharing_platforms,
        newActivity.start_date,
        newActivity.end_date,
        newActivity.status,
        newActivity.participant_count,
        newActivity.total_bills_shared,
        newActivity.total_subsidy_paid,
        newActivity.created_at,
        newActivity.updated_at
      ]);

      console.log('✅ Bill sharing activity created successfully:', result[0]);

      return {
        status: 'success',
        message: '晒单领积分活动创建成功',
        data: result[0]
      };
    } catch (error: any) {
      console.error('❌ Error creating bill sharing activity:', error);
      return {
        status: 'error',
        message: '晒单领积分活动创建失败：' + error.message
      };
    }
  }

  // 更新晒单领积分活动（扩展积分管理的更新模式）
  @Put(':id')
  async updateBillSharingActivity(@Param('id') id: string, @Body() updateDto: UpdateBillSharingDto) {
    console.log('📝 Updating bill sharing activity:', id, updateDto);
    try {
      const updateData: any = {
        updated_at: new Date()
      };
      
      if (updateDto.title !== undefined) updateData.title = updateDto.title;
      if (updateDto.description !== undefined) updateData.description = updateDto.description;
      if (updateDto.billType !== undefined) updateData.bill_type = updateDto.billType;
      if (updateDto.subsidyPerBill !== undefined) updateData.subsidy_per_bill = updateDto.subsidyPerBill;
      if (updateDto.maxBillsPerUser !== undefined) updateData.max_bills_per_user = updateDto.maxBillsPerUser;
      if (updateDto.verificationRules !== undefined) updateData.verification_rules = JSON.stringify(updateDto.verificationRules);
      if (updateDto.sharingPlatforms !== undefined) updateData.sharing_platforms = JSON.stringify(updateDto.sharingPlatforms);
      if (updateDto.startDate !== undefined) updateData.start_date = updateDto.startDate;
      if (updateDto.endDate !== undefined) updateData.end_date = updateDto.endDate;
      if (updateDto.status !== undefined) updateData.status = updateDto.status;

      const updateQuery = `
        UPDATE bill_sharing_activities 
        SET ${Object.keys(updateData).map((key, index) => `${key} = $${index + 2}`).join(', ')}
        WHERE id = $1
        RETURNING *
      `;

      const result = await this.query(updateQuery, [id, ...Object.values(updateData)]);

      if (result.length === 0) {
        return {
          status: 'error',
          message: '晒单领积分活动不存在'
        };
      }

      console.log('✅ Bill sharing activity updated successfully:', result[0]);
      return {
        status: 'success',
        message: '晒单领积分活动更新成功',
        data: result[0]
      };

    } catch (error: any) {
      console.error('❌ Error updating bill sharing activity:', error);
      return {
        status: 'error',
        message: '晒单领积分活动更新失败：' + error.message
      };
    }
  }

  // 删除晒单领积分活动（完全按照积分管理的经典模式）
  @Delete(':id')
  async deleteBillSharingActivity(@Param('id') id: string) {
    console.log('🗑️ Deleting bill sharing activity:', id);
    try {
      const deleteQuery = `DELETE FROM bill_sharing_activities WHERE id = $1 RETURNING *`;
      const result = await this.query(deleteQuery, [id]);

      if (result.length === 0) {
        return {
          status: 'error',
          message: '晒单领积分活动不存在'
        };
      }

      console.log('✅ Bill sharing activity deleted successfully');
      return {
        status: 'success',
        message: '晒单领积分活动删除成功'
      };

    } catch (error: any) {
      console.error('❌ Error deleting bill sharing activity:', error);
      return {
        status: 'error',
        message: '晒单领积分活动删除失败：' + error.message
      };
    }
  }

  // 激活/停用活动（扩展状态管理）
  @Put(':id/toggle-status')
  async toggleActivityStatus(@Param('id') id: string) {
    console.log('🔄 Toggling bill sharing activity status:', id);
    try {
      // 先获取当前状态
      const currentActivity = await this.query('SELECT status FROM bill_sharing_activities WHERE id = $1', [id]);
      
      if (currentActivity.length === 0) {
        return {
          status: 'error',
          message: '晒单领积分活动不存在'
        };
      }

      const newStatus = currentActivity[0].status === 'active' ? 'inactive' : 'active';
      
      return this.updateBillSharingActivity(id, { status: newStatus });
    } catch (error: any) {
      console.error('❌ Error toggling activity status:', error);
      return {
        status: 'error',
        message: '切换活动状态失败：' + error.message
      };
    }
  }

  // 获取晒单领积分活动统计（扩展功能）
  @Get('stats')
  async getBillSharingStats() {
    console.log('📊 Getting bill sharing statistics');
    try {
      const statsQuery = `
        SELECT 
          status,
          COUNT(*) as count,
          COALESCE(SUM(participant_count), 0) as total_participants,
          COALESCE(SUM(total_bills_shared), 0) as total_bills_shared,
          COALESCE(SUM(total_subsidy_paid), 0) as total_subsidy_paid
        FROM bill_sharing_activities 
        GROUP BY status
      `;

      const result = await this.query(statsQuery);
      
      const stats = {
        total: 0,
        active: 0,
        inactive: 0,
        expired: 0,
        totalParticipants: 0,
        totalBillsShared: 0,
        totalSubsidyPaid: 0
      };

      result.forEach((row: any) => {
        stats.total += parseInt(row.count);
        stats.totalParticipants += parseInt(row.total_participants);
        stats.totalBillsShared += parseInt(row.total_bills_shared);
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

      console.log('✅ Bill sharing stats fetched:', stats);
      return {
        status: 'success',
        data: stats
      };
    } catch (error: any) {
      console.error('❌ Error fetching bill sharing stats:', error);
      return {
        status: 'error',
        message: error.message
      };
    }
  }
}
