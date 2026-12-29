import { Injectable, Logger } from "@nestjs/common";
import { PrismaService } from '../prisma/prisma.service';
import { ApiService } from '../global/services/api.service';
import { ResponseDTO } from "../global/interface/api.interface";
import { OrderStatus, Product, Role, Sale } from "@prisma/client";
import { CreateUpdateOrderDTO } from "./dto/order.dto";
@Injectable()
export class OrderService {
    private readonly logger = new Logger(OrderService.name);
    constructor(private apiService: ApiService, private readonly prisma: PrismaService) { }

    /** Sale price while a sale is running, otherwise the list price. */
    private currentPrice(product: Product & { sales: Sale | null }): number {
        const { sales, price } = product;
        const now = new Date();
        const onSale = sales?.salePrice > 0
            && sales.saleDate && sales.saleDate <= now
            && sales.saleEnd && sales.saleEnd >= now;
        return onSale ? sales.salePrice : price;
    }

    async createOrder(userId: string, orderData: CreateUpdateOrderDTO): Promise<ResponseDTO> {
        this.logger.log('Entered in createOrder Function');
        try {
            const products = await this.prisma.product.findMany({
                where: {
                    id: { in: orderData.items.map(item => item.productId) },
                    isDeleted: false,
                    isHidden: false,
                },
                include: { sales: true },
            });
            const prices = new Map(products.map(p => [p.id, this.currentPrice(p)]));
            if (orderData.items.some(item => !prices.has(item.productId))) {
                return this.apiService.getBadRequestResponse('One or more products are not available');
            }

            const items = orderData.items.map(item => ({
                productId: item.productId,
                quantity: item.quantity,
                price: prices.get(item.productId),
            }));
            const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

            const order = await this.prisma.order.create({
                data: {
                    userId,
                    totalAmount: Math.round(total * 100) / 100,
                    status: OrderStatus.PENDING,
                    orderItems: { create: items },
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


    async updateOrderStatus(user: { id: string; role: string }, orderId: string, status: OrderStatus): Promise<ResponseDTO> {
        this.logger.log('Entered in updateOrderStatus Function');
        try {
            const existing = await this.prisma.order.findUnique({ where: { id: orderId } });
            const isAdmin = user.role === Role.ADMIN;
            if (!existing || (!isAdmin && existing.userId !== user.id)) {
                return this.apiService.getNotFoundResponse('Order not found');
            }
            if (!isAdmin && (status !== OrderStatus.CANCELED || existing.status !== OrderStatus.PENDING)) {
                return this.apiService.getBadRequestResponse('You can only cancel an order that is still pending');
            }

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
