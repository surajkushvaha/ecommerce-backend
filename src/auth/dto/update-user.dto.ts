import { ApiProperty } from "@nestjs/swagger";
import { IsEmail, IsOptional, IsString, MinLength } from "class-validator";

export class UpdateUserDTO {
    @ApiProperty({ description: 'First Name of the user', required: false })
    @IsString()
    @IsOptional()
    fname?: string;

    @ApiProperty({ description: 'Last Name of the user', required: false })
    @IsString()
    @IsOptional()
    lname?: string;

    @ApiProperty({ description: 'Email address of the user', required: false })
    @IsString()
    @IsOptional()
    @IsEmail()
    email?: string;

    @ApiProperty({ description: 'Password for the user', required: false })
    @IsString()
    @IsOptional()
    @MinLength(6)
    password?: string;

    @ApiProperty({ description: 'User address', required: false })
    @IsString()
    @IsOptional()
    address?: string;

    @ApiProperty({ description: 'City', required: false })
    @IsString()
    @IsOptional()
    city?: string;

    @ApiProperty({ description: 'Country', required: false })
    @IsString()
    @IsOptional()
    country?: string;

    @ApiProperty({ description: 'Postal code', required: false })
    @IsString()
    @IsOptional()
    pincode?: string;
}
