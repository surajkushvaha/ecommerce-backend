import { Module } from '@nestjs/common';
import { ApiService } from '../global/services/api.service';
import { JwtAuthGuard } from '../global/guard/jwt-auth.guard';
import { JwtStrategy } from '../jwt-strategy/jwt-strategy.service';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { env } from 'process';
import type { StringValue } from 'ms';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';


@Module({
    imports: [
        PassportModule,
        JwtModule.register({
            secret: env.JWT_SECRET,
            signOptions: { expiresIn: env.SHORT_EXPIRATION as StringValue },
        }),],
    providers: [DashboardService, ApiService, JwtStrategy, JwtAuthGuard],
    controllers: [DashboardController],
    exports: [],
})
export class DashboardModule { }