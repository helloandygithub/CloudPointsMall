import { 
  Controller, 
  Get, 
  Put, 
  Body, 
  UseGuards, 
  Request,
  Query,
  Param,
  ParseIntPipe,
  DefaultValuePipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AdminGuard } from '../auth/admin.guard';
import { UpdateProfileDto, ChangePasswordDto } from './dto/users.dto';

@ApiTags('用户管理')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('profile')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '获取当前用户信息' })
  async getProfile(@Request() req) {
    return this.usersService.findById(req.user.id);
  }

  @Put('profile')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '更新用户资料' })
  async updateProfile(
    @Request() req,
    @Body() updateProfileDto: UpdateProfileDto,
  ) {
    return this.usersService.updateProfile(req.user.id, updateProfileDto);
  }

  @Put('password')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '修改密码' })
  async changePassword(
    @Request() req,
    @Body() changePasswordDto: ChangePasswordDto,
  ) {
    // 验证旧密码
    const user = await this.usersService.findByMobile(req.user.mobile);
    if (!user) {
      throw new Error('用户不存在');
    }

    const isValidPassword = await this.usersService.validatePassword(
      user,
      changePasswordDto.oldPassword,
    );

    if (!isValidPassword) {
      throw new Error('旧密码错误');
    }

    await this.usersService.changePassword(req.user.id, changePasswordDto.newPassword);

    return { message: '密码修改成功' };
  }

  // 管理员接口
  @Get()
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '获取用户列表（管理员）' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async getUsers(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
  ) {
    return this.usersService.findMany(page, limit);
  }

  @Put(':id/status')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '更新用户状态（管理员）' })
  async updateUserStatus(
    @Param('id') userId: string,
    @Body() body: { status: 'active' | 'disabled' },
  ) {
    await this.usersService.updateStatus(userId, body.status);
    return { message: '用户状态更新成功' };
  }
}
