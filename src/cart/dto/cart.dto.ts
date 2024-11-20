import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsOptional, IsString } from "class-validator";

export class CreateCartDTO {
    @ApiProperty({ description: 'User ID who owns the cart' })
    @IsString()
    @IsNotEmpty()
    userId: string;
}

export class UpdateCartDTO {
    @ApiProperty({ description: 'User ID who owns the cart', required: false })
    @IsString()
    @IsOptional()
    userId?: string;
}

export class CreateCartItemDTO {
    @ApiProperty({ description: 'Product ID of the item in the cart' })
    @IsString()
    @IsNotEmpty()
    productId: string;

    @ApiProperty({ description: 'Quantity of the product in the cart' })
    quantity: number;

    @ApiProperty({ description: 'Price of the product in the cart' })
    price: number;

    @ApiProperty({ description: 'Cart ID to which this item belongs' })
    @IsString()
    @IsNotEmpty()
    cartId: string;
}

export class UpdateCartItemDTO {
    @ApiProperty({ description: 'Product ID of the item in the cart', required: false })
    @IsString()
    @IsOptional()
    productId?: string;

    @ApiProperty({ description: 'Quantity of the product in the cart', required: false })
    quantity?: number;

    @ApiProperty({ description: 'Price of the product in the cart', required: false })
    price?: number;

    @ApiProperty({ description: 'Cart ID to which this item belongs', required: false })
    @IsString()
    @IsOptional()
    cartId?: string;
}
