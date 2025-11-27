import { Injectable, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as path from 'path';
import { promisify } from 'util';

const writeFile = promisify(fs.writeFile);
const mkdir = promisify(fs.mkdir);

@Injectable()
export class UploadService {
  private readonly uploadPath: string;
  private readonly maxFileSize: number;

  constructor(private configService: ConfigService) {
    this.uploadPath = process.env.UPLOAD_PATH || './uploads';
    this.maxFileSize = parseInt(process.env.MAX_FILE_SIZE || '5242880'); // 5MB
    
    // 确保上传目录存在
    this.ensureUploadDir();
  }

  private async ensureUploadDir() {
    try {
      await mkdir(this.uploadPath, { recursive: true });
      
      // 创建子目录
      const subDirs = ['avatars', 'products', 'proofs', 'temp'];
      for (const dir of subDirs) {
        await mkdir(path.join(this.uploadPath, dir), { recursive: true });
      }
    } catch (error) {
      console.error('创建上传目录失败:', error);
    }
  }

  // 生成唯一文件名
  private generateFileName(originalName: string): string {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2);
    const ext = path.extname(originalName);
    return `${timestamp}_${random}${ext}`;
  }

  // 验证文件类型
  private validateFileType(mimetype: string, allowedTypes: string[]): boolean {
    return allowedTypes.includes(mimetype);
  }

  // 验证文件大小
  private validateFileSize(size: number): boolean {
    return size <= this.maxFileSize;
  }

  // 上传单个文件
  async uploadFile(
    file: any,
    category: 'avatars' | 'products' | 'proofs' | 'temp' = 'temp',
    allowedTypes: string[] = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
  ): Promise<{
    filename: string;
    originalName: string;
    size: number;
    mimetype: string;
    url: string;
  }> {
    // 验证文件类型
    if (!this.validateFileType(file.mimetype, allowedTypes)) {
      throw new BadRequestException(`不支持的文件类型: ${file.mimetype}`);
    }

    // 验证文件大小
    if (!this.validateFileSize(file.size)) {
      throw new BadRequestException(`文件大小超出限制: ${this.maxFileSize / 1024 / 1024}MB`);
    }

    // 生成文件名
    const filename = this.generateFileName(file.originalname);
    const filePath = path.join(this.uploadPath, category, filename);

    try {
      // 保存文件
      await writeFile(filePath, file.buffer);

      return {
        filename,
        originalName: file.originalname,
        size: file.size,
        mimetype: file.mimetype,
        url: `/uploads/${category}/${filename}`,
      };
    } catch (error) {
      throw new BadRequestException('文件保存失败');
    }
  }

  // 上传多个文件
  async uploadFiles(
    files: any[],
    category: 'avatars' | 'products' | 'proofs' | 'temp' = 'temp',
    allowedTypes: string[] = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
  ): Promise<Array<{
    filename: string;
    originalName: string;
    size: number;
    mimetype: string;
    url: string;
  }>> {
    const results = [];

    for (const file of files) {
      const result = await this.uploadFile(file, category, allowedTypes);
      results.push(result);
    }

    return results;
  }

  // 删除文件
  async deleteFile(filename: string, category: string): Promise<void> {
    const filePath = path.join(this.uploadPath, category, filename);
    
    try {
      await promisify(fs.unlink)(filePath);
    } catch (error) {
      // 文件不存在时不抛出错误
      console.warn(`删除文件失败: ${filePath}`, error);
    }
  }

  // 获取文件信息
  async getFileInfo(filename: string, category: string): Promise<{
    exists: boolean;
    size?: number;
    url?: string;
  }> {
    const filePath = path.join(this.uploadPath, category, filename);
    
    try {
      const stats = await promisify(fs.stat)(filePath);
      return {
        exists: true,
        size: stats.size,
        url: `/uploads/${category}/${filename}`,
      };
    } catch (error) {
      return { exists: false };
    }
  }

  // 清理临时文件（可以定时执行）
  async cleanupTempFiles(olderThanHours = 24): Promise<void> {
    const tempDir = path.join(this.uploadPath, 'temp');
    const cutoffTime = Date.now() - (olderThanHours * 60 * 60 * 1000);

    try {
      const files = await promisify(fs.readdir)(tempDir);
      
      for (const file of files) {
        const filePath = path.join(tempDir, file);
        const stats = await promisify(fs.stat)(filePath);
        
        if (stats.mtime.getTime() < cutoffTime) {
          await promisify(fs.unlink)(filePath);
          console.log(`清理临时文件: ${file}`);
        }
      }
    } catch (error) {
      console.error('清理临时文件失败:', error);
    }
  }
}
