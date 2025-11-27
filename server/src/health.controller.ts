import { Controller, Get } from '@nestjs/common';

@Controller()
export class HealthController {
  @Get('health')
  getHealth() {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      service: 'CloudPointsMall API',
      version: '1.0.0'
    };
  }

  @Get()
  getRoot() {
    return {
      message: 'CloudPointsMall API is running!',
      documentation: '/api/docs',
      health: '/health'
    };
  }
}
