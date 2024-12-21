import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsOptional, IsString } from "class-validator";

export class UpdateCartItemDTO {
    @ApiProperty({ description: 'Product ID of the item in the cart', required: false })
    @IsString()
    @IsOptional()
    productId?: string;

    @ApiProperty({ description: 'Quantity of the product in the cart', required: false })
    quantity?: number;
}
