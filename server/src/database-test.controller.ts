import { Controller, Get, Inject } from '@nestjs/common';
import { DATABASE_CONNECTION } from './database/database.module';
import { categories, products, users } from '../../shared/schema';

@Controller('db-test')
export class DatabaseTestController {
  constructor(
    @Inject(DATABASE_CONNECTION) private db: any,
  ) {}

  @Get('connection')
  async testConnection() {
    try {
      console.log('🧪 Testing database connection...');
      
      // 简单查询测试
      const categoriesResult = await this.db.select().from(categories);
      const productsResult = await this.db.select().from(products);
      const usersResult = await this.db.select().from(users);

      console.log('✅ Database query successful');
      
      return {
        status: 'success',
        message: 'Database connection working!',
        data: {
          categories: categoriesResult.length,
          products: productsResult.length,
          users: usersResult.length,
        },
        timestamp: new Date().toISOString()
      };
    } catch (error: any) {
      console.error('❌ Database test failed:', error);
      return {
        status: 'error',
        message: error.message,
        timestamp: new Date().toISOString()
      };
    }
  }

  @Get('categories')
  async getCategories() {
    try {
      const result = await this.db.select().from(categories);
      return {
        status: 'success',
        data: result,
        count: result.length
      };
    } catch (error: any) {
      return {
        status: 'error',
        message: error.message
      };
    }
  }
}
