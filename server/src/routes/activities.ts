import { Router, Request, Response } from 'express';
import { getPool } from '../database/connection';
import { logger } from '../utils/logger';
import { validateActivity } from '../validators/activity';
import { authenticateToken } from '../middleware/auth';

const router = Router();

// 获取活动列表
router.get('/', async (req: Request, res: Response) => {
  try {
    const { status, category, frontend_visible } = req.query;
    const pool = getPool();
    
    let query = 'SELECT * FROM activities WHERE 1=1';
    const params: any[] = [];
    let paramIndex = 1;
    
    if (status) {
      query += ` AND status = $${paramIndex}`;
      params.push(status);
      paramIndex++;
    }
    
    if (category) {
      query += ` AND category = $${paramIndex}`;
      params.push(category);
      paramIndex++;
    }
    
    if (frontend_visible !== undefined) {
      query += ` AND frontend_visible = $${paramIndex}`;
      params.push(frontend_visible === 'true');
      paramIndex++;
    }
    
    query += ' ORDER BY display_order ASC, created_at DESC';
    
    const result = await pool.query(query, params);
    
    res.json({
      status: 'success',
      data: result.rows,
      count: result.rows.length
    });
    
  } catch (error) {
    logger.error('Failed to fetch activities:', error);
    res.status(500).json({
      status: 'error',
      message: '获取活动列表失败'
    });
  }
});

// 获取单个活动详情
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const pool = getPool();
    
    const result = await pool.query('SELECT * FROM activities WHERE id = $1', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: '活动不存在'
      });
    }
    
    res.json({
      status: 'success',
      data: result.rows[0]
    });
    
  } catch (error) {
    logger.error('Failed to fetch activity:', error);
    res.status(500).json({
      status: 'error',
      message: '获取活动详情失败'
    });
  }
});

// 创建新活动 (需要认证)
router.post('/', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { error, value } = validateActivity(req.body);
    if (error) {
      return res.status(400).json({
        status: 'error',
        message: '数据验证失败',
        details: error.details
      });
    }
    
    const pool = getPool();
    const {
      name, type, category, description, points_reward,
      max_participants, status, start_date, end_date,
      rules, conditions, benefits, total_budget,
      frontend_visible, display_order
    } = value;
    
    const result = await pool.query(`
      INSERT INTO activities (
        name, type, category, description, points_reward,
        max_participants, status, start_date, end_date,
        rules, conditions, benefits, total_budget,
        frontend_visible, display_order
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
      RETURNING *
    `, [
      name, type, category, description, points_reward,
      max_participants, status, start_date, end_date,
      JSON.stringify(rules || []), JSON.stringify(conditions || []),
      JSON.stringify(benefits || []), total_budget,
      frontend_visible, display_order
    ]);
    
    const newActivity = result.rows[0];
    
    // 通过 WebSocket 广播活动创建事件
    const io = req.app.get('io');
    io.emit('activity_created', newActivity);
    
    logger.info(`Activity created: ${newActivity.id}`);
    
    res.status(201).json({
      status: 'success',
      data: newActivity,
      message: '活动创建成功'
    });
    
  } catch (error) {
    logger.error('Failed to create activity:', error);
    res.status(500).json({
      status: 'error',
      message: '创建活动失败'
    });
  }
});

// 更新活动 (需要认证)
router.put('/:id', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { error, value } = validateActivity(req.body, true); // 部分更新
    
    if (error) {
      return res.status(400).json({
        status: 'error',
        message: '数据验证失败',
        details: error.details
      });
    }
    
    const pool = getPool();
    
    // 构建动态更新查询
    const updateFields = [];
    const params = [];
    let paramIndex = 1;
    
    Object.entries(value).forEach(([key, val]) => {
      if (val !== undefined) {
        if (key === 'rules' || key === 'conditions' || key === 'benefits') {
          updateFields.push(`${key} = $${paramIndex}`);
          params.push(JSON.stringify(val));
        } else {
          updateFields.push(`${key} = $${paramIndex}`);
          params.push(val);
        }
        paramIndex++;
      }
    });
    
    if (updateFields.length === 0) {
      return res.status(400).json({
        status: 'error',
        message: '没有要更新的字段'
      });
    }
    
    updateFields.push(`updated_at = NOW()`);
    params.push(id);
    
    const query = `
      UPDATE activities 
      SET ${updateFields.join(', ')}
      WHERE id = $${paramIndex}
      RETURNING *
    `;
    
    const result = await pool.query(query, params);
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: '活动不存在'
      });
    }
    
    const updatedActivity = result.rows[0];
    
    // 通过 WebSocket 广播活动更新事件
    const io = req.app.get('io');
    io.emit('activity_updated', updatedActivity);
    
    logger.info(`Activity updated: ${updatedActivity.id}`);
    
    res.json({
      status: 'success',
      data: updatedActivity,
      message: '活动更新成功'
    });
    
  } catch (error) {
    logger.error('Failed to update activity:', error);
    res.status(500).json({
      status: 'error',
      message: '更新活动失败'
    });
  }
});

// 更新活动状态 (需要认证)
router.put('/:id/status', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    if (!['draft', 'active', 'paused', 'ended'].includes(status)) {
      return res.status(400).json({
        status: 'error',
        message: '无效的状态值'
      });
    }
    
    const pool = getPool();
    
    const result = await pool.query(`
      UPDATE activities 
      SET status = $1, updated_at = NOW()
      WHERE id = $2
      RETURNING *
    `, [status, id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: '活动不存在'
      });
    }
    
    const updatedActivity = result.rows[0];
    
    // 通过 WebSocket 广播状态更新事件
    const io = req.app.get('io');
    io.emit('activity_status_updated', {
      id: updatedActivity.id,
      status: updatedActivity.status,
      activity: updatedActivity
    });
    
    logger.info(`Activity status updated: ${updatedActivity.id} -> ${status}`);
    
    res.json({
      status: 'success',
      data: updatedActivity,
      message: '活动状态更新成功'
    });
    
  } catch (error) {
    logger.error('Failed to update activity status:', error);
    res.status(500).json({
      status: 'error',
      message: '更新活动状态失败'
    });
  }
});

// 删除活动 (需要认证)
router.delete('/:id', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const pool = getPool();
    
    const result = await pool.query('DELETE FROM activities WHERE id = $1 RETURNING *', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: '活动不存在'
      });
    }
    
    const deletedActivity = result.rows[0];
    
    // 通过 WebSocket 广播活动删除事件
    const io = req.app.get('io');
    io.emit('activity_deleted', { id: deletedActivity.id });
    
    logger.info(`Activity deleted: ${deletedActivity.id}`);
    
    res.json({
      status: 'success',
      message: '活动删除成功'
    });
    
  } catch (error) {
    logger.error('Failed to delete activity:', error);
    res.status(500).json({
      status: 'error',
      message: '删除活动失败'
    });
  }
});

export default router;
