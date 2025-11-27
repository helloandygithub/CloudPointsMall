import { Controller, Post, Body, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard';
import { RegisterDto, LoginDto, SendSmsDto } from './dto/auth.dto';

@ApiTags('用户认证')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @ApiOperation({ summary: '用户注册' })
  async register(@Body() registerDto: RegisterDto) {
    return this.authService.register(
      registerDto.mobile,
      registerDto.nickname,
      registerDto.password,
      registerDto.smsCode,
    );
  }

  @Post('login')
  @ApiOperation({ summary: '用户登录' })
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto.mobile, loginDto.password);
  }

  @Post('sms/send')
  @ApiOperation({ summary: '发送短信验证码' })
  async sendSms(@Body() sendSmsDto: SendSmsDto) {
    return this.authService.sendSmsCode(sendSmsDto.mobile, sendSmsDto.type);
  }

  @Post('refresh')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '刷新Token' })
  async refreshToken(@Request() req: any) {
    return this.authService.refreshToken(req.user.id);
  }
}
