import { IsString, IsNotEmpty, MinLength, Matches, IsIn } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({ description: '手机号' })
  @IsString()
  @IsNotEmpty()
  @Matches(/^1[3-9]\d{9}$/, { message: '手机号格式不正确' })
  mobile: string;

  @ApiProperty({ description: '昵称' })
  @IsString()
  @IsNotEmpty()
  @MinLength(2, { message: '昵称至少2个字符' })
  nickname: string;

  @ApiProperty({ description: '密码' })
  @IsString()
  @MinLength(6, { message: '密码至少6位' })
  @Matches(/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*#?&]{6,}$/, {
    message: '密码必须包含字母和数字',
  })
  password: string;

  @ApiProperty({ description: '短信验证码' })
  @IsString()
  @IsNotEmpty()
  @Matches(/^\d{6}$/, { message: '验证码格式不正确' })
  smsCode: string;
}

export class LoginDto {
  @ApiProperty({ description: '手机号' })
  @IsString()
  @IsNotEmpty()
  @Matches(/^1[3-9]\d{9}$/, { message: '手机号格式不正确' })
  mobile: string;

  @ApiProperty({ description: '密码' })
  @IsString()
  @IsNotEmpty()
  password: string;
}

export class SendSmsDto {
  @ApiProperty({ description: '手机号' })
  @IsString()
  @IsNotEmpty()
  @Matches(/^1[3-9]\d{9}$/, { message: '手机号格式不正确' })
  mobile: string;

  @ApiProperty({ description: '短信类型', enum: [1, 2] })
  @IsIn([1, 2], { message: '短信类型无效' })
  type: 1 | 2; // 1: 注册, 2: 登录
}
