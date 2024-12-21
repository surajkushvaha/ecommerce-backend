import { ApiProperty } from "@nestjs/swagger";
import { OrderStatus } from "@prisma/client";
import { IsOptional, IsString } from "class-validator";


export class CreatePaymentDTO {
    @ApiProperty({ description: 'Order ID for which the payment is made', required: false })
    @IsString()
    @IsOptional()
    orderId: string;

    @ApiProperty({ description: 'Amount paid for the order', required: false })
    amount: number;

    // @ApiProperty({ description: 'Payment method used for the transaction', required: false })
    // @IsString()
    // @IsOptional()
    // paymentMethod?: 'CREDIT_CARD' | 'DEBIT_CARD' | 'PAYPAL' | 'COD';

    @ApiProperty({ description: 'Payment status', required: false })
    @IsString()
    @IsOptional()
    status: "PENDING" | "SUCCESS" | "FAILED";
}
