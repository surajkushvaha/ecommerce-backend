import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, MinLength } from 'class-validator';

export class ResetPasswordDTO {
    @ApiProperty({ description: 'Password reset token' })
    @IsString()
    @IsNotEmpty()
    token: string;

    @ApiProperty({ description: 'New password for the user' })
    @IsString()
    @MinLength(6)
    newPassword: string;
}
