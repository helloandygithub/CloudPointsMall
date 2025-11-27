import { Injectable, Inject } from '@nestjs/common';
import { DATABASE_CONNECTION } from '../../database/database.module';
import { categories, products, users } from '../../../../shared/schema';

@Injectable()
export class TestService {
  constructor(
    @Inject(DATABASE_CONNECTION) private db: any,
  ) {}

  async testDatabaseConnection() {
    try {
      // 测试表查询
      const categoriesCount = await this.db.select().from(categories);
      const productsCount = await this.db.select().from(products);
      const usersCount = await this.db.select().from(users);

      return {
        status: 'success',
        tables: {
          categories: categoriesCount.length,
          products: productsCount.length,
          users: usersCount.length,
        },
        message: 'Database connection successful!'
      };
    } catch (error: any) {
      return {
        status: 'error',
        message: error.message || 'Unknown error',
        error: error.toString()
      };
    }
  }

  async createInitialData() {
    try {
      // 创建默认分类
      const [category1] = await this.db.insert(categories).values({
        name: '虚拟商品',
        sort: 1
      }).returning();

      const [category2] = await this.db.insert(categories).values({
        name: '实物商品',
        sort: 2
      }).returning();

      // 创建示例商品
      const [product1] = await this.db.insert(products).values({
        name: '话费充值卡50元',
        mainImage: '/uploads/products/phone-card.jpg',
        type: 'virtual',
        pricePoints: 500,
        stock: 100,
        description: '50元话费充值卡，支持移动、联通、电信',
        categoryId: category1.id,
      }).returning();

      const [product2] = await this.db.insert(products).values({
        name: '小米蓝牙耳机',
        mainImage: '/uploads/products/xiaomi-earphone.jpg',
        type: 'physical',
        pricePoints: 1500,
        stock: 20,
        description: '小米蓝牙耳机，高品质音效，长续航',
        categoryId: category2.id,
      }).returning();

      return {
        status: 'success',
        message: '初始数据创建成功',
        data: {
          categories: [category1, category2],
          products: [product1, product2]
        }
      };
    } catch (error: any) {
      return {
        status: 'error',
        message: error.message || 'Unknown error',
        error: error.toString()
      };
    }
  }
}
