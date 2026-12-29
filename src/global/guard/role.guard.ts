import { JwtService } from '@nestjs/jwt';
import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

@Injectable()
export class RoleGuard implements CanActivate {
    constructor(private reflector: Reflector, private jwtService: JwtService) { }

    canActivate(context: ExecutionContext): boolean {
        const requiredRoles = this.reflector.get<string[]>('roles', context.getHandler());
        if (!requiredRoles) {
            return true;
        }

        const request = context.switchToHttp().getRequest();
        const authHeader = request.headers['authorization'];
        if (!authHeader) {
            throw new ForbiddenException('Authorization token not found');
        }

        const token = authHeader.split(' ')[1];
        if (!token) {
            throw new ForbiddenException('Token is missing or invalid');
        }

        try {
            const decoded: any = this.jwtService.verify(token);
            const user = decoded;
            const hasRole = requiredRoles.some(role => user.role.toLowerCase() == role.toLowerCase() );
            if (!hasRole) {
                throw new ForbiddenException('You do not have permission to access this resource');
            }

            request.user = user;
            return true;
        } catch (error) {
            if (error instanceof ForbiddenException) throw error;
            throw new ForbiddenException('Invalid token or failed to verify token');
        }
    }
}
