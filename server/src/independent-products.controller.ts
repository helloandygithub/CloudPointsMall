import { Controller, Get, Post, Put, Delete, Param, Query, Body, Inject } from '@nestjs/common';
import { DATABASE_CONNECTION } from './database/database.module';
import { categories, products } from '../../shared/schema';
import { eq } from 'drizzle-orm';

interface CreateProductDto {
  name: string;
  mainImage: string;
  type: 'physical' | 'virtual';
  pricePoints: number;
  stock: number;
  description: string;
  isShelf?: boolean;
  categoryId?: string;
}

interface UpdateProductDto {
  name?: string;
  mainImage?: string;
  type?: 'physical' | 'virtual';
  pricePoints?: number;
  stock?: number;
  description?: string;
  isShelf?: boolean;
  categoryId?: string;
}

interface CreateCategoryDto {
  name: string;
  sort?: number;
}

interface UpdateCategoryDto {
  name?: string;
  sort?: number;
}

@Controller('independent-products')
export class IndependentProductsController {
  constructor(
    @Inject(DATABASE_CONNECTION) private db: any,
  ) {
    console.log('🏗️ IndependentProductsController created, db:', !!this.db);
  }

  @Get('categories')
  async getCategories() {
    console.log('📋 IndependentProductsController.getCategories called');
    try {
      const result = await this.db.select().from(categories);
      console.log('✅ Categories fetched successfully:', result.length);
      return {
        status: 'success',
        data: result,
        count: result.length
      };
    } catch (error: any) {
      console.error('❌ Error fetching categories:', error);
      return {
        status: 'error',
        message: error.message
      };
    }
  }

  @Get('list')
  async getProducts(@Query('categoryId') categoryId?: string) {
    console.log('🛍️ Getting products list, categoryId:', categoryId);
    try {
      let query = this.db.select().from(products);
      
      if (categoryId) {
        query = query.where(eq(products.categoryId, categoryId));
      }
      
      const result = await query;
      console.log('✅ Products fetched successfully:', result.length);
      
      return {
        status: 'success',
        data: result,
        count: result.length
      };
    } catch (error: any) {
      console.error('❌ Error fetching products:', error);
      return {
        status: 'error',
        message: error.message
      };
    }
  }

  @Get('detail/:id')
  async getProductDetail(@Param('id') id: string) {
    console.log('🔍 Getting product detail for id:', id);
    try {
      const [product] = await this.db
        .select()
        .from(products)
        .where(eq(products.id, id))
        .limit(1);

      if (!product) {
        return {
          status: 'error',
          message: '商品不存在'
        };
      }

      // 获取商品分类信息
      const [category] = await this.db
        .select()
        .from(categories)
        .where(eq(categories.id, product.categoryId))
        .limit(1);

      console.log('✅ Product detail fetched successfully:', product.name);
      
      return {
        status: 'success',
        data: {
          ...product,
          category: category || null
        }
      };
    } catch (error: any) {
      console.error('❌ Error fetching product detail:', error);
      return {
        status: 'error',
        message: error.message
      };
    }
  }

  @Get('test')
  async testBasic() {
    return {
      status: 'success',
      message: 'IndependentProductsController is working!',
      timestamp: new Date().toISOString()
    };
  }

