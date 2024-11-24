import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsNotEmpty } from 'class-validator';

export class CreateCategoryDTO {
    @ApiProperty({ description: 'Name of the category' })
    @IsString()
    @IsNotEmpty()
    name: string;

    @ApiProperty({ description: 'Description of the category', required: false })
    @IsString()
    @IsOptional()
    description?: string;

    @ApiProperty({ description: 'Whether the category is hidden', required: false })
    @IsString()
    @IsOptional()
    isHidden: boolean;

    @ApiProperty({ description: 'Parent Category ID (if it is a subcategory)', required: false })
    @IsString()
    @IsOptional()
    parentId?: string;


    @ApiProperty({ description: 'Subcategories of the category', required: true })
    @IsString()
    @IsOptional()
    children?: CreateCategoryDTO[];
}

export class UpdateCategoryDTO {
    @ApiProperty({ description: 'ID of the category' })
    @IsString()
    @IsNotEmpty()
    id: string;
    
    @ApiProperty({ description: 'Name of the category', required: false })
    @IsString()
    @IsOptional()
    name?: string;

    @ApiProperty({ description: 'Description of the category', required: false })
    @IsString()
    @IsOptional()
    description?: string;

    @ApiProperty({ description: 'Whether the category is hidden', required: false })
    @IsString()
    @IsOptional()
    isHidden?: boolean;

    @ApiProperty({ description: 'Parent Category ID (if it is a subcategory)', required: false })
    @IsString()
    @IsOptional()
    parentId?: string;

    @ApiProperty({ description: 'Subcategories of the category', required: true })
    @IsString()
    @IsOptional()
    children: UpdateCategoryDTO[];
}