import { Injectable, UnauthorizedException, BadRequestException, Inject } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { DATABASE_CONNECTION } from '../../database/database.module';
import { smsLogs } from '../../../../shared/schema';
import { eq, and, gt } from 'drizzle-orm';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    @Inject(DATABASE_CONNECTION) private db: any,
  ) {}

  async register(mobile: string, nickname: string, password: string, smsCode: string) {
    // 验证短信验证码
    await this.verifySmsCode(mobile, smsCode, 1); // 1 = 注册

    // 检查用户是否已存在
    const existingUser = await this.usersService.findByMobile(mobile);
    if (existingUser) {
      throw new BadRequestException('手机号已注册');
    }

    // 创建用户
    const user = await this.usersService.create({
      mobile,
      nickname,
      password,
    });

    // 生成JWT token
    const payload = { mobile: user.mobile, sub: user.id };
    const token = this.jwtService.sign(payload);

    return {
      user,
      token,
    };
  }

  async login(mobile: string, password: string) {
    // 查找用户
    const user = await this.usersService.findByMobile(mobile);
    if (!user) {
      throw new UnauthorizedException('手机号或密码错误');
    }

    // 验证密码
    const isValidPassword = await this.usersService.validatePassword(user, password);
    if (!isValidPassword) {
      throw new UnauthorizedException('手机号或密码错误');
    }

    // 检查用户状态
    if (user.status === 'disabled') {
      throw new UnauthorizedException('账户已被禁用');
    }

    // 生成JWT token
    const payload = { mobile: user.mobile, sub: user.id };
    const token = this.jwtService.sign(payload);

    // 返回用户信息（不包含密码）
    const { password: _, ...userWithoutPassword } = user;

    return {
      user: userWithoutPassword,
      token,
    };
  }

  async sendSmsCode(mobile: string, type: 1 | 2) {
    // 生成6位验证码
    const code = Math.random().toString().slice(2, 8);
    
    // 设置过期时间（5分钟）
    const expireAt = new Date(Date.now() + 5 * 60 * 1000);

    // 保存验证码到数据库
    await this.db.insert(smsLogs).values({
      mobile,
      code,
      type,
      expireAt,
    });

    // TODO: 这里应该调用真实的短信服务
    console.log(`发送短信验证码到 ${mobile}: ${code}`);

    return { message: '验证码发送成功' };
  }

  private async verifySmsCode(mobile: string, code: string, type: 1 | 2) {
    const [smsLog] = await this.db
      .select()
      .from(smsLogs)
      .where(
        and(
          eq(smsLogs.mobile, mobile),
          eq(smsLogs.code, code),
          eq(smsLogs.type, type),
          eq(smsLogs.isUsed, false),
          gt(smsLogs.expireAt, new Date())
        )
      )
      .limit(1);

    if (!smsLog) {
      throw new BadRequestException('验证码无效或已过期');
    }

    // 标记验证码为已使用
    await this.db
      .update(smsLogs)
      .set({ isUsed: true })
      .where(eq(smsLogs.id, smsLog.id));

    return true;
  }

  async refreshToken(userId: string) {
    const user = await this.usersService.findById(userId);
    if (!user) {
      throw new UnauthorizedException('用户不存在');
    }

    const payload = { mobile: user.mobile, sub: user.id };
    const token = this.jwtService.sign(payload);

    return { token };
  }
}
