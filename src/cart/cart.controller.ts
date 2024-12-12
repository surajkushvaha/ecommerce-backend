import { APP_CONSTANTS } from './../global/constants/app.constant';
import {
    Controller,
    Post,
    Body,
    UseGuards,
    UsePipes,
    ValidationPipe,
    Request,
    HttpCode,
    HttpStatus,
    Get,
    Param,
    Delete,
    Patch,
    Query,
    UseInterceptors,
    Logger,
    UploadedFile,
    ParseFilePipeBuilder,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/global/guard/jwt-auth.guard';
import { RoleGuard } from 'src/global/guard/role.guard';
import { ResponseDTO } from 'src/global/interface/api.interface';
import { API_CONSTANTS } from 'src/global/constants/api.constants';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { Roles } from 'src/global/decorators/role.decorator';
import { FileSizeValidationPipe } from 'src/global/pipes/fileSizeValidationPipe.pipe';
import { FileTypeValidatorPipe } from 'src/global/pipes/fileTyprValidationPipe.pipe';

@ApiResponse({ status: 400, description: 'Bad Request' })
@ApiResponse({ status: 401, description: 'Unauthorized' })
@ApiResponse({ status: 403, description: 'Forbidden' })
@ApiResponse({ status: 500, description: 'Internal Server Error' })
@ApiTags('Cart')
@Controller(API_CONSTANTS.CART.BASE)
export class CartController {}