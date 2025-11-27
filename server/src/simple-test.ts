// 简单的数据库连接测试
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from '../../shared/schema';

async function testConnection() {
  try {
    const pool = new Pool({
      connectionString: process.env.DATABASE_URL || 'postgresql://kongkevin@localhost:5432/cloudpointsmall',
    });
    
    const db = drizzle(pool, { schema });
    
    console.log('Testing database connection...');
    
    const categories = await db.select().from(schema.categories);
    console.log('Categories found:', categories.length);
    console.log('Categories:', categories);
    
    await pool.end();
    console.log('Connection test successful!');
  } catch (error) {
    console.error('Connection test failed:', error);
  }
}

testConnection();
