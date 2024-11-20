import { ApiProperty } from "@nestjs/swagger";
import { IsOptional, IsString } from "class-validator";

export class UpdateReviewDTO {
    @ApiProperty({ description: 'User ID who wrote the review', required: false })
    @IsString()
    @IsOptional()
    userId?: string;

    @ApiProperty({ description: 'Product ID being reviewed', required: false })
    @IsString()
    @IsOptional()
    productId?: string;

    @ApiProperty({ description: 'Rating given to the product (1-5)', required: false })
    rating?: number;

    @ApiProperty({ description: 'Text content of the review', required: false })
    @IsString()
    @IsOptional()
    reviewText?: string;
}
export class UpdatePaymentDTO {
    @ApiProperty({ description: 'Order ID for which the payment is made', required: false })
    @IsString()
    @IsOptional()
    orderId?: string;

    @ApiProperty({ description: 'Amount paid for the order', required: false })
    amount?: number;

    @ApiProperty({ description: 'Payment method used for the transaction', required: false })
    @IsString()
    @IsOptional()
    paymentMethod?: 'CREDIT_CARD' | 'DEBIT_CARD' | 'PAYPAL' | 'COD';

    @ApiProperty({ description: 'Payment status', required: false })
    @IsString()
    @IsOptional()
    status?: 'PENDING' | 'COMPLETED' | 'FAILED';
}
