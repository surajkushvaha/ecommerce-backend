import { ApiProperty } from "@nestjs/swagger";
import { OrderStatus } from "@prisma/client";
import { Type } from "class-transformer";
import { ArrayNotEmpty, IsArray, IsEnum, IsInt, IsNotEmpty, IsString, Min, ValidateNested } from "class-validator";

export class CreateUpdateOrderItemDTO {
    @ApiProperty({ description: 'Product ID of the item' })
    @IsString()
    @IsNotEmpty()
    productId: string;

    @ApiProperty({ description: 'Quantity of the item' })
    @IsInt()
    @Min(1)
    quantity: number;
}

/** Prices, the total and the status are set by the server, never by the client. */
export class CreateUpdateOrderDTO {
    @ApiProperty({ description: 'Order items', type: [CreateUpdateOrderItemDTO] })
    @IsArray()
    @ArrayNotEmpty()
    @ValidateNested({ each: true })
    @Type(() => CreateUpdateOrderItemDTO)
    items: CreateUpdateOrderItemDTO[];
}

export class OrderDTO {
    @ApiProperty({ description: 'Order ID' })
    @IsString()
    @IsNotEmpty()
    orderId: string;

    @ApiProperty({ description: 'order status', enum: OrderStatus })
    @IsEnum(OrderStatus)
    status: OrderStatus;
}
