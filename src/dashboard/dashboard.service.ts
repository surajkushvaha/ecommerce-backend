import { PaymentStatus } from "@prisma/client";
import { Injectable, Logger } from "@nestjs/common";
import { PrismaService } from '../prisma/prisma.service';
import { ApiService } from '../global/services/api.service';
import { ResponseDTO } from "../global/interface/api.interface";

@Injectable()
export class DashboardService {
    private readonly logger = new Logger(DashboardService.name);
    constructor(private apiService: ApiService, private readonly prisma: PrismaService) { }

    async getDashboardData(): Promise<ResponseDTO> {
        this.logger.log('Entered in getDashboardData Function');
        try {
            const totalUsers = await this.prisma.user.count();
            const totalOrders = await this.prisma.order.count();
            const totalProducts = await this.prisma.product.count();
            const totalSales = await this.prisma.payment.aggregate({
                where: { status: PaymentStatus.SUCCESS },
                _sum: { amount: true },
            });

            const dashboardData = {
                totalUsers,
                totalOrders,
                totalProducts,
                totalSales: totalSales._sum.amount || 0,
            };

            return this.apiService.getSuccessResponse('Success', dashboardData);
        } catch (error) {
            this.logger.error('Error fetching dashboard data:', error);
            return this.apiService.getErrorResponse();
        }
    }

    async getSalesByTime(startTime: Date, endTime: Date): Promise<ResponseDTO> {
        this.logger.log('Entered in getSalesByTime Function');
        try {
            const sales = await this.prisma.payment.findMany({
                where: {
                    status: PaymentStatus.SUCCESS,
                    paymentDate: {
                        gte: startTime,
                        lte: endTime,
                    },
                },
                select: {
                    amount: true,
                    paymentDate: true,
                },
            });

            return this.apiService.getSuccessResponse('Success', sales);
        } catch (error) {
            this.logger.error('Error fetching sales by time:', error);
            return this.apiService.getErrorResponse();
        }
    }

    async getSalesByMonth(year: number, month: number): Promise<ResponseDTO> {
        this.logger.log('Entered in getSalesByMonth Function');
        try {
            const startTime = new Date(year, month - 1, 1);
            const endTime = new Date(year, month, 0);

            return this.getSalesByTime(startTime, endTime);
        } catch (error) {
            this.logger.error('Error fetching sales by month:', error);
            return this.apiService.getErrorResponse();
        }
    }

    async getSalesByYear(year: number): Promise<ResponseDTO> {
        this.logger.log('Entered in getSalesByYear Function');
        try {
            const startTime = new Date(year, 0, 1);
            const endTime = new Date(year, 11, 31);

            return this.getSalesByTime(startTime, endTime);
        } catch (error) {
            this.logger.error('Error fetching sales by year:', error);
            return this.apiService.getErrorResponse();
        }
    }
}
