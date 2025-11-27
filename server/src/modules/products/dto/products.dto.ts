import { IsString, IsNumber, IsBoolean, IsOptional, IsEnum, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateProductDto {
  @ApiProperty({ description: '商品名称' })
  @IsString()
  name: string;

  @ApiProperty({ description: '商品主图' })
  @IsString()
  mainImage: string;

  @ApiProperty({ description: '商品类型', enum: ['physical', 'virtual'] })
  @IsEnum(['physical', 'virtual'])
  type: 'physical' | 'virtual';

  @ApiProperty({ description: '积分价格' })
  @IsNumber()
  @Min(1, { message: '积分价格必须大于0' })
  pricePoints: number;

  @ApiProperty({ description: '库存数量' })
  @IsNumber()
  @Min(0, { message: '库存不能小于0' })
  stock: number;

  @ApiProperty({ description: '商品描述' })
  @IsString()
  description: string;

  @ApiPropertyOptional({ description: '是否上架' })
  @IsOptional()
  @IsBoolean()
  isShelf?: boolean;

  @ApiPropertyOptional({ description: '分类ID' })
  @IsOptional()
  @IsString()
  categoryId?: string;
}

export class UpdateProductDto {
  @ApiPropertyOptional({ description: '商品名称' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ description: '商品主图' })
  @IsOptional()
  @IsString()
  mainImage?: string;

  @ApiPropertyOptional({ description: '商品类型', enum: ['physical', 'virtual'] })
  @IsOptional()
  @IsEnum(['physical', 'virtual'])
  type?: 'physical' | 'virtual';

  @ApiPropertyOptional({ description: '积分价格' })
  @IsOptional()
  @IsNumber()
  @Min(1, { message: '积分价格必须大于0' })
  pricePoints?: number;

  @ApiPropertyOptional({ description: '库存数量' })
  @IsOptional()
  @IsNumber()
  @Min(0, { message: '库存不能小于0' })
  stock?: number;

  @ApiPropertyOptional({ description: '商品描述' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ description: '是否上架' })
  @IsOptional()
  @IsBoolean()
  isShelf?: boolean;

  @ApiPropertyOptional({ description: '分类ID' })
  @IsOptional()
  @IsString()
  categoryId?: string;
}

export class CreateCategoryDto {
  @ApiProperty({ description: '分类名称' })
  @IsString()
  name: string;

  @ApiPropertyOptional({ description: '排序' })
  @IsOptional()
  @IsNumber()
  sort?: number;
}

export class UpdateCategoryDto {
  @ApiProperty({ description: '分类名称' })
  @IsString()
  name: string;

  @ApiPropertyOptional({ description: '排序' })
  @IsOptional()
  @IsNumber()
  sort?: number;
}
