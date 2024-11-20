import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";

export class CreateOrderDTO {
    @ApiProperty({ description: 'User ID who placed the order' })
    @IsString()
    @IsNotEmpty()
    userId: string;

    @ApiProperty({ description: 'Total amount of the order' })
    totalAmount: number;

    @ApiProperty({ description: 'Order status' })
    @IsString()
    @IsNotEmpty()
    status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'CANCELLED';

    @ApiProperty({ description: 'Order items' })
    items: CreateOrderItemDTO[];
}
export class CreateOrderItemDTO {
    @ApiProperty({ description: 'Product ID of the item' })
    @IsString()
    @IsNotEmpty()
    productId: string;

    @ApiProperty({ description: 'Quantity of the item' })
    quantity: number;

    @ApiProperty({ description: 'Price of the item' })
    price: number;
}
