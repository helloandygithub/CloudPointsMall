import { 
  Controller, 
  Get, 
  Post,
  Body,
  UseGuards, 
  Request,
  Query,
  Param,
  ParseIntPipe,
  DefaultValuePipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { PointsService } from './points.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AdminGuard } from '../auth/admin.guard';
import { SystemAdjustPointsDto } from './dto/points.dto';

@ApiTags('积分管理')
@Controller('points')
export class PointsController {
  constructor(private readonly pointsService: PointsService) {}

  @Get('balance')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '获取当前用户积分余额' })
  async getBalance(@Request() req: any) {
    const balance = await this.pointsService.getUserPointBalance(req.user.id);
    return { balance };
  }

  @Get('logs')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '获取当前用户积分流水' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async getLogs(
    @Request() req: any,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
  ) {
    return this.pointsService.getUserPointLogs(req.user.id, page, limit);
  }

  @Get('statistics')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '获取当前用户积分统计' })
  async getStatistics(@Request() req: any) {
    return this.pointsService.getPointsStatistics(req.user.id);
  }

  // 管理员接口
  @Get('admin/logs')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '获取所有积分流水（管理员）' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async getAllLogs(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
  ) {
    return this.pointsService.getAllPointLogs(page, limit);
  }

  @Post('admin/adjust/:userId')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '系统调整用户积分（管理员）' })
  async adjustPoints(
    @Param('userId') userId: string,
    @Body() adjustDto: SystemAdjustPointsDto,
    @Request() req: any,
  ) {
    await this.pointsService.systemAdjustPoints(
      userId,
      adjustDto.amount,
      adjustDto.remark,
      req.user.id,
    );

    return { message: '积分调整成功' };
  }
}
