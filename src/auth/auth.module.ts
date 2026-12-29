import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtModule } from '@nestjs/jwt';
import { JwtStrategy } from '../jwt-strategy/jwt-strategy.service';
import { ApiService } from '../global/services/api.service';
import { MailService } from './../mail.service';
import { JwtAuthGuard } from '../global/guard/jwt-auth.guard';
import { PassportModule } from '@nestjs/passport';
import { env } from 'process';
import type { StringValue } from 'ms';


@Module({
    imports: [
        PassportModule,
        JwtModule.register({
            secret: env.JWT_SECRET,
            signOptions: { expiresIn: env.SHORT_EXPIRATION as StringValue },
        }),
    ],
    providers: [AuthService, JwtStrategy, JwtAuthGuard, ApiService, MailService],
    controllers: [AuthController],
    exports: [AuthService],
})
export class AuthModule { }