  // 创建商品
  @Post('create')
  async createProduct(@Body() createDto: CreateProductDto) {
    console.log('🆕 Creating new product:', createDto);
    try {
      const newProduct = {
        name: createDto.name,
        mainImage: createDto.mainImage,
        type: createDto.type,
        pricePoints: createDto.pricePoints,
        stock: createDto.stock,
        description: createDto.description,
        isShelf: createDto.isShelf ?? true,
        categoryId: createDto.categoryId,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const result = await this.db.insert(products).values(newProduct).returning();
      console.log('✅ Product created successfully:', result[0]);

      return {
        status: 'success',
        message: '商品创建成功',
        data: result[0]
      };
    } catch (error: any) {
      console.error('❌ Error creating product:', error);
      return {
        status: 'error',
        message: '商品创建失败：' + error.message
      };
    }
  }

  // 更新商品
  @Put(':id')
  async updateProduct(@Param('id') id: string, @Body() updateDto: UpdateProductDto) {
    console.log('📝 Updating product:', id, updateDto);
    try {
      // 检查商品是否存在
      const existing = await this.db
        .select()
        .from(products)
        .where(eq(products.id, id))
        .limit(1);

      if (existing.length === 0) {
        return {
          status: 'error',
          message: '商品不存在'
        };
      }

      // 更新商品
      const result = await this.db
        .update(products)
        .set({
          ...updateDto,
          updatedAt: new Date()
        })
        .where(eq(products.id, id))
        .returning();

      console.log('✅ Product updated successfully:', result[0]);

      return {
        status: 'success',
        message: '商品更新成功',
        data: result[0]
      };
    } catch (error: any) {
      console.error('❌ Error updating product:', error);
      return {
        status: 'error',
        message: '商品更新失败：' + error.message
      };
    }
  }

  // 删除商品
  @Delete(':id')
  async deleteProduct(@Param('id') id: string) {
    console.log('🗑️ Deleting product:', id);
    try {
      // 检查商品是否存在
      const existing = await this.db
        .select()
        .from(products)
        .where(eq(products.id, id))
        .limit(1);

      if (existing.length === 0) {
        return {
          status: 'error',
          message: '商品不存在'
        };
      }

      // 删除商品
      await this.db
        .delete(products)
        .where(eq(products.id, id));

      console.log('✅ Product deleted successfully');

      return {
        status: 'success',
        message: '商品删除成功'
      };
    } catch (error: any) {
      console.error('❌ Error deleting product:', error);
      return {
        status: 'error',
        message: '商品删除失败：' + error.message
      };
    }
  }

  // 创建分类
  @Post('categories/create')
  async createCategory(@Body() createDto: CreateCategoryDto) {
    console.log('🆕 Creating new category:', createDto);
    try {
      const newCategory = {
        name: createDto.name,
        sort: createDto.sort || 999,
        createdAt: new Date()
      };

      const result = await this.db.insert(categories).values(newCategory).returning();
      console.log('✅ Category created successfully:', result[0]);

      return {
        status: 'success',
        message: '分类创建成功',
        data: result[0]
      };
    } catch (error: any) {
      console.error('❌ Error creating category:', error);
      return {
        status: 'error',
        message: '分类创建失败：' + error.message
      };
    }
  }

  // 更新分类
  @Put('categories/:id')
  async updateCategory(@Param('id') id: string, @Body() updateDto: UpdateCategoryDto) {
    console.log('📝 Updating category:', id, updateDto);
    try {
      // 检查分类是否存在
      const existing = await this.db
        .select()
        .from(categories)
        .where(eq(categories.id, id))
        .limit(1);

      if (existing.length === 0) {
        return {
          status: 'error',
          message: '分类不存在'
        };
      }

      // 更新分类
      const result = await this.db
        .update(categories)
        .set(updateDto)
        .where(eq(categories.id, id))
        .returning();

      console.log('✅ Category updated successfully:', result[0]);

      return {
        status: 'success',
        message: '分类更新成功',
        data: result[0]
      };
    } catch (error: any) {
      console.error('❌ Error updating category:', error);
      return {
        status: 'error',
        message: '分类更新失败：' + error.message
      };
    }
  }

  // 删除分类
  @Delete('categories/:id')
  async deleteCategory(@Param('id') id: string) {
    console.log('🗑️ Deleting category:', id);
    try {
      // 检查分类是否存在
      const existing = await this.db
        .select()
        .from(categories)
        .where(eq(categories.id, id))
        .limit(1);

      if (existing.length === 0) {
        return {
          status: 'error',
          message: '分类不存在'
        };
      }

      // 删除分类
      await this.db
        .delete(categories)
        .where(eq(categories.id, id));

      console.log('✅ Category deleted successfully');

      return {
        status: 'success',
        message: '分类删除成功'
      };
    } catch (error: any) {
      console.error('❌ Error deleting category:', error);
      return {
        status: 'error',
        message: '分类删除失败：' + error.message
      };
    }
  }
}
