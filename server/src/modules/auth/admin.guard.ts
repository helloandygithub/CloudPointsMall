import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';

@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    // 简单的管理员判断逻辑，可以根据实际需求调整
    // 这里假设管理员的手机号以 "admin" 开头或者有特定的标识
    if (!user) {
      throw new ForbiddenException('需要登录');
    }

    // 临时的管理员判断逻辑，实际项目中应该有专门的角色表
    const isAdmin = user.mobile === 'admin' || user.mobile.startsWith('admin');
    
    if (!isAdmin) {
      throw new ForbiddenException('需要管理员权限');
    }

    return true;
  }
}
