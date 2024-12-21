import { Controller, Get, Query, Logger, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiHeader, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { DashboardService } from './dashboard.service';
import { ResponseDTO } from 'src/global/interface/api.interface';
import { API_CONSTANTS } from 'src/global/constants/api.constants';
import { JwtAuthGuard } from 'src/global/guard/jwt-auth.guard';
import { Roles } from 'src/global/decorators/role.decorator';

@ApiResponse({ status: 400, description: 'Bad Request' })
@ApiResponse({ status: 401, description: 'Unauthorized' })
@ApiResponse({ status: 403, description: 'Forbidden' })
@ApiResponse({ status: 500, description: 'Internal Server Error' })
@ApiTags('Dashboard')
@Controller(API_CONSTANTS.DASHBOARD.BASE)
export class DashboardController {
    private readonly logger = new Logger(DashboardController.name);
    constructor(private readonly dashboardService: DashboardService) { }

    @ApiOperation({ summary: 'Get dashboard data' })
    @ApiBearerAuth()
    @Roles('admin')
    @ApiHeader({ name: 'Authorization', description: 'Bearer token', required: true })
    @UseGuards(JwtAuthGuard)
    @Get()
    async getDashboardData(): Promise<ResponseDTO> {
        this.logger.log('Entering getDashboardData');
        return await this.dashboardService.getDashboardData();
    }

    @ApiOperation({ summary: 'Get sales by time' })
    @ApiBearerAuth()
    @Roles('admin')
    @ApiHeader({ name: 'Authorization', description: 'Bearer token', required: true })
    @UseGuards(JwtAuthGuard)
    @Get(API_CONSTANTS.DASHBOARD.SALES_BY_TIME)
    async getSalesByTime(
        @Query('startTime') startTime: string,
        @Query('endTime') endTime: string
    ): Promise<ResponseDTO> {
        this.logger.log('Entering getSalesByTime');
        return await this.dashboardService.getSalesByTime(new Date(startTime), new Date(endTime));
    }

    @ApiOperation({ summary: 'Get sales by month' })
    @ApiBearerAuth()
    @Roles('admin')
    @ApiHeader({ name: 'Authorization', description: 'Bearer token', required: true })
    @UseGuards(JwtAuthGuard)
    @Get(API_CONSTANTS.DASHBOARD.SALES_BY_MONTH)
    async getSalesByMonth(
        @Query('year') year: number,
        @Query('month') month: number
    ): Promise<ResponseDTO> {
        this.logger.log('Entering getSalesByMonth');
        return await this.dashboardService.getSalesByMonth(year, month);
    }

    @ApiOperation({ summary: 'Get sales by year' })
    @ApiBearerAuth()
    @Roles('admin')
    @ApiHeader({ name: 'Authorization', description: 'Bearer token', required: true })
    @UseGuards(JwtAuthGuard)
    @Get(API_CONSTANTS.DASHBOARD.SALES_BY_YEAR)
    async getSalesByYear(
        @Query('year') year: number
    ): Promise<ResponseDTO> {
        this.logger.log('Entering getSalesByYear');
        return await this.dashboardService.getSalesByYear(year);
    }
}
