import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ProjectRole } from '@prisma/client';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { AccessService } from '../access.service';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector, private access: AccessService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredRoles = this.reflector.getAllAndOverride<ProjectRole[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!requiredRoles) {
      return true;
    }
    const { user, params } = context.switchToHttp().getRequest();
    if (!user?.id || !params?.projectId) {
      return false;
    }
    await this.access.requireMember(params.projectId, user.id, requiredRoles);
    return true;
  }
}
