import { Injectable, Inject } from '@nestjs/common';
import { DATABASE_CONNECTION } from '../../database/database.module';
import { categories } from '../../../../shared/schema';

@Injectable()
export class ProductsService {
  constructor(
    @Inject(DATABASE_CONNECTION) private db: any,
  ) {
    console.log('🏗️ ProductsService created successfully, db connection:', !!this.db);
    if (!this.db) {
      console.error('❌ DATABASE_CONNECTION not available in ProductsService');
      throw new Error('DATABASE_CONNECTION not injected into ProductsService');
    }
    console.log('✅ ProductsService initialized with database connection');
  }

  async getCategories() {
    console.log('📋 ProductsService.getCategories called');
    try {
      const result = await this.db.select().from(categories);
      console.log('✅ Categories fetched successfully:', result.length);
      return result;
    } catch (error: any) {
      console.error('❌ Error fetching categories:', error);
      throw error;
    }
  }
}
