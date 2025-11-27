import { Controller, Get, Post, Body, Inject } from '@nestjs/common';
import { DATABASE_CONNECTION } from './database/database.module';
import { pointLogs } from '../../shared/schema';

@Controller('independent-points')
export class IndependentPointsController {
  constructor(
    @Inject(DATABASE_CONNECTION) private db: any,
  ) {
    console.log('🏗️ IndependentPointsController created, db:', !!this.db);
  }

  @Get('test')
  async testBasic() {
    return {
      status: 'success',
      message: 'IndependentPointsController is working!',
      timestamp: new Date().toISOString()
    };
  }

  @Get('logs')
  async getPointsLogs() {
    console.log('💰 IndependentPointsController.getPointsLogs called');
    try {
      const result = await this.db.select().from(pointLogs).limit(20);
      console.log('✅ Points logs fetched successfully:', result.length);
      return {
        status: 'success',
        data: result,
        count: result.length
      };
    } catch (error: any) {
      console.error('❌ Error fetching points logs:', error);
      return {
        status: 'error',
        message: error.message
      };
    }
  }

  @Get('stats')
  async getPointsStats() {
    try {
      const logs = await this.db.select().from(pointLogs);
      const totalLogs = logs.length;
      
      // 模拟统计数据
      return {
        status: 'success',
        data: {
          totalTransactions: totalLogs,
          totalPointsEarned: totalLogs * 100, // 模拟数据
          totalPointsSpent: totalLogs * 50,   // 模拟数据
          activeUsers: Math.floor(totalLogs / 2)
        }
      };
    } catch (error: any) {
      return {
        status: 'error',
        message: error.message
      };
    }
  }
}
