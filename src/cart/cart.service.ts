import { ApiService } from 'src/global/services/api.service';
import { v4 as uuidv4 } from 'uuid';

import { Injectable, Logger } from "@nestjs/common";
import { ResponseDTO } from "src/global/interface/api.interface";
import { join } from "path";
import { existsSync, mkdirSync, unlinkSync, writeFileSync } from "fs";
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class CartService {
    private readonly logger = new Logger(CartService.name);
    constructor(private apiService: ApiService, private readonly prisma: PrismaService) { }

    async updateCart(userId: string, productId: string, quantity: number): Promise<ResponseDTO> {
        this.logger.log('Entered in updateCart Function');
        try {
            const cart = await this.prisma.cart.findUnique({ where: { userId } });
            if (!cart) {
                return this.apiService.getNotFoundResponse('Cart not found');
            }

            const cartItem = await this.prisma.cartItem.findFirst({
                where: { 
                    cartId: cart.id,
                    productId
                }
            });

            if (cartItem) {
                await this.prisma.cartItem.update({
                    where: { id: cartItem.id },
                    data: { quantity },
                });
            } else {
                await this.prisma.cartItem.create({
                    data: {
                        cartId: cart.id,
                        productId,
                        quantity,
                    },
                });
            }

            return this.apiService.getSuccessResponse('Cart updated successfully');
        } catch (error) {
            this.logger.error('Error updating cart:', error);
            return this.apiService.getErrorResponse();
        }
    }

    async getCart(userId: string): Promise<ResponseDTO> {
        this.logger.log('Entered in getCart Function');
        try {
            const cart = await this.prisma.cart.findUnique({
                where: { userId },
                include: { items: { include: { product: true } } },
            });

            if (!cart) {
                return this.apiService.getNotFoundResponse('Cart not found');
            }

            return this.apiService.getSuccessResponse('Success', cart);
        } catch (error) {
            this.logger.error('Error fetching cart:', error);
            return this.apiService.getErrorResponse();
        }
    }

    async clearCart(userId: string): Promise<ResponseDTO> {
        this.logger.log('Entered in clearCart Function');
        try {
            const cart = await this.prisma.cart.findUnique({ where: { userId } });

            if (!cart) {
                return this.apiService.getNotFoundResponse('Cart not found');
            }

            await this.prisma.cartItem.deleteMany({ where: { cartId: cart.id } });

            return this.apiService.getSuccessResponse('Cart cleared successfully');
        } catch (error) {
            this.logger.error('Error clearing cart:', error);
            return this.apiService.getErrorResponse();
        }
    }
}