import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsOptional, IsString, MinLength } from 'class-validator';

export class CreateUserDTO {
    @ApiProperty({ description: 'First Name of the user' })
    @IsString()
    @IsNotEmpty()
    fname: string;

    @ApiProperty({ description: 'Last Name of the user' })
    @IsString()
    @IsOptional()
    lname?: string;

    @ApiProperty({ description: 'Email address of the user' })
    @IsString()
    @IsNotEmpty()
    @IsEmail()
    email: string;

    @ApiProperty({ description: 'Password for the user' })
    @IsString()
    @MinLength(6)
    password: string;

    @ApiProperty({ description: 'User address' })
    @IsString()
    @IsOptional()
    address?: string;

    @ApiProperty({ description: 'City' })
    @IsString()
    @IsOptional()
    city?: string;

    @ApiProperty({ description: 'Country' })
    @IsString()
    @IsOptional()
    country?: string;

    @ApiProperty({ description: 'Postal code' })
    @IsString()
    @IsOptional()
    pincode?: string;
}
