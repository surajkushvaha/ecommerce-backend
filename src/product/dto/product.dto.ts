import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsString, IsNumber, IsOptional, IsNotEmpty } from 'class-validator';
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
    @IsOptional()
    categoryId: string;

    @ApiProperty({
        type: 'string',
        format: 'binary',
        description: 'Product Images',
        isArray: true,
        required: false,
    })
    @IsOptional()
    readonly images?: Express.Multer.File[];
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

    @ApiProperty({
        type: 'string',
        format: 'binary',
        description: 'Product Images',
        isArray: true,
        required: false,
    })
    @IsOptional()
    readonly images?: Express.Multer.File[];
}
