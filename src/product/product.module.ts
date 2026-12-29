import { Module } from '@nestjs/common';
import { ProductService } from './product.service';
import { ApiService } from '../global/services/api.service';
import { ProductController } from './product.controller';
import { JwtAuthGuard } from '../global/guard/jwt-auth.guard';
import { JwtStrategy } from '../jwt-strategy/jwt-strategy.service';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { env } from 'process';
import type { StringValue } from 'ms';


@Module({
    imports: [
        PassportModule,
        JwtModule.register({
            secret: env.JWT_SECRET,
            signOptions: { expiresIn: env.SHORT_EXPIRATION as StringValue },
        }),],
    providers: [ProductService, ApiService, JwtStrategy, JwtAuthGuard],
    controllers: [ProductController],
    exports: [],
})
export class ProductModule { }