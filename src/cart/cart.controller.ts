import { APP_CONSTANTS } from './../global/constants/app.constant';
import {
    Controller,
    Post,
    Body,
    UseGuards,
    Request,
    Get,
    Logger,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiConsumes, ApiBody, ApiHeader } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/global/guard/jwt-auth.guard';
import { RoleGuard } from 'src/global/guard/role.guard';
import { ResponseDTO } from 'src/global/interface/api.interface';
import { API_CONSTANTS } from 'src/global/constants/api.constants';
import { Roles } from 'src/global/decorators/role.decorator';
import { CartService } from './cart.service';
import { UpdateCartItemDTO } from './dto/cart.dto';

@ApiResponse({ status: 400, description: 'Bad Request' })
@ApiResponse({ status: 401, description: 'Unauthorized' })
@ApiResponse({ status: 403, description: 'Forbidden' })
@ApiResponse({ status: 500, description: 'Internal Server Error' })
@ApiTags('Cart')
@Controller(API_CONSTANTS.CART.BASE)
export class CartController {
    private readonly logger = new Logger(CartController.name);
    constructor(private readonly cartService: CartService) { }

    @ApiOperation({ summary: 'Update Cart' })
    @ApiBearerAuth()
    @Roles('user')
    @ApiHeader({ name: 'Authorization', description: 'Bearer token', required: true })
    @UseGuards(JwtAuthGuard, RoleGuard)
    @Post(API_CONSTANTS.CART.UPDATE_CART)
    async updateCartData(@Request() req, @Body() data: UpdateCartItemDTO): Promise<ResponseDTO> {
        this.logger.log('Entering update Cart data');
        return await this.cartService.updateCart(req.user.id, data.productId, data.quantity);
    }

    @ApiOperation({ summary: 'Get Cart data' })
    @ApiBearerAuth()
    @Roles('user')
    @ApiHeader({ name: 'Authorization', description: 'Bearer token', required: true })
    @UseGuards(JwtAuthGuard, RoleGuard)
    @Get(API_CONSTANTS.CART.GET_CART)
    async getCartData(@Request() req): Promise<ResponseDTO> {
        this.logger.log('Entering get Cart data');
        return await this.cartService.getCart(req.user.id);
    }

    @ApiOperation({ summary: 'Get sales by month' })
    @ApiBearerAuth()
    @Roles('user')
    @ApiHeader({ name: 'Authorization', description: 'Bearer token', required: true })
    @UseGuards(JwtAuthGuard, RoleGuard)
    @Get(API_CONSTANTS.CART.CLEAR_CART)
    async clearCartItem(@Request() req): Promise<ResponseDTO> {
        this.logger.log('Entering clear Cart data');
        return await this.cartService.clearCart(req.user.id);
    }
}