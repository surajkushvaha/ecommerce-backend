import { Injectable, Logger } from "@nestjs/common";
import { PrismaService } from 'src/prisma/prisma.service';
import { ApiService } from 'src/global/services/api.service';
import { ResponseDTO } from "src/global/interface/api.interface";
import { OrderStatus } from "@prisma/client";
import { CreateUpdateOrderDTO } from "./dto/order.dto";
@Injectable()
export class OrderService {
    private readonly logger = new Logger(OrderService.name);
    constructor(private apiService: ApiService, private readonly prisma: PrismaService) { }

    async createOrder(userId: string, orderData: CreateUpdateOrderDTO): Promise<ResponseDTO> {
        this.logger.log('Entered in createOrder Function');
        try {
            const order = await this.prisma.order.create({
                data: {
                    userId,
                    totalAmount: orderData.totalAmount,
                    status: orderData.status,
                    orderItems: {
                        create: orderData.items.map(item => ({
                            productId: item.productId,
                            quantity: item.quantity,
                            price: item.price,
                        })),
                    },
                },
            });

            return this.apiService.getSuccessResponse('Order created successfully', order);
        } catch (error) {
            this.logger.error('Error creating order:', error);
            return this.apiService.getErrorResponse();
        }
    }

    async getOrderById(orderId: string): Promise<ResponseDTO> {
        this.logger.log('Entered in getOrderById Function');
        try {
            const order = await this.prisma.order.findUnique({
                where: { id: orderId },
                include: { orderItems: true },
            });

            if (!order) {
                return this.apiService.getNotFoundResponse('Order not found');
            }

            return this.apiService.getSuccessResponse('Success', order);
        } catch (error) {
            this.logger.error('Error fetching order by id:', error);
            return this.apiService.getErrorResponse();
        }
    }

    async getOrdersByUserId(userId: string): Promise<ResponseDTO> {
        this.logger.log('Entered in getOrdersByUserId Function');
        try {
            const orders = await this.prisma.order.findMany({
                where: { userId },
                include: { orderItems: true },
            });

            return this.apiService.getSuccessResponse('Success', orders);
        } catch (error) {
            this.logger.error('Error fetching orders by user id:', error);
            return this.apiService.getErrorResponse();
        }
    }


    async updateOrderStatus(orderId: string, status: OrderStatus): Promise<ResponseDTO> {
        this.logger.log('Entered in updateOrderStatus Function');
        try {
            const order = await this.prisma.order.update({
                where: { id: orderId },
                data: { status },
            });

            return this.apiService.getSuccessResponse('Order status updated successfully', order);
        } catch (error) {
            this.logger.error('Error updating order status:', error);
            return this.apiService.getErrorResponse();
        }
    }


    async getOrderHistory(userId: string): Promise<ResponseDTO> {
        this.logger.log('Entered in getOrderHistory Function');
        try {
            const orders = await this.prisma.order.findMany({
                where: { userId },
                orderBy: { createdAt: 'desc' },
                include: { orderItems: true },
            });

            return this.apiService.getSuccessResponse('Success', orders);
        } catch (error) {
            this.logger.error('Error fetching order history:', error);
            return this.apiService.getErrorResponse();
        }
    }

    async getAllOrders(): Promise<ResponseDTO> {
        this.logger.log('Entered in getAllOrders Function');
        try {
            const orders = await this.prisma.order.findMany({
                include: { orderItems: true },
            });

            return this.apiService.getSuccessResponse('Success', orders);
        } catch (error) {
            this.logger.error('Error fetching all orders:', error);
            return this.apiService.getErrorResponse();
        }
    }

    async searchOrders(search: string): Promise<ResponseDTO> {
        this.logger.log('Entered in searchOrders Function');
        try {
            const orders = await this.prisma.order.findMany({
                where: {
                    OR: [
                        { userId: { contains: search } },
                        { user: { email: { contains: search } , fname: { contains: search }, lname: { contains: search }, address: { contains: search }, city: { contains: search }, country: { contains: search }, pincode: { contains: search }} },
                        { orderItems: { some: { product: { name: { contains: search } } } } },
                    ],
                },
                include: { orderItems: true },
            });

            return this.apiService.getSuccessResponse('Success', orders);
        } catch (error) {
            this.logger.error('Error searching orders:', error);
            return this.apiService.getErrorResponse();
        }
    }
}
