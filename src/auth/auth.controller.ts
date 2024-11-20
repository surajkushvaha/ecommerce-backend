import { Controller, Post, Request, UseGuards, Get, Body, UsePipes, ValidationPipe, Logger } from '@nestjs/common';
import { AuthService } from './auth.service';
import { ApiBearerAuth, ApiBody, ApiHeader, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { UserAuth } from './dto/userAuth.dto';
import { JwtAuthGuard } from 'src/global/guard/jwt-auth.guard';
import { ResponseDTO } from 'src/global/interface/api.interface';
import { CreateUserDTO } from './dto/create-user.dto';
import { ResetPasswordDTO } from './dto/reset-password.dto';
import { ForgotPasswordDTO } from './dto/forgot-password.dto';
import { CheckAvailabilityDTO } from './dto/check-availability.dto';
import { API_CONSTANTS } from 'src/global/constants/api.constants';

@ApiResponse({ status: 200, description: 'Success' })
@ApiResponse({ status: 400, description: 'Bad Request' })
@ApiResponse({ status: 401, description: 'Unauthorized' })
@ApiResponse({ status: 404, description: 'Not Found' })
@ApiResponse({ status: 500, description: 'Internal Server Error' })
@ApiResponse({ status: 201, description: 'Success Done' })
@ApiTags('Auth')
@UsePipes(new ValidationPipe())
@Controller('auth')
export class AuthController {
    logger = new Logger(AuthController.name);
    constructor(private authService: AuthService) { }

    @ApiOperation({ summary: 'Login' })
    @ApiBody({ type: UserAuth })
    @UsePipes(new ValidationPipe({ transform: true }))
    @Post(API_CONSTANTS.AUTH.LOGIN)
    async login(@Body() userAuth: UserAuth): Promise<ResponseDTO> {
        this.logger.log('Entering login');
        return this.authService.login(userAuth);
    }

    @ApiOperation({ summary: 'Verify The Token' })
    @ApiHeader({ name: 'Authorization', description: 'Bearer token', required: true })
    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard)
    @Get(API_CONSTANTS.AUTH.VERIFY_TOKEN)
    async verifyToken(@Request() req): Promise<ResponseDTO> {
        this.logger.log('Entering verifyToken');
        return this.authService.verifyUserToken(req.headers.authorization.split(' ')[1]);
    }


    @ApiOperation({ summary: 'Create a new user' })
    @ApiBody({ type: CreateUserDTO })
    @UsePipes(new ValidationPipe({ transform: true }))
    @Post(API_CONSTANTS.AUTH.CREATE_USER)
    async createUser(@Body() createUserDTO: CreateUserDTO): Promise<ResponseDTO> {
        this.logger.log('Entering createUser');
        return await this.authService.createUser(createUserDTO);
    }

    @ApiOperation({ summary: 'Check Email availability' })
    @ApiBody({ type: CheckAvailabilityDTO })
    @UsePipes(new ValidationPipe({ transform: true }))
    @Post(API_CONSTANTS.AUTH.CHECK_AVAILABILITY)
    async checkAvailability(@Body() checkAvailabilityDTO: CheckAvailabilityDTO): Promise<ResponseDTO> {
        this.logger.log('Entering checkAvailability');
        return await this.authService.checkUserAvailability(checkAvailabilityDTO);
    }

    @ApiOperation({ summary: 'Send Password Reset Link' })
    @ApiBody({ type: ForgotPasswordDTO })
    @UsePipes(new ValidationPipe({ transform: true }))
    @Post(API_CONSTANTS.AUTH.FORGOT_PASSWORD)
    async sendPasswordResetLink(@Body() forgotPasswordDTO: ForgotPasswordDTO): Promise<ResponseDTO> {
        this.logger.log('Entering sendPasswordResetLink aka Forgot Password');
        return await this.authService.sendPasswordResetLink(forgotPasswordDTO.email);
    }

    @ApiOperation({ summary: 'Reset Password' })
    @ApiBody({ type: ResetPasswordDTO })
    @UsePipes(new ValidationPipe({ transform: true }))
    @Post(API_CONSTANTS.AUTH.RESET_PASSWORD)
    async resetPassword(@Body() resetPasswordDTO: ResetPasswordDTO): Promise<ResponseDTO> {
        this.logger.log('Entering resetPassword');
        return await this.authService.resetPassword({
            token: resetPasswordDTO.token,
            newPassword: resetPasswordDTO.newPassword,
        });
    }

    @ApiOperation({ summary: 'Logout' })
    @ApiBearerAuth()
    @ApiHeader({ name: 'Authorization', description: 'Bearer token', required: true })
    @UseGuards(JwtAuthGuard)
    @Get(API_CONSTANTS.AUTH.LOGOUT)
    async logout(@Request() req): Promise<ResponseDTO> {
        this.logger.log('Entering logout');
        return await this.authService.logout(req.headers.authorization.split(' ')[1]);
    }
}