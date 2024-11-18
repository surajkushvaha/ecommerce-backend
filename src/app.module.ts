import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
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


@Module({
  imports: [ConfigModule.forRoot({
    isGlobal: true
  }), AuthModule, ProductModule, PassportModule,
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'default_secret',
      signOptions: { expiresIn: '2h' },
    }), JwtStrategyModule,
  ServeStaticModule.forRoot({
    rootPath: join(__dirname, '..', '..', 'uploads'),
    serveRoot: '/',
  })
  ],
  controllers: [AppController],
  providers: [AppService, JwtStrategy,JwtAuthGuard, {
    provide: APP_GUARD,
    useClass: RoleGuard,
  },],
})
export class AppModule { }