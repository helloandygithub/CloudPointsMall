import { Controller, Get, Post, Put, Delete, Body, Param, Query } from '@nestjs/common';

// 简化数据库连接（使用原生方式，与其他控制器保持一致）
const { Pool } = require('pg');
const pool = new Pool({
  user: 'kongkevin',
  host: 'localhost',
  database: 'cloudpointsmall',
  password: '',
  port: 5432,
});

// 补贴申请订单表结构（基于积分管理的简洁设计）
const subsidyOrders = {
  id: 'id',
  userId: 'user_id',
  userName: 'user_name',
  subsidyActivityId: 'subsidy_activity_id',
  subsidyActivityTitle: 'subsidy_activity_title',
  requestedAmount: 'requested_amount',
  applicationReason: 'application_reason',
  supportingDocuments: 'supporting_documents',
  status: 'status',
  reviewerComment: 'reviewer_comment',
  reviewedAt: 'reviewed_at',
  reviewedBy: 'reviewed_by',
  createdAt: 'created_at',
  updatedAt: 'updated_at'
};

// DTO定义（保持积分管理的简洁性）
interface CreateSubsidyOrderDto {
  userId: string;
  userName: string;
  subsidyActivityId: string;
  subsidyActivityTitle: string;
  requestedAmount: number;
  applicationReason: string;
  supportingDocuments?: string[];
}

interface UpdateSubsidyOrderDto {
  status?: 'pending' | 'approved' | 'rejected' | 'paid';
  reviewerComment?: string;
  reviewedBy?: string;
}

@Controller('subsidy-orders')
export class SubsidyOrdersController {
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

  // 获取补贴申请订单列表（完全按照积分管理的经典模式）
  @Get('list')
  async getSubsidyOrders(
    @Query('status') status?: string,
    @Query('userId') userId?: string,
    @Query('search') search?: string
  ) {
    console.log('🎯 Getting subsidy application orders list');
    try {
      // 使用原生SQL查询（与积分管理保持一致）
      let query = `
        SELECT 
          id,
          user_id as "userId",
          user_name as "userName", 
          subsidy_activity_id as "subsidyActivityId",
          subsidy_activity_title as "subsidyActivityTitle",
          requested_amount as "requestedAmount",
          application_reason as "applicationReason",
          supporting_documents as "supportingDocuments",
          status,
          reviewer_comment as "reviewerComment",
          reviewed_at as "reviewedAt",
          reviewed_by as "reviewedBy",
          created_at as "createdAt",
          updated_at as "updatedAt"
        FROM subsidy_application_orders
        WHERE 1=1
      `;
      
      const params: any[] = [];
      let paramIndex = 1;

      if (status) {
        query += ` AND status = $${paramIndex}`;
        params.push(status);
        paramIndex++;
      }

      if (userId) {
        query += ` AND user_id = $${paramIndex}`;
        params.push(userId);
        paramIndex++;
      }

      if (search) {
        query += ` AND (user_name ILIKE $${paramIndex} OR subsidy_activity_title ILIKE $${paramIndex} OR application_reason ILIKE $${paramIndex})`;
        params.push(`%${search}%`);
        paramIndex++;
      }

      query += ' ORDER BY created_at DESC';

      const result = await this.query(query, params);
      console.log('✅ Subsidy orders fetched successfully:', result.length);
      
      return {
        status: 'success',
        data: result,
        count: result.length
      };
    } catch (error: any) {
      console.error('❌ Error fetching subsidy orders:', error);
      return {
        status: 'error',
        message: error.message
      };
    }
  }

