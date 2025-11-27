import { Injectable } from '@nestjs/common';

@Injectable()
export class SimpleProductsService {
  constructor() {
    console.log('🏗️ SimpleProductsService created successfully!');
  }

  async getCategories() {
    console.log('📋 SimpleProductsService.getCategories called');
    return [
      { id: '1', name: '测试分类1', sort: 1 },
      { id: '2', name: '测试分类2', sort: 2 }
    ];
  }
}
