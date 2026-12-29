import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import type { Request } from 'express';
import { env } from 'process';
import { Strategy, ExtractJwt } from 'passport-jwt';
import { PrismaService } from '../prisma/prisma.service';

interface JwtPayload {
    id: string;
    email: string;
    role: string;
}

const fromBearer = ExtractJwt.fromAuthHeaderAsBearerToken();

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
    constructor(private readonly prisma: PrismaService) {
        super({
            jwtFromRequest: fromBearer,
            secretOrKey: env.JWT_SECRET,
            passReqToCallback: true,
        });
    }

    async validate(req: Request, payload: JwtPayload) {
        if (!payload.id) {
            throw new UnauthorizedException('Invalid token');
        }
        const revoked = await this.prisma.blacklistedToken.findUnique({
            where: { token: fromBearer(req) },
        });
        if (revoked) {
            throw new UnauthorizedException('Token has been invalidated, please log in again.');
        }
        return { id: payload.id, email: payload.email, role: payload.role };
    }
}
