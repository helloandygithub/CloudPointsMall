import { Controller, Get, Post, Body, Inject } from '@nestjs/common';
import { DATABASE_CONNECTION } from './database/database.module';
import { users } from '../../shared/schema';

@Controller('independent-users')
export class IndependentUsersController {
  constructor(
    @Inject(DATABASE_CONNECTION) private db: any,
  ) {
    console.log('🏗️ IndependentUsersController created, db:', !!this.db);
  }

  @Get('test')
  async testBasic() {
    return {
      status: 'success',
      message: 'IndependentUsersController is working!',
      timestamp: new Date().toISOString()
    };
  }

  @Get('list')
  async getUsersList() {
    console.log('👥 IndependentUsersController.getUsersList called');
    try {
      const result = await this.db.select().from(users).limit(10);
      console.log('✅ Users fetched successfully:', result.length);
      return {
        status: 'success',
        data: result,
        count: result.length
      };
    } catch (error: any) {
      console.error('❌ Error fetching users:', error);
      return {
        status: 'error',
        message: error.message
      };
    }
  }

  @Get('count')
  async getUsersCount() {
    try {
      const result = await this.db.select().from(users);
      return {
        status: 'success',
        count: result.length,
        message: `Total users: ${result.length}`
      };
    } catch (error: any) {
      return {
        status: 'error',
        message: error.message
      };
    }
  }
}
