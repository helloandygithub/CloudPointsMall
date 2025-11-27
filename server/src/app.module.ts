import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

import { DatabaseModule } from './database/database.module';
import { HealthController } from './health.controller';
import { DatabaseTestController } from './database-test.controller';
import { IndependentProductsController } from './independent-products.controller';
import { IndependentUsersController } from './independent-users.controller';
import { IndependentPointsController } from './independent-points.controller';
import { IndependentOrdersController } from './independent-orders.controller';
import { IndependentAuthController } from './independent-auth.controller';
import { IndependentActivitiesController } from './independent-activities.controller';
import { SubsidyActivitiesController } from './subsidy-activities.controller';
import { SubsidyOrdersController } from './subsidy-orders.controller';
import { CloudSubsidyController } from './cloud-subsidy.controller';
import { BillSharingController } from './bill-sharing.controller';
import { AdminOrdersController } from './admin-orders.controller';
import { ShareOrderController } from './share-order.controller';
import { DeliveryOrdersController } from './delivery-orders.controller';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { PointsModule } from './modules/points/points.module';
import { ProductsModule } from './modules/products/products.module';
import { OrdersModule } from './modules/orders/orders.module';
import { AdminModule } from './modules/admin/admin.module';
import { UploadModule } from './modules/upload/upload.module';
import { TestModule } from './modules/test/test.module';

@Module({
  imports: [
    // 配置模块
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // 限流模块
    ThrottlerModule.forRoot([{
      ttl: 60000, // 1分钟
      limit: 100, // 100次请求
    }]),

    // 静态文件服务（用于前端） - 暂时禁用
    // ServeStaticModule.forRoot({
    //   rootPath: join(__dirname, '..', '..', 'dist', 'public'),
    //   exclude: ['/api*'],
    // }),

    // 上传文件静态服务
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', '..', 'uploads'),
      serveRoot: '/uploads',
    }),

    // 数据库模块
    DatabaseModule,

    // 业务模块 (暂时禁用有问题的模块，使用独立控制器)
    // AuthModule,
    // UsersModule,
    // PointsModule,
    // ProductsModule,  // 有依赖注入问题，使用IndependentProductsController替代
    // OrdersModule,
    // AdminModule,
    // UploadModule,
    TestModule,  // 保留TestModule
  ],
  controllers: [
    HealthController, 
    DatabaseTestController, 
    IndependentProductsController,
    IndependentUsersController,
    IndependentPointsController,
    IndependentOrdersController,
    IndependentAuthController,
    IndependentActivitiesController,
    SubsidyActivitiesController,
    SubsidyOrdersController,
    CloudSubsidyController,
    BillSharingController,
    AdminOrdersController,
    ShareOrderController,
    DeliveryOrdersController
  ],
})
export class AppModule {}
