import { IsNumber, IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class SystemAdjustPointsDto {
  @ApiProperty({ description: '调整数量（正数为增加，负数为扣减）' })
  @IsNumber({}, { message: '数量必须是数字' })
  amount: number;

  @ApiProperty({ description: '调整原因' })
  @IsString()
  @IsNotEmpty({ message: '调整原因不能为空' })
  remark: string;
}
