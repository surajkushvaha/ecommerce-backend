import { Injectable, Logger } from "@nestjs/common";
import { PrismaService } from 'src/prisma/prisma.service';
import { ApiService } from 'src/global/services/api.service';
import { ResponseDTO } from "src/global/interface/api.interface";
import { CreatePaymentDTO } from "./dto/payment.dto";

@Injectable()
export class PaymentService {
    private readonly logger = new Logger(PaymentService.name);
    constructor(private apiService: ApiService, private readonly prisma: PrismaService) { }

    async createPayment(paymentDto:CreatePaymentDTO): Promise<ResponseDTO> {
        this.logger.log('Entered in createPayment Function');
        try {
            const payment = await this.prisma.payment.create({
                data: paymentDto,
            });

            return this.apiService.getSuccessResponse('Payment created successfully', payment);
        } catch (error) {
            this.logger.error('Error creating payment:', error);
            return this.apiService.getErrorResponse();
        }
    }

    async getPaymentsByOrderId(orderId: string): Promise<ResponseDTO> {
        this.logger.log('Entered in getPaymentsByOrderId Function');
        try {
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
