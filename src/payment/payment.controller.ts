import { APP_CONSTANTS } from '../global/constants/app.constant';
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
    Logger,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { JwtAuthGuard } from '../global/guard/jwt-auth.guard';
import { RoleGuard } from '../global/guard/role.guard';
import { ResponseDTO } from '../global/interface/api.interface';
import { API_CONSTANTS } from '../global/constants/api.constants';
import { Roles } from '../global/decorators/role.decorator';
import { PaymentService } from './payment.service';
import { CreatePaymentDTO } from './dto/payment.dto';

@ApiResponse({ status: 400, description: 'Bad Request' })
@ApiResponse({ status: 401, description: 'Unauthorized' })
@ApiResponse({ status: 403, description: 'Forbidden' })
@ApiResponse({ status: 500, description: 'Internal Server Error' })
@ApiTags('Payment')
@Controller(API_CONSTANTS.PAYMENT.BASE)
export class PaymentController {
    private readonly logger = new Logger(PaymentController.name);
    constructor(private readonly paymentService: PaymentService) { }

    @ApiOperation({ summary: 'Create a new payment' })
    @ApiBearerAuth()
    @Roles('user', 'admin')
    @UseGuards(JwtAuthGuard, RoleGuard)
    @UsePipes(new ValidationPipe({ transform: true }))
    @Post(API_CONSTANTS.PAYMENT.CREATE_PAYMENT)
    @HttpCode(HttpStatus.CREATED)
    @ApiResponse({ status: 201, description: 'Payment Updated successfully' })
    createPayment(@Body() paymentDto: CreatePaymentDTO, @Request() req): Promise<ResponseDTO> {
        this.logger.log('Entering createPayment');
        return this.paymentService.createPayment(req.user, paymentDto);
    }

    @ApiOperation({ summary: 'Get all payments by order id' })
    @ApiBearerAuth()
    @Roles('user', 'admin')
    @UseGuards(JwtAuthGuard, RoleGuard)
    @UsePipes(new ValidationPipe({ transform: true }))
    @Get(API_CONSTANTS.PAYMENT.GET_PAYMENT_BY_ORDERID)
    @HttpCode(HttpStatus.OK)
    @ApiResponse({ status: 200, description: 'Payment Updated successfully' })
    getPaymentsByOrderId(@Request() req, @Param('orderId') orderId: string): Promise<ResponseDTO> {
        this.logger.log('Entering getPaymentsByOrderId');
        return this.paymentService.getPaymentsByOrderId(req.user, orderId);
    }
}
