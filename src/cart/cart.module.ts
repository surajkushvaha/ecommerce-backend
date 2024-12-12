import { Module } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { ApiService } from 'src/global/services/api.service';
import { JwtAuthGuard } from 'src/global/guard/jwt-auth.guard';
import { JwtStrategy } from 'src/jwt-strategy/jwt-strategy.service';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { env } from 'process';
import { CartController } from './cart.controller';
import { CartService } from './cart.service';


@Module({
    imports: [
        PassportModule,
        JwtModule.register({
            secret: env.JWT_SECRET,
            signOptions: { expiresIn: env.SHORT_EXPIRATION },
        }),],
    providers: [CartService, PrismaService, ApiService, JwtStrategy, JwtAuthGuard],
    controllers: [CartController],
    exports: [],
})
export class CartModule { }