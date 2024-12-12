import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsOptional, IsNotEmpty, IsBoolean, isNumber } from 'class-validator';
export class CreateProductDTO {
    @ApiProperty({ description: 'Name of the product' })
    @IsString()
    @IsNotEmpty()
    name: string;

    @ApiProperty({ description: 'Weight of the product' })
    weight: number;

    @ApiProperty({ description: 'Price of the product' })
    price: number;

    @ApiProperty({ description: 'Description of the product' })
    @IsString()
    description: string;

    @ApiProperty({ description: 'Category ID of the product', required: false })
    @IsString()
    @IsNotEmpty()
    categoryId: string;

    @ApiProperty({ description: 'Is Product Hidden', required: false })
    @IsBoolean()
    @IsOptional()
    isHidden: boolean;

    @ApiProperty({ description: 'Stock of the product', required: false })
    @IsNumber()
    @IsOptional()
    stock: number;

    @ApiProperty({ description: 'Low Stock Threshold of the product', required: false })
    @IsNumber()
    @IsOptional()
    lowStockThresold: number;

    @ApiProperty({ description: 'Sale Price of the product', required: false })
    @IsNumber()
    @IsOptional()
    salePrice: number;

    @ApiProperty({ description: 'No of Sale Quantity of the product', required: false })
    @IsNumber()
    @IsOptional()
    noOfSaleQuantity: number;

    @ApiProperty({ description: 'Sale Start Date of the product', required: false })
    @IsString()
    @IsOptional()
    saleStartDate: string;

    @ApiProperty({ description: 'Sale End Date of the product', required: false })
    @IsString()
    @IsOptional()
    saleEndDate: string;
}

export class UpdateProductDTO {
    @ApiProperty({ description: 'Name of the product', required: false })
    @IsString()
    @IsOptional()
    name?: string;

    @ApiProperty({ description: 'Weight of the product', required: false })
    @IsOptional()
    weight?: number;

    @ApiProperty({ description: 'Price of the product', required: false })
    @IsOptional()
    price?: number;

    @ApiProperty({ description: 'Description of the product', required: false })
    @IsString()
    @IsOptional()
    description?: string;

    @ApiProperty({ description: 'Category ID of the product', required: false })
    @IsString()
    @IsOptional()
    categoryId?: string;


    @ApiProperty({ description: 'Is Product Hidden', required: false })
    @IsBoolean()
    @IsOptional()
    isHidden: boolean;


    @ApiProperty({ description: 'Stock of the product', required: false })
    @IsNumber()
    @IsOptional()
    stock: number;

    @ApiProperty({ description: 'Low Stock Threshold of the product', required: false })
    @IsNumber()
    @IsOptional()
    lowStockThresold: number;

    @ApiProperty({ description: 'Sale Price of the product', required: false })
    @IsNumber()
    @IsOptional()
    salePrice: number;

    @ApiProperty({ description: 'No of Sale Quantity of the product', required: false })
    @IsNumber()
    @IsOptional()
    noOfSaleQuantity: number;

    @ApiProperty({ description: 'Sale Start Date of the product', required: false })
    @IsString()
    @IsOptional()
    saleStartDate: string;

    @ApiProperty({ description: 'Sale End Date of the product', required: false })
    @IsString()
    @IsOptional()
    saleEndDate: string;
}

export class AddProductReviewDTO {
    @ApiProperty({ description: 'User ID' })
    @IsString()
    @IsNotEmpty()
    userId: string;

    @ApiProperty({ description: 'Product ID' })
    @IsString()
    @IsNotEmpty()
    productId: string;

    @ApiProperty({ description: 'Review' })
    @IsString()
    @IsOptional()
    comment: string;

    @ApiProperty({ description: 'Rating' })
    @IsNumber()
    @IsNotEmpty()
    rating: number;
}

export class UpdateProductReviewDTO {
    @ApiProperty({ description: 'User ID' })
    @IsString()
    @IsNotEmpty()
    userId: string;

    @ApiProperty({ description: 'Product ID' })
    @IsString()
    @IsNotEmpty()
    productId: string;

    @ApiProperty({ description: 'Review' })
    @IsString()
    @IsOptional()
    review: string;

    @ApiProperty({ description: 'Rating' })
    @IsNumber()
    @IsOptional()
    rating: number;
}

export class addUpdateProductImageDTO {
    @ApiProperty({ description: 'Product Id' })
    @IsString()
    @IsOptional()
    productId?: string;

    @ApiProperty({ description: 'Product Image Details' })
    @IsString()
    @IsOptional()
    extra?: string;

    @ApiProperty({
        description: 'Product Image',
        type: 'string',
        format: 'binary',
        required: false,
    })
    readonly file?: Express.Multer.File
}