  // 创建补贴申请订单（完全按照积分管理的经典模式）
  @Post('create')
  async createSubsidyOrder(@Body() createDto: CreateSubsidyOrderDto) {
    console.log('🆕 Creating new subsidy application order:', createDto);
    try {
      const newOrder = {
        id: `subsidy_order_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        user_id: createDto.userId,
        user_name: createDto.userName,
        subsidy_activity_id: createDto.subsidyActivityId,
        subsidy_activity_title: createDto.subsidyActivityTitle,
        requested_amount: createDto.requestedAmount,
        application_reason: createDto.applicationReason,
        supporting_documents: JSON.stringify(createDto.supportingDocuments || []),
        status: 'pending',
        created_at: new Date(),
        updated_at: new Date()
      };

      const insertQuery = `
        INSERT INTO subsidy_application_orders (
          id, user_id, user_name, subsidy_activity_id, subsidy_activity_title,
          requested_amount, application_reason, supporting_documents, status,
          created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
        RETURNING *
      `;

      const result = await this.query(insertQuery, [
        newOrder.id,
        newOrder.user_id,
        newOrder.user_name,
        newOrder.subsidy_activity_id,
        newOrder.subsidy_activity_title,
        newOrder.requested_amount,
        newOrder.application_reason,
        newOrder.supporting_documents,
        newOrder.status,
        newOrder.created_at,
        newOrder.updated_at
      ]);

      console.log('✅ Subsidy order created successfully:', result[0]);

      return {
        status: 'success',
        message: '补贴申请订单创建成功',
        data: result[0]
      };
    } catch (error: any) {
      console.error('❌ Error creating subsidy order:', error);
      return {
        status: 'error',
        message: '补贴申请订单创建失败：' + error.message
      };
    }
  }

  // 更新补贴申请订单状态（扩展积分管理的更新模式）
  @Put(':id')
  async updateSubsidyOrder(@Param('id') id: string, @Body() updateDto: UpdateSubsidyOrderDto) {
    console.log('📝 Updating subsidy application order:', id, updateDto);
    try {
      const updateData: any = {
        updated_at: new Date()
      };
      
      if (updateDto.status !== undefined) {
        updateData.status = updateDto.status;
        if (updateDto.status === 'approved' || updateDto.status === 'rejected') {
          updateData.reviewed_at = new Date();
          updateData.reviewed_by = updateDto.reviewedBy || 'admin';
        }
      }
      
      if (updateDto.reviewerComment !== undefined) {
        updateData.reviewer_comment = updateDto.reviewerComment;
      }

      const updateQuery = `
        UPDATE subsidy_application_orders 
        SET ${Object.keys(updateData).map((key, index) => `${key} = $${index + 2}`).join(', ')}
        WHERE id = $1
        RETURNING *
      `;

      const result = await this.query(updateQuery, [id, ...Object.values(updateData)]);

      if (result.length === 0) {
        return {
          status: 'error',
          message: '补贴申请订单不存在'
        };
      }

      console.log('✅ Subsidy order updated successfully:', result[0]);
      return {
        status: 'success',
        message: '补贴申请订单更新成功',
        data: result[0]
      };

    } catch (error: any) {
      console.error('❌ Error updating subsidy order:', error);
      return {
        status: 'error',
        message: '补贴申请订单更新失败：' + error.message
      };
    }
  }

  // 删除补贴申请订单（完全按照积分管理的经典模式）
  @Delete(':id')
  async deleteSubsidyOrder(@Param('id') id: string) {
    console.log('🗑️ Deleting subsidy application order:', id);
    try {
      const deleteQuery = `DELETE FROM subsidy_application_orders WHERE id = $1 RETURNING *`;
      const result = await this.query(deleteQuery, [id]);

      if (result.length === 0) {
        return {
          status: 'error',
          message: '补贴申请订单不存在'
        };
      }

      console.log('✅ Subsidy order deleted successfully');
      return {
        status: 'success',
        message: '补贴申请订单删除成功'
      };

    } catch (error: any) {
      console.error('❌ Error deleting subsidy order:', error);
      return {
        status: 'error',
        message: '补贴申请订单删除失败：' + error.message
      };
    }
  }

  // 批准补贴申请（扩展状态管理）
  @Put(':id/approve')
  async approveSubsidyOrder(@Param('id') id: string, @Body() body: { reviewerComment?: string; reviewedBy?: string }) {
    console.log('✅ Approving subsidy application order:', id);
    return this.updateSubsidyOrder(id, {
      status: 'approved',
      reviewerComment: body.reviewerComment,
      reviewedBy: body.reviewedBy
    });
  }

  // 拒绝补贴申请（扩展状态管理）
  @Put(':id/reject')
  async rejectSubsidyOrder(@Param('id') id: string, @Body() body: { reviewerComment?: string; reviewedBy?: string }) {
    console.log('❌ Rejecting subsidy application order:', id);
    return this.updateSubsidyOrder(id, {
      status: 'rejected',
      reviewerComment: body.reviewerComment,
      reviewedBy: body.reviewedBy
    });
  }

  // 标记为已支付（扩展状态管理）
  @Put(':id/pay')
  async markAsPaid(@Param('id') id: string, @Body() body: { reviewedBy?: string }) {
    console.log('💰 Marking subsidy order as paid:', id);
    return this.updateSubsidyOrder(id, {
      status: 'paid',
      reviewedBy: body.reviewedBy
    });
  }

  // 获取补贴申请统计（扩展功能）
  @Get('stats')
  async getSubsidyOrderStats() {
    console.log('📊 Getting subsidy order statistics');
    try {
      const statsQuery = `
        SELECT 
          status,
          COUNT(*) as count,
          COALESCE(SUM(requested_amount), 0) as total_amount
        FROM subsidy_application_orders 
        GROUP BY status
      `;

      const result = await this.query(statsQuery);
      
      const stats = {
        total: 0,
        pending: 0,
        approved: 0,
        rejected: 0,
        paid: 0,
        totalAmount: 0,
        pendingAmount: 0,
        approvedAmount: 0,
        paidAmount: 0
      };

      result.forEach((row: any) => {
        stats.total += parseInt(row.count);
        stats.totalAmount += parseFloat(row.total_amount);
        
        switch (row.status) {
          case 'pending':
            stats.pending = parseInt(row.count);
            stats.pendingAmount = parseFloat(row.total_amount);
            break;
          case 'approved':
            stats.approved = parseInt(row.count);
            stats.approvedAmount = parseFloat(row.total_amount);
            break;
          case 'rejected':
            stats.rejected = parseInt(row.count);
            break;
          case 'paid':
            stats.paid = parseInt(row.count);
            stats.paidAmount = parseFloat(row.total_amount);
            break;
        }
      });

      console.log('✅ Subsidy order stats fetched:', stats);
      return {
        status: 'success',
        data: stats
      };
    } catch (error: any) {
      console.error('❌ Error fetching subsidy order stats:', error);
      return {
        status: 'error',
        message: error.message
      };
    }
  }
}
