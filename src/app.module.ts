import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { ScheduleModule } from '@nestjs/schedule';
import { AuthModule } from './auth/auth.module';
import { JwtStrategy } from './jwt-strategy/jwt-strategy.service';
import { ConfigModule } from '@nestjs/config';
import { JwtStrategyModule } from './jwt-strategy/jwt-strategy.module';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { APP_GUARD } from '@nestjs/core';
import { RoleGuard } from './global/guard/role.guard';
import { ProductModule } from './product/product.module';
import { JwtAuthGuard } from './global/guard/jwt-auth.guard';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { env } from 'process';
import type { StringValue } from 'ms';
import { CategoryModule } from './category/category.module';
import { PaymentModule } from './payment/payment.module';
import { CartModule } from './cart/cart.module';
import { OrderModule } from './order/order.module';
import { DashboardModule } from './dashboard/dashboard.module';


@Module({
  imports: [ConfigModule.forRoot({
    isGlobal: true
  }), ScheduleModule.forRoot(), PrismaModule, AuthModule, CategoryModule, ProductModule, PaymentModule, CartModule, OrderModule, DashboardModule, PassportModule,
  JwtModule.register({
    secret: env.JWT_SECRET,
    signOptions: { expiresIn: env.SHORT_EXPIRATION as StringValue },
  }), JwtStrategyModule,
  ServeStaticModule.forRoot({
    rootPath: join(__dirname, '..', '..', 'assets'),
    serveRoot: '/',
  })
  ],
  controllers: [AppController],
  providers: [AppService, JwtStrategy, JwtAuthGuard, {
    provide: APP_GUARD,
    useClass: RoleGuard,
  },],
})
export class AppModule { }