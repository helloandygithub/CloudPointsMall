import { Controller, Get, Post, Put, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { DeliveryService, CreateDeliveryOrderDto, UpdateDeliveryStatusDto } from './delivery.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AdminGuard } from '../auth/admin.guard';

@ApiTags('交付订单')
@Controller('delivery-orders')
export class DeliveryController {
  constructor(private readonly deliveryService: DeliveryService) {}

  @Post()
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '创建交付订单（管理员）' })
  async createDeliveryOrder(@Body() dto: CreateDeliveryOrderDto) {
    try {
      const deliveryOrder = await this.deliveryService.createDeliveryOrder(dto);
      return {
        status: 'success',
        data: deliveryOrder,
        message: '交付订单创建成功'
      };
    } catch (error: any) {
      console.error('❌ Error creating delivery order:', error);
      return {
        status: 'error',
        message: error.message || '创建交付订单失败'
      };
    }
  }

  @Get('admin')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '获取交付订单列表（管理员）' })
  @ApiQuery({ name: 'page', required: false, description: '页码' })
  @ApiQuery({ name: 'limit', required: false, description: '每页数量' })
  @ApiQuery({ name: 'status', required: false, description: '状态筛选' })
  @ApiQuery({ name: 'deliveryMethod', required: false, description: '交付方式筛选' })
  async getDeliveryOrders(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('status') status?: string,
    @Query('deliveryMethod') deliveryMethod?: string,
  ) {
    try {
      const result = await this.deliveryService.getDeliveryOrders(
        page ? parseInt(page) : 1,
        limit ? parseInt(limit) : 20,
        status,
        deliveryMethod
      );
      
      return {
        status: 'success',
        data: result.orders,
        total: result.total,
        page: result.page,
        limit: result.limit,
        count: result.orders.length
      };
    } catch (error: any) {
      console.error('❌ Error fetching delivery orders:', error);
      return {
        status: 'error',
        message: error.message || '获取交付订单失败'
      };
    }
  }

  @Get('admin/:id')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '获取交付订单详情（管理员）' })
  async getDeliveryOrderById(@Param('id') id: string) {
    try {
      const order = await this.deliveryService.getDeliveryOrderById(id);
      return {
        status: 'success',
        data: order
      };
    } catch (error: any) {
      console.error('❌ Error fetching delivery order:', error);
      return {
        status: 'error',
        message: error.message || '获取交付订单详情失败'
      };
    }
  }

  @Put('admin/:id/status')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '更新交付状态（管理员）' })
  async updateDeliveryStatus(
    @Param('id') id: string,
    @Body() dto: UpdateDeliveryStatusDto
  ) {
    try {
      const updatedOrder = await this.deliveryService.updateDeliveryStatus(id, dto);
      return {
        status: 'success',
        data: updatedOrder,
        message: '交付状态更新成功'
      };
    } catch (error: any) {
      console.error('❌ Error updating delivery status:', error);
      return {
        status: 'error',
        message: error.message || '更新交付状态失败'
      };
    }
  }

  @Get('my')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '获取我的交付订单' })
  @ApiQuery({ name: 'page', required: false, description: '页码' })
  @ApiQuery({ name: 'limit', required: false, description: '每页数量' })
  async getUserDeliveryOrders(
    @Request() req: any,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    try {
      const result = await this.deliveryService.getUserDeliveryOrders(
        req.user.userId,
        page ? parseInt(page) : 1,
        limit ? parseInt(limit) : 20
      );
      
      return {
        status: 'success',
        data: result.orders,
        total: result.total,
        page: result.page,
        limit: result.limit,
        count: result.orders.length
      };
    } catch (error: any) {
      console.error('❌ Error fetching user delivery orders:', error);
      return {
        status: 'error',
        message: error.message || '获取交付订单失败'
      };
    }
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '获取交付订单详情' })
  async getUserDeliveryOrderById(
    @Param('id') id: string,
    @Request() req: any
  ) {
    try {
      const order = await this.deliveryService.getDeliveryOrderById(id);
      
      // 验证订单属于当前用户
      if (order.userId !== req.user.userId) {
        return {
          status: 'error',
          message: '无权访问此交付订单'
        };
      }
      
      return {
        status: 'success',
        data: order
      };
    } catch (error: any) {
      console.error('❌ Error fetching delivery order:', error);
      return {
        status: 'error',
        message: error.message || '获取交付订单详情失败'
      };
    }
  }

  @Put(':id/confirm')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '确认收货' })
  async confirmDelivery(
    @Param('id') id: string,
    @Request() req: any,
    @Body() body: { userRemark?: string }
  ) {
    try {
      const updatedOrder = await this.deliveryService.confirmDelivery(
        id,
        req.user.userId,
        body.userRemark
      );
      
      return {
        status: 'success',
        data: updatedOrder,
        message: '确认收货成功'
      };
    } catch (error: any) {
      console.error('❌ Error confirming delivery:', error);
      return {
        status: 'error',
        message: error.message || '确认收货失败'
      };
    }
  }

  @Get('admin/stats')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '获取交付统计（管理员）' })
  async getDeliveryStats() {
    try {
      const stats = await this.deliveryService.getDeliveryStats();
      return {
        status: 'success',
        data: stats
      };
    } catch (error: any) {
      console.error('❌ Error fetching delivery stats:', error);
      return {
        status: 'error',
        message: error.message || '获取交付统计失败'
      };
    }
  }
}
