import { APP_CONSTANTS } from './../global/constants/app.constant';
import {
    Controller,
    Post,
    Body,
    UseGuards,
    UsePipes,
    ValidationPipe,
    Request,
    HttpCode,
    HttpStatus,
    Get,
    Param,
    Delete,
    Patch,
    Query,
    UseInterceptors,
    Logger,
    UploadedFile,
    ParseFilePipeBuilder,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiConsumes, ApiBody, ApiHeader } from '@nestjs/swagger';
import { JwtAuthGuard } from '../global/guard/jwt-auth.guard';
import { RoleGuard } from '../global/guard/role.guard';
import { ResponseDTO } from '../global/interface/api.interface';
import { API_CONSTANTS } from '../global/constants/api.constants';
import { Roles } from '../global/decorators/role.decorator';
import { CreateUpdateOrderDTO, OrderDTO } from './dto/order.dto';
import { OrderService } from './order.service';
import { OrderStatus } from '@prisma/client';

@ApiResponse({ status: 400, description: 'Bad Request' })
@ApiResponse({ status: 401, description: 'Unauthorized' })
@ApiResponse({ status: 403, description: 'Forbidden' })
@ApiResponse({ status: 500, description: 'Internal Server Error' })
@ApiTags('Order')
@Controller(API_CONSTANTS.ORDER.BASE)
export class OrderController {
    private readonly logger = new Logger(OrderController.name);
    constructor(private readonly orderService: OrderService) { }
    @ApiOperation({ summary: 'Create a new order' })
    @UseGuards(JwtAuthGuard, RoleGuard)
    @ApiBearerAuth()
    @Roles('user')
    @ApiHeader({ name: 'Authorization', description: 'Bearer token', required: true })
    @UsePipes(new ValidationPipe({ transform: true }))
    @Post(API_CONSTANTS.ORDER.CREATE_ORDER)

    async createOrder(@Request() req, @Body() body: CreateUpdateOrderDTO): Promise<ResponseDTO> {
        this.logger.log('Entering createOrder');
        return await this.orderService.createOrder(req.user.id, body);
    }

    @ApiOperation({ summary: 'Get all orders For Admin' })
    @UseGuards(JwtAuthGuard, RoleGuard)
    @ApiBearerAuth()
    @Roles('admin')
    @ApiHeader({ name: 'Authorization', description: 'Bearer token', required: true })
    @Get(API_CONSTANTS.ORDER.GET_ALL_ORDERS)
    async getAllOrders(): Promise<ResponseDTO> {
        this.logger.log('Entering getAllOrders');
        return await this.orderService.getAllOrders();
    }

    @ApiOperation({ summary: 'Get order by id' })
    @UseGuards(JwtAuthGuard, RoleGuard)
    @ApiBearerAuth()
    @Roles('admin')
    @ApiHeader({ name: 'Authorization', description: 'Bearer token', required: true })
    @Get(API_CONSTANTS.ORDER.GET_ORDER_BY_ID)
    async getOrderById(@Param('orderId') orderId: string): Promise<ResponseDTO> {
        this.logger.log('Entering getOrderById');
        return await this.orderService.getOrderById(orderId);
    }

    @ApiOperation({ summary: 'Update order by id give stauts in body  "PENDING" | "COMPLETED" | "CANCELED"' })
    @UseGuards(JwtAuthGuard, RoleGuard)
    @ApiBearerAuth()
    @Roles('user', 'admin')
    @ApiHeader({ name: 'Authorization', description: 'Bearer token', required: true })
    @UsePipes(new ValidationPipe({ transform: true }))
    @Patch(API_CONSTANTS.ORDER.UPDATE_ORDER)
    async updateOrderStatus(@Request() req, @Body() order: OrderDTO): Promise<ResponseDTO> {
        this.logger.log('Entering updateOrderStatus');
        return await this.orderService.updateOrderStatus(req.user, order.orderId, order.status);
    }

    @ApiOperation({ summary: 'Get order history For User' })
    @UseGuards(JwtAuthGuard, RoleGuard)
    @ApiBearerAuth()
    @Roles('user')
    @ApiHeader({ name: 'Authorization', description: 'Bearer token', required: true })
    @UseGuards(JwtAuthGuard)
    @Get(API_CONSTANTS.ORDER.GET_ORDERS_HISTORY)
    async getOrderHistory(@Request() req): Promise<ResponseDTO> {
        this.logger.log('Entering getOrderHistory');
        return await this.orderService.getOrderHistory(req.user.id);
    }

    @ApiOperation({ summary: 'Get Order by User Id' })
    @UseGuards(JwtAuthGuard, RoleGuard)
    @ApiBearerAuth()
    @Roles('admin')
    @ApiHeader({ name: 'Authorization', description: 'Bearer token', required: true })
    @Get(API_CONSTANTS.ORDER.GET_ORDERS_BY_USERID)
    async getOrderByUserId(@Query('userId') userId: string): Promise<ResponseDTO> {
        this.logger.log('Entering getOrderByUserId');
        return await this.orderService.getOrdersByUserId(userId);
    }

    @ApiOperation({ summary: 'Search Orders' })
    @UseGuards(JwtAuthGuard, RoleGuard)
    @ApiBearerAuth()
    @Roles('admin')
    @ApiHeader({ name: 'Authorization', description: 'Bearer token', required: true })
    @Get(API_CONSTANTS.ORDER.SEARCH_ORDER)
    async searchOrders(@Query('search') search: string): Promise<ResponseDTO> {
        this.logger.log('Entering searchOrders');
        return await this.orderService.searchOrders(search);
    }
}