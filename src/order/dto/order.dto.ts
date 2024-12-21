import { ApiProperty } from "@nestjs/swagger";
import { OrderStatus } from "@prisma/client";
import { IsNotEmpty, IsString } from "class-validator";

export class CreateUpdateOrderDTO {
    @ApiProperty({ description: 'Total amount of the order' })
    totalAmount: number;

    @ApiProperty({ description: 'Order status' })
    @IsString()
    @IsNotEmpty()
    status: OrderStatus;

    @ApiProperty({ description: 'Order items' })
    items: CreateUpdateOrderItemDTO[];
}
export class CreateUpdateOrderItemDTO {
    @ApiProperty({ description: 'Product ID of the item' })
    @IsString()
    @IsNotEmpty()
    productId: string;

    @ApiProperty({ description: 'Quantity of the item' })
    quantity: number;

    @ApiProperty({ description: 'Price of the item' })
    price: number;
}

export class OrderDTO {
    @ApiProperty({ description: 'Order ID' })
    orderId: string;

    @ApiProperty({ description: 'order status' })
    status: OrderStatus;
}