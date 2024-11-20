import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsOptional, IsString } from "class-validator";

export class CreateReviewDTO {
    @ApiProperty({ description: 'User ID who wrote the review' })
    @IsString()
    @IsNotEmpty()
    userId: string;

    @ApiProperty({ description: 'Product ID being reviewed' })
    @IsString()
    @IsNotEmpty()
    productId: string;

    @ApiProperty({ description: 'Rating given to the product (1-5)' })
    rating: number;

    @ApiProperty({ description: 'Text content of the review' })
    @IsString()
    @IsOptional()
    reviewText?: string;
}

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
