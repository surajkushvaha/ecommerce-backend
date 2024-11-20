import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtModule } from '@nestjs/jwt';
import { PrismaService } from 'src/prisma/prisma.service';
import { JwtStrategy } from 'src/jwt-strategy/jwt-strategy.service';
import { ApiService } from 'src/global/services/api.service';
import { MailService } from './../mail.service';
import { JwtAuthGuard } from 'src/global/guard/jwt-auth.guard';
import { PassportModule } from '@nestjs/passport';
import { env } from 'process';


@Module({
    imports: [
        PassportModule,
        JwtModule.register({
            secret: env.JWT_SECRET,
            signOptions: { expiresIn: env.SHORT_EXPIRATION },
        }),
    ],
    providers: [AuthService, JwtStrategy, JwtAuthGuard, PrismaService, ApiService, MailService],
    controllers: [AuthController],
    exports: [AuthService],
})
export class AuthModule { }