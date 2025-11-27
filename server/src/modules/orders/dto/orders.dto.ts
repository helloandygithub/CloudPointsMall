import { IsString, IsNotEmpty, IsObject, IsEnum, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateExchangeOrderDto {
  @ApiProperty({ description: '商品ID' })
  @IsString()
  @IsNotEmpty()
  productId: string;

  @ApiProperty({ 
    description: '收货信息',
    example: {
      receiverName: '张三',
      receiverPhone: '13800138000',
      address: '北京市朝阳区xxx街道xxx号',
      email: 'user@example.com'
    }
  })
  @IsObject()
  deliveryInfo: {
    receiverName?: string;
    receiverPhone?: string;
    address?: string;
    email?: string;
    mobile?: string;
  };
}

export class AuditOrderDto {
  @ApiProperty({ description: '审核状态', enum: ['pending_ship', 'rejected'] })
  @IsEnum(['pending_ship', 'rejected'])
  status: 'pending_ship' | 'rejected';

  @ApiPropertyOptional({ description: '管理员备注' })
  @IsOptional()
  @IsString()
  adminRemark?: string;
}

export class ShipOrderDto {
  @ApiProperty({ 
    description: '物流信息',
    example: {
      company: '顺丰快递',
      trackingNo: 'SF1234567890',
      cardInfo: '充值卡号：1234567890',
      statusMsg: '已发货'
    }
  })
  @IsObject()
  logisticsInfo: {
    company?: string;
    trackingNo?: string;
    cardInfo?: string;
    statusMsg?: string;
  };

  @ApiPropertyOptional({ description: '发货凭证' })
  @IsOptional()
  @IsString()
  deliveryProof?: string;
}
