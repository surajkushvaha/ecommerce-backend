import { PaymentStatus, Role } from "@prisma/client";
import { Injectable, Logger } from "@nestjs/common";
import { PrismaService } from '../prisma/prisma.service';
import { ApiService } from '../global/services/api.service';
import { ResponseDTO } from "../global/interface/api.interface";
import { CreatePaymentDTO } from "./dto/payment.dto";

@Injectable()
export class PaymentService {
    private readonly logger = new Logger(PaymentService.name);
    constructor(private apiService: ApiService, private readonly prisma: PrismaService) { }

    /** The order, if it exists and the user owns it or is an admin. */
    private async findAccessibleOrder(user: { id: string; role: string }, orderId: string) {
        const order = await this.prisma.order.findUnique({ where: { id: orderId } });
        return order && (user.role === Role.ADMIN || order.userId === user.id) ? order : null;
    }

    async createPayment(user: { id: string; role: string }, paymentDto: CreatePaymentDTO): Promise<ResponseDTO> {
        this.logger.log('Entered in createPayment Function');
        try {
            const order = await this.findAccessibleOrder(user, paymentDto.orderId);
            if (!order) {
                return this.apiService.getNotFoundResponse('Order not found');
            }
            const payment = await this.prisma.payment.create({
                data: {
                    orderId: order.id,
                    amount: order.totalAmount,
                    status: (user.role === Role.ADMIN && paymentDto.status) || PaymentStatus.PENDING,
                },
            });

            return this.apiService.getSuccessResponse('Payment created successfully', payment);
        } catch (error) {
            this.logger.error('Error creating payment:', error);
            return this.apiService.getErrorResponse();
        }
    }

    async getPaymentsByOrderId(user: { id: string; role: string }, orderId: string): Promise<ResponseDTO> {
        this.logger.log('Entered in getPaymentsByOrderId Function');
        try {
            if (!(await this.findAccessibleOrder(user, orderId))) {
                return this.apiService.getNotFoundResponse('Order not found');
            }
            const payments = await this.prisma.payment.findMany({
                where: { orderId },
            });

            return this.apiService.getSuccessResponse('Success', payments);
        } catch (error) {
            this.logger.error('Error fetching payments by order id:', error);
            return this.apiService.getErrorResponse();
        }
    }
}
