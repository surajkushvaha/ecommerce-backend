import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MinLength } from 'class-validator';

export class UserDTO {
    @ApiProperty({ description: 'User ID' })
    @IsString()
    @IsNotEmpty()
    id: string;

    @ApiProperty({ description: 'User role' })
    @IsString()
    @IsNotEmpty()
    role: string;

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

    @ApiProperty({ description: 'User created at' })
    createdAt: Date;
}
