import { Controller, Get, Post, Body, Param, Query, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import * as fs from 'fs';
import * as path from 'path';

// 晒单申请DTO
interface CreateShareOrderDto {
  merchant_name: string;
  user_id?: string; // 可选，如果有用户系统
  user_name?: string; // 用户姓名
  user_phone?: string; // 用户手机号
  amount?: number; // 消费金额
  notes?: string; // 备注
}

interface UpdateShareOrderDto {
  status?: 'pending' | 'approved' | 'rejected';
  admin_notes?: string; // 管理员备注
  points_awarded?: number; // 奖励积分
}

@Controller('share-order')
export class ShareOrderController {
  
  // 数据库查询方法
  private async query(sql: string, params: any[] = []): Promise<any[]> {
    const { Pool } = require('pg');
    const pool = new Pool({
      connectionString: process.env.DATABASE_URL || 'postgresql://postgres:password@localhost:5432/cloudpointsmall'
    });
    
    try {
      const result = await pool.query(sql, params);
      return result.rows;
    } catch (error) {
      console.error('Database query error:', error);
      throw error;
    } finally {
      await pool.end();
    }
  }

  // 获取晒单申请列表（管理后台用）
  @Get('list')
  async getShareOrderApplications(
    @Query('status') status?: string,
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '20'
  ) {
    console.log('📋 Getting share order applications list');
    try {
      let query = `
        SELECT 
          id,
          merchant_name as "merchantName",
          user_id as "userId",
          user_name as "userName", 
          user_phone as "userPhone",
          amount,
          proof_image_url as "proofImageUrl",
          status,
          admin_notes as "adminNotes",
          points_awarded as "pointsAwarded",
          notes,
          created_at as "createdAt",
          updated_at as "updatedAt"
        FROM share_order_applications
      `;

      const params: any[] = [];
      const conditions: string[] = [];

      if (status && status !== 'all') {
        conditions.push(`status = $${params.length + 1}`);
        params.push(status);
      }

      if (conditions.length > 0) {
        query += ` WHERE ${conditions.join(' AND ')}`;
      }

      query += ` ORDER BY created_at DESC`;

      // 添加分页
      const pageNum = parseInt(page);
      const limitNum = parseInt(limit);
      const offset = (pageNum - 1) * limitNum;
      
      query += ` LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
      params.push(limitNum, offset);

      const applications = await this.query(query, params);

      // 获取总数
      let countQuery = `SELECT COUNT(*) as total FROM share_order_applications`;
      const countParams: any[] = [];
      
      if (status && status !== 'all') {
        countQuery += ` WHERE status = $1`;
        countParams.push(status);
      }

      const countResult = await this.query(countQuery, countParams);
      const total = parseInt(countResult[0].total);

      console.log(`✅ Found ${applications.length} share order applications`);
      
      return {
        status: 'success',
        data: applications,
        count: applications.length,
        total,
        page: pageNum,
        totalPages: Math.ceil(total / limitNum)
      };
    } catch (error: any) {
      console.error('❌ Error getting share order applications:', error);
      return {
        status: 'error',
        message: '获取晒单申请失败：' + error.message,
        data: [],
        count: 0
      };
    }
  }

  // 获取用户的晒单申请历史
  @Get('user/:userId')
  async getUserShareOrderApplications(@Param('userId') userId: string) {
    console.log(`👤 Getting share order applications for user: ${userId}`);
    try {
      const query = `
        SELECT 
          id,
          merchant_name as "merchantName",
          amount,
          proof_image_url as "proofImageUrl",
          status,
          admin_notes as "adminNotes",
          points_awarded as "pointsAwarded",
          notes,
          created_at as "createdAt",
          updated_at as "updatedAt"
        FROM share_order_applications
        WHERE user_id = $1
        ORDER BY created_at DESC
      `;

      const applications = await this.query(query, [userId]);
      
      console.log(`✅ Found ${applications.length} applications for user ${userId}`);
      
      return {
        status: 'success',
        data: applications,
        count: applications.length
      };
    } catch (error: any) {
      console.error('❌ Error getting user share order applications:', error);
      return {
        status: 'error',
        message: '获取用户晒单申请失败：' + error.message,
        data: [],
        count: 0
      };
    }
  }

  // 创建晒单申请
  @Post('create')
  @UseInterceptors(FileInterceptor('proof_image', {
    storage: diskStorage({
      destination: './uploads/share-orders',
      filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, `share-order-${uniqueSuffix}${extname(file.originalname)}`);
      },
    }),
    fileFilter: (req, file, cb) => {
      if (file.mimetype.match(/\/(jpg|jpeg|png|pdf)$/)) {
        cb(null, true);
      } else {
        cb(new Error('只支持 JPG, PNG, PDF 格式的文件'), false);
      }
    },
    limits: {
      fileSize: 5 * 1024 * 1024, // 5MB
    },
  }))
  async createShareOrderApplication(
    @Body() createDto: any,
    @UploadedFile() file?: Express.Multer.File
  ) {
    console.log('🆕 Creating new share order application:', createDto);
    console.log('🆕 Request body keys:', Object.keys(createDto));
    console.log('🆕 File info:', file ? file.filename : 'No file');
    
    try {
      // 确保上传目录存在
      const uploadDir = './uploads/share-orders';
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }

      // 处理FormData传递的数据
      const merchantName = createDto.merchant_name || createDto['merchant_name'];
      const userId = createDto.user_id || createDto['user_id'] || 'anonymous';
      const userName = createDto.user_name || createDto['user_name'] || '匿名用户';
      const userPhone = createDto.user_phone || createDto['user_phone'] || '';
      const amount = createDto.amount || createDto['amount'] || 0;
      const notes = createDto.notes || createDto['notes'] || '';

      console.log('🔍 Parsed data:', {
        merchantName,
        userId,
        userName,
        userPhone,
        amount,
        notes
      });

      const newApplication = {
        id: `share_order_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        merchant_name: merchantName,
        user_id: userId,
        user_name: userName,
        user_phone: userPhone,
        amount: parseFloat(amount) || 0,
        proof_image_url: file ? `/uploads/share-orders/${file.filename}` : null,
        status: 'pending',
        admin_notes: null,
        points_awarded: null,
        notes: notes,
        created_at: new Date(),
        updated_at: new Date()
      };

      const insertQuery = `
        INSERT INTO share_order_applications (
          id, merchant_name, user_id, user_name, user_phone, amount,
          proof_image_url, status, admin_notes, points_awarded, notes,
          created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
        RETURNING *
      `;

      const result = await this.query(insertQuery, [
        newApplication.id,
        newApplication.merchant_name,
        newApplication.user_id,
        newApplication.user_name,
        newApplication.user_phone,
        newApplication.amount,
        newApplication.proof_image_url,
        newApplication.status,
        newApplication.admin_notes,
        newApplication.points_awarded,
        newApplication.notes,
        newApplication.created_at,
        newApplication.updated_at
      ]);

      console.log('✅ Share order application created successfully');
      
      return {
        status: 'success',
        message: '晒单申请提交成功',
        data: result[0]
      };
    } catch (error: any) {
      console.error('❌ Error creating share order application:', error);
      
      // 如果文件已上传但数据库插入失败，删除文件
      if (file && fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }
      
      return {
        status: 'error',
        message: '晒单申请提交失败：' + error.message
      };
    }
  }

  // 更新晒单申请状态（管理后台用）
  @Post('update/:id')
  async updateShareOrderApplication(
    @Param('id') id: string,
    @Body() updateDto: UpdateShareOrderDto
  ) {
    console.log(`🔄 Updating share order application ${id}:`, updateDto);
    
    try {
      const updateFields: string[] = [];
      const params: any[] = [];
      let paramIndex = 1;

      if (updateDto.status) {
        updateFields.push(`status = $${paramIndex++}`);
        params.push(updateDto.status);
      }

      if (updateDto.admin_notes !== undefined) {
        updateFields.push(`admin_notes = $${paramIndex++}`);
        params.push(updateDto.admin_notes);
      }

      if (updateDto.points_awarded !== undefined) {
        updateFields.push(`points_awarded = $${paramIndex++}`);
        params.push(updateDto.points_awarded);
      }

      updateFields.push(`updated_at = $${paramIndex++}`);
      params.push(new Date());

      params.push(id); // WHERE 条件的参数

      const updateQuery = `
        UPDATE share_order_applications 
        SET ${updateFields.join(', ')}
        WHERE id = $${paramIndex}
        RETURNING *
      `;

      const result = await this.query(updateQuery, params);

      if (result.length === 0) {
        return {
          status: 'error',
          message: '晒单申请不存在'
        };
      }

      console.log('✅ Share order application updated successfully');
      
      return {
        status: 'success',
        message: '晒单申请更新成功',
        data: result[0]
      };
    } catch (error: any) {
      console.error('❌ Error updating share order application:', error);
      return {
        status: 'error',
        message: '晒单申请更新失败：' + error.message
      };
    }
  }

  // 获取晒单申请统计数据
  @Get('stats')
  async getShareOrderStats() {
    console.log('📊 Getting share order statistics');
    try {
      const statsQuery = `
        SELECT 
          status,
          COUNT(*) as count,
          COALESCE(SUM(points_awarded), 0) as total_points_awarded
        FROM share_order_applications 
        GROUP BY status
      `;

      const stats = await this.query(statsQuery);
      
      // 计算总数和汇总统计
      const summary = {
        total: 0,
        pending: 0,
        approved: 0,
        rejected: 0,
        total_points_awarded: 0
      };

      stats.forEach(stat => {
        const count = parseInt(stat.count);
        const points = parseFloat(stat.total_points_awarded) || 0;
        
        summary.total += count;
        summary.total_points_awarded += points;
        
        if (stat.status === 'pending') summary.pending = count;
        else if (stat.status === 'approved') summary.approved = count;
        else if (stat.status === 'rejected') summary.rejected = count;
      });

      console.log('✅ Share order stats calculated successfully');
      
      return {
        status: 'success',
        data: summary
      };
    } catch (error: any) {
      console.error('❌ Error getting share order stats:', error);
      return {
        status: 'error',
        message: '获取晒单申请统计失败：' + error.message,
        data: {
          total: 0,
          pending: 0,
          approved: 0,
          rejected: 0,
          total_points_awarded: 0
        }
      };
    }
  }

  // 数据库迁移端点 - 创建晒单申请表
  @Post('migrate/create-table')
  async createShareOrderTable() {
    try {
      console.log('🔧 Creating share_order_applications table...');
      
      const createTableQuery = `
        CREATE TABLE IF NOT EXISTS share_order_applications (
          id VARCHAR(255) PRIMARY KEY,
          merchant_name VARCHAR(255) NOT NULL,
          user_id VARCHAR(255),
          user_name VARCHAR(255),
          user_phone VARCHAR(50),
          amount DECIMAL(10,2) DEFAULT 0,
          proof_image_url TEXT,
          status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
          admin_notes TEXT,
          points_awarded INTEGER,
          notes TEXT,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `;
      
      await this.query(createTableQuery);
      
      console.log('✅ Successfully created share_order_applications table');
      
      return {
        status: 'success',
        message: '晒单申请表创建成功'
      };
    } catch (error: any) {
      console.error('❌ Error creating share_order_applications table:', error);
      return {
        status: 'error',
        message: '创建晒单申请表失败：' + error.message
      };
    }
  }
}
