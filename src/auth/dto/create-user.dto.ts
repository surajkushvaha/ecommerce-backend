import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MinLength } from 'class-validator';

export class CreateUserDTO {
    @ApiProperty({ description: 'First Name of the user' })
    @IsString()
    @IsNotEmpty()
    fname: string;

    @ApiProperty({ description: 'Last Name of the user' })
    @IsString()
    lname?: string;

    @ApiProperty({ description: 'Email address of the user' })
    @IsString()
    @IsNotEmpty()
    email: string;

    @ApiProperty({ description: 'Password for the user' })
    @IsString()
    @MinLength(6)
    password: string;

    @ApiProperty({ description: 'User address' })
    @IsString()
    address?: string;

    @ApiProperty({ description: 'City' })
    @IsString()
    city?: string;

    @ApiProperty({ description: 'Country' })
    @IsString()
    country?: string;

    @ApiProperty({ description: 'Postal code' })
    @IsString()
    pincode?: string;
}
