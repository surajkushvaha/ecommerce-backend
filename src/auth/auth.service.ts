import { Injectable, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { ApiService } from '../global/services/api.service';
import { MailService } from '../mail.service';
import { env } from 'process';
import type { StringValue } from 'ms';
import { Cron } from '@nestjs/schedule';
import { ResponseDTO } from '../global/interface/api.interface';
import { UserAuth } from './dto/userAuth.dto';
import { CreateUserDTO } from './dto/create-user.dto';
import { CheckAvailabilityDTO } from './dto/check-availability.dto';
import { ResetPasswordDTO } from './dto/reset-password.dto';

@Injectable()
export class AuthService {
    private readonly logger = new Logger(AuthService.name);

    constructor(
        private jwtService: JwtService,
        private readonly prisma: PrismaService,
        private apiService: ApiService,
        private mailService: MailService,
    ) { }

    /**
     * Reset links are signed with the current password hash mixed in, so a link
     * stops working once it is used and can never pass as a login token.
     */
    private resetSecret(passwordHash: string): string {
        return `${env.JWT_SECRET}:${passwordHash}`;
    }

    async login(userAuth: UserAuth): Promise<ResponseDTO> {
        this.logger.log('Entered login');
        try {
            const userExist = await this.prisma.user.findUnique({
                where: { email: userAuth.email },
            });

            if (!userExist) {
                return this.apiService.getNotFoundResponse('User not found');
            }

            const isPasswordMatch = this.apiService.decrypt(userAuth.password, userExist.password);
            if (!isPasswordMatch) {
                return this.apiService.getBadRequestResponse('Invalid credentials');
            }

            const payload = { email: userExist.email, id: userExist.id, role: userExist.role };
            const expiration = userAuth.remember ? env.LONG_EXPIRATION : env.SHORT_EXPIRATION;
            return this.apiService.getSuccessResponse('Login Success', [
                { access_token: this.jwtService.sign(payload, { expiresIn: expiration as StringValue }) },
            ]);
        } catch (error) {
            this.logger.error(error);
            return this.apiService.getErrorResponse();
        }
    }

    async verifyUserToken(token: string): Promise<ResponseDTO> {
        this.logger.log('Entered verifyUserToken');
        try {
            const blacklisted = await this.prisma.blacklistedToken.findUnique({
                where: { token: token },
            });

            if (blacklisted) {
                return this.apiService.getUnauthorizedResponse('Token has been invalidated, please log in again.');
            }

            const payload = this.jwtService.verify(token);
            if (!payload) {
                return this.apiService.getUnauthorizedResponse('Invalid token.');
            }
            const userDetail = await this.prisma.user.findUnique({
                where: { id: payload.id },
                include: {
                    cart: {
                        include: {
                            items: true,
                        }
                    },
                    orders: {
                        include: {
                            orderItems: true,
                        }
                    },
                    reviews: true
                }
            })
            const newPayload = {
                fname: userDetail.fname,
                lname: userDetail.lname,
                address: userDetail.address,
                city: userDetail.city,
                country: userDetail.country,
                pincode: userDetail.pincode,
                createdAt: userDetail.createdAt,
                cart: userDetail.cart,
                orders: userDetail.orders,
                reviews: userDetail.reviews
            }
            return this.apiService.getSuccessResponse('Token verified', { ...payload, ...newPayload });
        } catch (error) {
            this.logger.error(error);
            if (error.name === 'TokenExpiredError') {
                return this.apiService.getUnauthorizedResponse('Token has expired, please log in again.');
            }
            return this.apiService.getUnauthorizedResponse('Invalid token.');
        }
    }

    async createUser(createUserDTO: CreateUserDTO): Promise<ResponseDTO> {
        this.logger.log('Entered createUser');
        try {
            const userExist = await this.prisma.user.findUnique({
                where: { email: createUserDTO.email },
            });

            if (userExist) {
                return this.apiService.getBadRequestResponse('User already exists');
            }

            const user = await this.prisma.user.create({
                data: {
                    fname: createUserDTO.fname,
                    lname: createUserDTO.lname,
                    email: createUserDTO.email,
                    password: this.apiService.encrypt(createUserDTO.password),
                    address: createUserDTO.address,
                    city: createUserDTO.city,
                    country: createUserDTO.country,
                    pincode: createUserDTO.pincode,
                    cart: {
                        create: {}
                    }
                },
                omit: { password: true },
            });
            return this.apiService.getSuccessResponse('User created successfully', user);
        } catch (error) {
            this.logger.error(error);
            return this.apiService.getErrorResponse();
        }
    }

    async checkUserAvailability(checkAvailabilityDTO: CheckAvailabilityDTO): Promise<ResponseDTO> {
        this.logger.log('Entered checkUserAvailability');
        try {
            const userExist = await this.prisma.user.findUnique({
                where: { email: checkAvailabilityDTO.email },
            });

            if (userExist) {
                return this.apiService.getBadRequestResponse('User already exists');
            };
            return this.apiService.getSuccessResponse('User available', userExist);
        } catch (error) {
            return this.apiService.getErrorResponse();
        }
    }

    async sendPasswordResetLink(email: string): Promise<ResponseDTO> {
        this.logger.log('Entered sendPasswordResetLink');
        try {
            const userExist = await this.prisma.user.findUnique({
                where: { email: email },
            });

            if (!userExist) {
                return this.apiService.getNotFoundResponse('User not found');
            };
            const resetToken = this.jwtService.sign(
                { userId: userExist.id },
                {
                    secret: this.resetSecret(userExist.password),
                    expiresIn: env.RESET_PASSWORD_EXPIRATION as StringValue,
                },
            );
            await this.mailService.sendResetPasswordLink(userExist.email, resetToken);

            return this.apiService.getSuccessResponse('Password reset link sent');
        } catch (error) {
            this.logger.error(error);
            return this.apiService.getErrorResponse();
        }
    }

    async resetPassword(resetPasswordDTO: ResetPasswordDTO): Promise<ResponseDTO> {
        this.logger.log('Entered resetPassword');
        try {
            const userId = this.jwtService.decode(resetPasswordDTO.token)?.userId;
            const userExist = userId && await this.prisma.user.findUnique({ where: { id: userId } });
            if (!userExist) {
                return this.apiService.getBadRequestResponse('Invalid or expired reset link');
            }
            try {
                this.jwtService.verify(resetPasswordDTO.token, { secret: this.resetSecret(userExist.password) });
            } catch {
                return this.apiService.getBadRequestResponse('Invalid or expired reset link');
            }

            const hashedPassword = this.apiService.encrypt(resetPasswordDTO.newPassword);
            await this.prisma.user.update({
                where: { id: userId },
                data: { password: hashedPassword },
            });

            return this.apiService.getSuccessResponse('Password reset successfully');
        } catch (error) {
            this.logger.error(error);
            return this.apiService.getErrorResponse();
        }
    }

    async logout(token: string): Promise<ResponseDTO> {
        this.logger.log('Entered logout');
        try {
            const payload = this.jwtService.verify(token);
            if (!payload) {
                return this.apiService.getUnauthorizedResponse('Invalid token.');
            }

            const expiration = new Date(payload.exp * 1000);

            await this.prisma.blacklistedToken.create({
                data: {
                    token: token,
                    expiresAt: expiration,
                },
            });

            return this.apiService.getSuccessResponse('Logout Success');
        } catch (error) {
            this.logger.error(error);
            if (error.name === 'TokenExpiredError') {
                return this.apiService.getUnauthorizedResponse('Token has expired, please log in again.');
            }
            return this.apiService.getUnauthorizedResponse('Invalid token.');
        }
    }

    // Cleanup expired blacklisted tokens periodically
    @Cron('0 0 * * *')  // Runs at midnight every day
    async cleanupExpiredTokens() {
        this.logger.log('Cleaning up expired blacklisted tokens...');
        try {
            const now = new Date();

            // Delete tokens where the expiration date has passed
            await this.prisma.blacklistedToken.deleteMany({
                where: {
                    expiresAt: {
                        lt: now,  // Delete if expiresAt is less than current time
                    },
                },
            });

            this.logger.log('Expired blacklisted tokens have been cleaned up.');
        } catch (error) {
            this.logger.error('Error cleaning up expired blacklisted tokens:', error);
        }
    }

    async deleteUser(userId: string): Promise<ResponseDTO> {
        try {
            const user = await this.prisma.user.findUnique({ where: { id: userId } });

            if (!user) {
                return this.apiService.getFailureResponse('User not found');
            }

            await this.prisma.$transaction(async (prisma) => {
                await prisma.cartItem.deleteMany({ where: { cart: { userId } } });
                await prisma.cart.delete({ where: { userId } });

                await prisma.review.deleteMany({ where: { userId } });

                const orders = await prisma.order.findMany({ where: { userId } });
                for (const order of orders) {
                    await prisma.payment.deleteMany({ where: { orderId: order.id } });
                    await prisma.orderItem.deleteMany({ where: { orderId: order.id } });
                }
                await prisma.order.deleteMany({ where: { userId } });
                await prisma.user.delete({ where: { id: userId } });
            });

            return this.apiService.getSuccessResponse('User deleted successfully');
        } catch (error) {
            this.logger.error('Error deleting user:', error);
            return this.apiService.getErrorResponse();
        }
    }

}
