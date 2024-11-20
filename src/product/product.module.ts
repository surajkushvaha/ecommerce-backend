import { Module } from '@nestjs/common';
import { ProductService } from './product.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { ApiService } from 'src/global/services/api.service';
import { ProductController } from './product.controller';
import { JwtAuthGuard } from 'src/global/guard/jwt-auth.guard';
import { JwtStrategy } from 'src/jwt-strategy/jwt-strategy.service';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { env } from 'process';


@Module({
    imports: [
        PassportModule,
        JwtModule.register({
            secret: env.JWT_SECRET,
            signOptions: { expiresIn: env.SHORT_EXPIRATION },
        }),],
    providers: [ProductService, PrismaService, ApiService, JwtStrategy, JwtAuthGuard],
    controllers: [ProductController],
    exports: [],
})
export class ProductModule { }