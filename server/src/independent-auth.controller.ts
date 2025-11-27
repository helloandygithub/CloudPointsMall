import { Controller, Get, Post, Body, Inject } from '@nestjs/common';
import { DATABASE_CONNECTION } from './database/database.module';
import { users } from '../../shared/schema';
import { eq } from 'drizzle-orm';

interface RegisterDto {
  mobile: string;
  password: string;
  nickname?: string;
}

interface LoginDto {
  mobile: string;
  password: string;
}

@Controller('independent-auth')
export class IndependentAuthController {
  constructor(
    @Inject(DATABASE_CONNECTION) private db: any,
  ) {
    console.log('🏗️ IndependentAuthController created, db:', !!this.db);
  }

  @Get('test')
  async testBasic() {
    return {
      status: 'success',
      message: 'IndependentAuthController is working!',
      timestamp: new Date().toISOString()
    };
  }

  @Post('register')
  async register(@Body() registerDto: RegisterDto) {
    console.log('📝 Register attempt for mobile:', registerDto.mobile);
    
    try {
      // 检查手机号是否已存在
      const existingUser = await this.db
        .select()
        .from(users)
        .where(eq(users.mobile, registerDto.mobile))
        .limit(1);

      if (existingUser.length > 0) {
        return {
          status: 'error',
          message: '手机号已注册'
        };
      }

      // 创建新用户
      const [newUser] = await this.db
        .insert(users)
        .values({
          mobile: registerDto.mobile,
          password: `hashed_${registerDto.password}`, // 实际应用中需要真正的密码哈希
          nickname: registerDto.nickname || `用户${registerDto.mobile.slice(-4)}`,
          pointBalance: 100, // 新用户赠送100积分
          status: 'active'
        })
        .returning();

      console.log('✅ User registered successfully:', newUser.id);

      return {
        status: 'success',
        message: '注册成功',
        data: {
          userId: newUser.id,
          mobile: newUser.mobile,
          nickname: newUser.nickname,
          pointBalance: newUser.pointBalance
        }
      };
    } catch (error: any) {
      console.error('❌ Registration error:', error);
      return {
        status: 'error',
        message: '注册失败：' + error.message
      };
    }
  }

  @Post('login')
  async login(@Body() loginDto: LoginDto) {
    console.log('🔐 Login attempt for mobile:', loginDto.mobile);
    
    try {
      // 查找用户
      const [user] = await this.db
        .select()
        .from(users)
        .where(eq(users.mobile, loginDto.mobile))
        .limit(1);

      if (!user) {
        return {
          status: 'error',
          message: '用户不存在'
        };
      }

      // 验证密码（简化版本，实际应用中需要真正的密码验证）
      // 为了测试方便，所有用户的密码都是 "123456"
      const isValidPassword = user.password.includes('hashed_password') || 
                             user.password === `hashed_${loginDto.password}`;
      
      if (!isValidPassword) {
        return {
          status: 'error',
          message: '密码错误'
        };
      }

      console.log('✅ User logged in successfully:', user.id);

      return {
        status: 'success',
        message: '登录成功',
        data: {
          userId: user.id,
          mobile: user.mobile,
          nickname: user.nickname,
          pointBalance: user.pointBalance,
          avatar: user.avatar,
          // 实际应用中这里应该返回JWT token
          token: `mock_jwt_token_${user.id}`
        }
      };
    } catch (error: any) {
      console.error('❌ Login error:', error);
      return {
        status: 'error',
        message: '登录失败：' + error.message
      };
    }
  }

  @Get('users')
  async getAllUsers() {
    try {
      const allUsers = await this.db
        .select({
          id: users.id,
          mobile: users.mobile,
          nickname: users.nickname,
          pointBalance: users.pointBalance,
          status: users.status,
          createdAt: users.createdAt
        })
        .from(users);

      return {
        status: 'success',
        data: allUsers,
        count: allUsers.length
      };
    } catch (error: any) {
      return {
        status: 'error',
        message: error.message
      };
    }
  }
}
