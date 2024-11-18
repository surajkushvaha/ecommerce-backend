import { Controller, Post, Request, UseGuards, Get, Body, UsePipes, ValidationPipe } from '@nestjs/common';
import { AuthService } from './auth.service';
import { ApiBearerAuth, ApiBody, ApiHeader, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { UserAuth } from './dto/userAuth.dto';
import { JwtAuthGuard } from 'src/global/guard/jwt-auth.guard';
import { ResponseDTO } from 'src/global/interface/api.interface';
import { CreateUserDTO } from './dto/create-user.dto';
import { ResetPasswordDTO } from './dto/reset-password.dto';
import { ForgotPasswordDTO } from './dto/forgot-password.dto';
import { CheckAvailabilityDTO } from './dto/check-availability.dto';

@ApiResponse({ status: 200, description: 'Success' })
@ApiResponse({ status: 400, description: 'Bad Request' })
@ApiResponse({ status: 401, description: 'Unauthorized' })
@ApiResponse({ status: 404, description: 'Not Found' })
@ApiResponse({ status: 500, description: 'Internal Server Error' })
@ApiResponse({ status: 201, description: 'Success Done' })
@Controller('auth')
export class AuthController {
    constructor(private authService: AuthService) { }

    @ApiOperation({ summary: 'Login' })
    @ApiTags('Auth')
    @UsePipes(new ValidationPipe())
    @Post('login')
    async login(@Body() userAuth: UserAuth): Promise<ResponseDTO> {
        return this.authService.login(userAuth);
    }

    // @ApiOperation({ summary: 'Refresh The Token' })
    // @ApiBearerAuth()
    // @ApiTags('Auth')
    // @ApiHeader({ name: 'Authorization', description: 'Bearer token', required: true })
    // @UseGuards(JwtAuthGuard)
    // @UsePipes(new ValidationPipe())
    // @Get('refresh')
    // async refresh(@Request() req): Promise<ResponseDTO> {
    //     return this.authService.refreshToken(req.headers.authorization.split(' ')[1]);
    // }

    @ApiOperation({ summary: 'Verify The Token' })
    @ApiTags('Auth')
    @ApiHeader({ name: 'Authorization', description: 'Bearer token', required: true })
    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard)
    @UsePipes(new ValidationPipe())
    @Get('verify-token')
    async verifyToken(@Request() req): Promise<ResponseDTO> {
        return this.authService.verifyUserToken(req.headers.authorization.split(' ')[1]);
    }


    @ApiOperation({ summary: 'Create a new user' })
    @ApiTags('Auth')
    @ApiBody({ type: CreateUserDTO })
    @UsePipes(new ValidationPipe())
    @Post('signup')
    async createUser(@Body() createUserDTO: CreateUserDTO): Promise<ResponseDTO> {
        return await this.authService.createUser(createUserDTO);
    }

    @ApiOperation({ summary: 'Check Email availability' })
    @ApiTags('Auth')
    @ApiBody({ type: CheckAvailabilityDTO })
    @UsePipes(new ValidationPipe())
    @Post('check-availability')
    async checkAvailability(@Body() checkAvailabilityDTO: CheckAvailabilityDTO): Promise<ResponseDTO> {
        return await this.authService.checkUserAvailability(checkAvailabilityDTO);
    }

    @ApiOperation({ summary: 'Send Password Reset Link' })
    @ApiTags('Auth')
    @ApiBody({ type: ForgotPasswordDTO })
    @UsePipes(new ValidationPipe())
    @Post('forgot-password')
    async sendPasswordResetLink(@Body() forgotPasswordDTO: ForgotPasswordDTO): Promise<ResponseDTO> {
        return await this.authService.sendPasswordResetLink(forgotPasswordDTO.email);
    }

    @ApiOperation({ summary: 'Reset Password' })
    @ApiTags('Auth')
    @ApiBody({ type: ResetPasswordDTO })
    @UsePipes(new ValidationPipe())
    @Post('reset-password')
    async resetPassword(@Body() resetPasswordDTO: ResetPasswordDTO): Promise<ResponseDTO> {
        return await this.authService.resetPassword({
            token: resetPasswordDTO.token,
            newPassword: resetPasswordDTO.newPassword,
        });
    }

    @ApiOperation({ summary: 'Logout' })
    @ApiBearerAuth()
    @ApiTags('Auth')
    @ApiHeader({ name: 'Authorization', description: 'Bearer token', required: true })
    @UseGuards(JwtAuthGuard)
    @UsePipes(new ValidationPipe())
    @Get('logout')
    async logout(@Request() req): Promise<ResponseDTO> {
        console.log(req.headers)
        return await this.authService.logout(req.headers.authorization.split(' ')[1]);
    }
}