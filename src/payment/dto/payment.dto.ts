import { ApiProperty } from "@nestjs/swagger";
import { PaymentStatus } from "@prisma/client";
import { IsEnum, IsNotEmpty, IsOptional, IsString } from "class-validator";

export class CreatePaymentDTO {
    @ApiProperty({ description: 'Order ID for which the payment is made' })
    @IsString()
    @IsNotEmpty()
    orderId: string;

    @ApiProperty({
        description: 'Payment status. Only admins can set it; payments by users always start as PENDING',
        enum: PaymentStatus,
        required: false,
    })
    @IsEnum(PaymentStatus)
    @IsOptional()
    status?: PaymentStatus;
}
