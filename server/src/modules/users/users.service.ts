import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { eq, and, sql } from 'drizzle-orm';
import { DATABASE_CONNECTION } from '../../database/database.module';
import { users, type User, type InsertUser } from '../../../../shared/schema';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(
    @Inject(DATABASE_CONNECTION) private db: any,
  ) {}

  async create(userData: InsertUser): Promise<Omit<User, 'password'>> {
    // 加密密码
    const hashedPassword = await bcrypt.hash(userData.password, 10);
    
    const [user] = await this.db
      .insert(users)
      .values({
        ...userData,
        password: hashedPassword,
      })
      .returning();

    // 返回时排除密码
    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  async findByMobile(mobile: string): Promise<User | null> {
    const [user] = await this.db
      .select()
      .from(users)
      .where(eq(users.mobile, mobile))
      .limit(1);

    return user || null;
  }

  async findById(id: string): Promise<Omit<User, 'password'> | null> {
    const [user] = await this.db
      .select({
        id: users.id,
        mobile: users.mobile,
        nickname: users.nickname,
        avatar: users.avatar,
        email: users.email,
        pointBalance: users.pointBalance,
        status: users.status,
        level: users.level,
        createdAt: users.createdAt,
        updatedAt: users.updatedAt,
      })
      .from(users)
      .where(eq(users.id, id))
      .limit(1);

    return user || null;
  }

  async updatePointBalance(userId: string, amount: number): Promise<void> {
    await this.db
      .update(users)
      .set({ 
        pointBalance: amount,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId));
  }

  async updateProfile(
    userId: string, 
    updateData: Partial<Pick<User, 'nickname' | 'avatar' | 'email'>>
  ): Promise<Omit<User, 'password'>> {
    const [updatedUser] = await this.db
      .update(users)
      .set({
        ...updateData,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
      .returning({
        id: users.id,
        mobile: users.mobile,
        nickname: users.nickname,
        avatar: users.avatar,
        email: users.email,
        pointBalance: users.pointBalance,
        status: users.status,
        level: users.level,
        createdAt: users.createdAt,
        updatedAt: users.updatedAt,
      });

    if (!updatedUser) {
      throw new NotFoundException('用户不存在');
    }

    return updatedUser;
  }

  async validatePassword(user: User, password: string): Promise<boolean> {
    return bcrypt.compare(password, user.password);
  }

  async changePassword(userId: string, newPassword: string): Promise<void> {
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    
    await this.db
      .update(users)
      .set({ 
        password: hashedPassword,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId));
  }

  // 管理员功能：获取用户列表
  async findMany(page = 1, limit = 20): Promise<{
    users: Omit<User, 'password'>[];
    total: number;
  }> {
    const offset = (page - 1) * limit;

    const userList = await this.db
      .select({
        id: users.id,
        mobile: users.mobile,
        nickname: users.nickname,
        avatar: users.avatar,
        email: users.email,
        pointBalance: users.pointBalance,
        status: users.status,
        level: users.level,
        createdAt: users.createdAt,
        updatedAt: users.updatedAt,
      })
      .from(users)
      .limit(limit)
      .offset(offset)
      .orderBy(users.createdAt);

    const [{ count }] = await this.db
      .select({ count: sql`count(*)` })
      .from(users);

    return {
      users: userList,
      total: parseInt(count),
    };
  }

  // 管理员功能：更新用户状态
  async updateStatus(userId: string, status: 'active' | 'disabled'): Promise<void> {
    await this.db
      .update(users)
      .set({ 
        status,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId));
  }
}
