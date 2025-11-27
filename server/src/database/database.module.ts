import { Module, Global } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from '../../../shared/schema';

export const DATABASE_CONNECTION = 'DATABASE_CONNECTION';

@Global()
@Module({
  imports: [ConfigModule],
  providers: [
    {
      provide: DATABASE_CONNECTION,
      useFactory: (configService: ConfigService) => {
        const databaseUrl = configService.get<string>('DATABASE_URL') || 
                           process.env.DATABASE_URL ||
                           'postgresql://kongkevin@localhost:5432/cloudpointsmall';
        
        console.log('🔗 Connecting to database:', databaseUrl.replace(/:[^:@]*@/, ':****@'));
        
        const pool = new Pool({
          connectionString: databaseUrl,
        });
        
        // 测试连接
        pool.on('connect', () => {
          console.log('✅ Database connected successfully');
        });
        
        pool.on('error', (err) => {
          console.error('❌ Database connection error:', err);
        });
        
        return drizzle(pool, { schema });
      },
      inject: [ConfigService],
    },
  ],
  exports: [DATABASE_CONNECTION],
})
export class DatabaseModule {}
