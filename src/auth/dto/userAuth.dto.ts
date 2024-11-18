import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class UserAuth {

    @ApiProperty({ description: 'Email address of the user' })
    @IsNotEmpty()
    @IsEmail()
    email: string;

    @ApiProperty({ description: 'Password for the user' })
    @IsNotEmpty()
    @IsString()
    password: string;


    @ApiProperty({ description: 'Remember me checked?' })
    @IsBoolean()
    remember: boolean;
}
