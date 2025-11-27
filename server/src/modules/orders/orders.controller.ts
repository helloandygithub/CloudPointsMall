import { 
  Controller, 
  Get, 
  Post,
  Put,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  ParseIntPipe,
  DefaultValuePipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { OrdersService } from './orders.service';
import { PointsService } from '../points/points.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AdminGuard } from '../auth/admin.guard';
import { CreateExchangeOrderDto, AuditOrderDto, ShipOrderDto } from './dto/orders.dto';

@ApiTags('订单管理')
@Controller('orders')
export class OrdersController {
  constructor(
    private readonly ordersService: OrdersService,
    private readonly pointsService: PointsService,
  ) {}

  @Post('exchange')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '创建兑换订单' })
  async createExchangeOrder(
    @Request() req: any,
    @Body() createOrderDto: CreateExchangeOrderDto,
  ) {
    const order = await this.ordersService.createExchangeOrder(
      req.user.id,
      createOrderDto.productId,
      createOrderDto.deliveryInfo,
    );

    // 记录积分流水
    await this.pointsService.deductPoints(
      req.user.id,
      order.pointCost,
      'spend_mall',
      order.id,
      `兑换商品：${order.productName}`,
    );

    return order;
  }

  @Get('my')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '获取我的订单' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async getMyOrders(
    @Request() req: any,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
  ) {
    return this.ordersService.getUserOrders(req.user.id, page, limit);
  }

  @Get('my/:id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '获取订单详情' })
  async getMyOrder(
    @Request() req: any,
    @Param('id') orderId: string,
  ) {
    const order = await this.ordersService.getOrderById(orderId, req.user.id);
    if (!order) {
      throw new Error('订单不存在');
    }
    return order;
  }

  // 管理员接口
  @Get('admin/all')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '获取所有订单（管理员）' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'status', required: false, type: String })
  async getAllOrders(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('status') status?: string,
  ) {
    return this.ordersService.getAllOrders(page, limit, status);
  }

  @Get('admin/:id')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '获取订单详情（管理员）' })
  async getOrder(@Param('id') orderId: string) {
    const order = await this.ordersService.getOrderById(orderId);
    if (!order) {
      throw new Error('订单不存在');
    }
    return order;
  }

  @Put('admin/:id/audit')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '审核订单（管理员）' })
  async auditOrder(
    @Param('id') orderId: string,
    @Body() auditDto: AuditOrderDto,
  ) {
    await this.ordersService.auditOrder(
      orderId,
      auditDto.status,
      auditDto.adminRemark,
    );

    return { message: '订单审核成功' };
  }

  @Put('admin/:id/ship')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '发货（管理员）' })
  async shipOrder(
    @Param('id') orderId: string,
    @Body() shipDto: ShipOrderDto,
  ) {
    await this.ordersService.shipOrder(
      orderId,
      shipDto.logisticsInfo,
      shipDto.deliveryProof,
    );

    return { message: '发货成功' };
  }

  @Put('admin/:id/complete')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '完成订单（管理员）' })
  async completeOrder(@Param('id') orderId: string) {
    await this.ordersService.completeOrder(orderId);
    return { message: '订单完成' };
  }
}
