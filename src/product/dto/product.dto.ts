import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsString, IsNumber, IsOptional, IsNotEmpty } from 'class-validator';
export class ProductDTO {
    @ApiProperty({ description: 'Product Name' })
    @IsString()
    readonly name: string;

    @ApiProperty({ description: 'Product Description' })
    @IsString()
    readonly description: string;

    @ApiProperty({ description: 'Product Price' })
    @IsNumber()
    @Type(() => Number)
    readonly price: number;

    @ApiProperty({ description: 'Product Weight in grams' })
    @IsNumber()
    @Type(() => Number)
    readonly weight: number;

    @ApiProperty({ description: 'Product Category' })
    @IsOptional()
    readonly categoryId: string;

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

