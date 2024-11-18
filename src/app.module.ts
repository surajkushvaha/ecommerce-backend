import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { JwtStrategy } from './jwt-strategy/jwt-strategy.service';
import { ConfigModule } from '@nestjs/config';
import { JwtStrategyModule } from './jwt-strategy/jwt-strategy.module';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';


@Module({
  imports: [ConfigModule.forRoot({
    isGlobal: true
  }), AuthModule, JwtStrategyModule,
  ServeStaticModule.forRoot({
    rootPath: join(__dirname, '..', '..', 'www'),
    serveRoot: '/',
  })
  ],
  controllers: [AppController],
  providers: [AppService, JwtStrategy],
})
export class AppModule { }