import { 
  Controller, 
  Post, 
  Delete,
  Get,
  UseInterceptors,
  UploadedFile,
  UploadedFiles,
  UseGuards,
  Body,
  Param,
  Query,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { UploadService } from './upload.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AdminGuard } from '../auth/admin.guard';

@ApiTags('文件上传')
@Controller('upload')
export class UploadController {
  constructor(private readonly uploadService: UploadService) {}

  @Post('avatar')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({ summary: '上传头像' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  async uploadAvatar(@UploadedFile() file: any) {
    return this.uploadService.uploadFile(file, 'avatars');
  }

  @Post('product')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiBearerAuth()
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({ summary: '上传商品图片（管理员）' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  async uploadProductImage(@UploadedFile() file: any) {
    return this.uploadService.uploadFile(file, 'products');
  }

  @Post('proof')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @UseInterceptors(FilesInterceptor('files', 5)) // 最多5张图片
  @ApiOperation({ summary: '上传晒单凭证' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        files: {
          type: 'array',
          items: {
            type: 'string',
            format: 'binary',
          },
        },
      },
    },
  })
  async uploadProofImages(@UploadedFiles() files: any[]) {
    return this.uploadService.uploadFiles(files, 'proofs');
  }

  @Post('temp')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({ summary: '上传临时文件' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  async uploadTempFile(@UploadedFile() file: any) {
    return this.uploadService.uploadFile(file, 'temp');
  }

  @Get('info/:category/:filename')
  @ApiOperation({ summary: '获取文件信息' })
  async getFileInfo(
    @Param('category') category: string,
    @Param('filename') filename: string,
  ) {
    return this.uploadService.getFileInfo(filename, category);
  }

  @Delete(':category/:filename')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '删除文件（管理员）' })
  async deleteFile(
    @Param('category') category: string,
    @Param('filename') filename: string,
  ) {
    await this.uploadService.deleteFile(filename, category);
    return { message: '文件删除成功' };
  }

  @Post('cleanup')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '清理临时文件（管理员）' })
  async cleanupTempFiles(@Query('hours') hours?: number) {
    await this.uploadService.cleanupTempFiles(hours ? parseInt(hours.toString()) : 24);
    return { message: '临时文件清理完成' };
  }
}
