import { Controller, Get, Post } from '@nestjs/common';
import { TestService } from './test.service';

@Controller('test')
export class TestController {
  constructor(private readonly testService: TestService) {}
  @Get('mock-data')
  getMockData() {
    return {
      users: [
        {
          id: '1',
          mobile: '13800138000',
          nickname: '测试用户',
          pointBalance: 1000,
          status: 'active'
        }
      ],
      products: [
        {
          id: '1',
          name: '测试商品',
          pricePoints: 500,
          stock: 10,
          type: 'virtual'
        }
      ],
      categories: [
        {
          id: '1',
          name: '虚拟商品',
          sort: 1
        }
      ]
    };
  }

  @Get('api-status')
  getApiStatus() {
    return {
      auth: 'ready',
      users: 'ready', 
      points: 'ready',
      products: 'ready',
      orders: 'ready',
      upload: 'ready',
      database: 'connected'
    };
  }

  @Get('database')
  async testDatabase() {
    return this.testService.testDatabaseConnection();
  }

  @Post('init-data')
  async createInitialData() {
    return this.testService.createInitialData();
  }
}
