import { Module } from '@nestjs/common';
import { ApiService } from '../global/services/api.service';
import { JwtAuthGuard } from '../global/guard/jwt-auth.guard';
import { JwtStrategy } from '../jwt-strategy/jwt-strategy.service';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { env } from 'process';
import type { StringValue } from 'ms';
import { CartController } from './cart.controller';
import { CartService } from './cart.service';


@Module({
    imports: [
        PassportModule,
        JwtModule.register({
            secret: env.JWT_SECRET,
            signOptions: { expiresIn: env.SHORT_EXPIRATION as StringValue },
        }),],
    providers: [CartService, ApiService, JwtStrategy, JwtAuthGuard],
    controllers: [CartController],
    exports: [],
})
export class CartModule { }