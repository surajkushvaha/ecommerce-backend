import { Module } from '@nestjs/common';
import { ProductService } from './product.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { ApiService } from 'src/global/services/api.service';
import { ProductController } from './product.controller';
import { JwtAuthGuard } from 'src/global/guard/jwt-auth.guard';
import { JwtStrategy } from 'src/jwt-strategy/jwt-strategy.service';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';


@Module({
    imports: [
        PassportModule,
        JwtModule.register({
            secret: process.env.JWT_SECRET || 'default_secret',
            signOptions: { expiresIn: '2h' },
        }),],
    providers: [ProductService, PrismaService, ApiService, JwtStrategy, JwtAuthGuard],
    controllers: [ProductController],
    exports: [],
})
export class ProductModule { }