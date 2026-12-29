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
import { JwtAuthGuard } from '../global/guard/jwt-auth.guard';
import { RoleGuard } from '../global/guard/role.guard';
import { ResponseDTO } from '../global/interface/api.interface';
import { API_CONSTANTS } from '../global/constants/api.constants';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { ProductService } from './product.service';
import { Roles } from '../global/decorators/role.decorator';
import { AddProductReviewDTO, addUpdateProductImageDTO, CreateProductDTO, UpdateProductDTO, UpdateProductReviewDTO } from './dto/product.dto';
import { FileSizeValidationPipe } from '../global/pipes/fileSizeValidationPipe.pipe';
import { FileTypeValidatorPipe } from '../global/pipes/fileTyprValidationPipe.pipe';

@ApiResponse({ status: 400, description: 'Bad Request' })
@ApiResponse({ status: 401, description: 'Unauthorized' })
@ApiResponse({ status: 403, description: 'Forbidden' })
@ApiResponse({ status: 500, description: 'Internal Server Error' })
@ApiTags('Product')
@Controller(API_CONSTANTS.PRODUCT.BASE)
export class ProductController {
    private readonly logger = new Logger(ProductController.name);
    constructor(private readonly productService: ProductService) { }

    @ApiOperation({ summary: 'Create a new product' })
    @ApiBearerAuth()
    @Roles('admin')
    @UseGuards(JwtAuthGuard, RoleGuard)
    @UsePipes(new ValidationPipe({ transform: true }))
    @Post(API_CONSTANTS.PRODUCT.CREATE_PRODUCT)
    @HttpCode(HttpStatus.CREATED)
    @ApiResponse({ status: 201, description: 'Product created successfully' })
    async createProduct(
        @Body() createProductDTO: CreateProductDTO
    ): Promise<ResponseDTO> {
        this.logger.log('Entering createProduct');
        return await this.productService.createProduct(createProductDTO);
    }


    @ApiOperation({ summary: 'Add/Update product images' })
    @ApiBearerAuth()
    @Roles('admin')
    @UseGuards(JwtAuthGuard, RoleGuard)
    @UsePipes(new ValidationPipe({ transform: true }))
    @ApiConsumes('multipart/form-data')
    @UseInterceptors(FileInterceptor('file'))
    @Post(API_CONSTANTS.PRODUCT.PRODUCT_IMAGE)
    @HttpCode(HttpStatus.CREATED)
    @ApiResponse({ status: 201, description: 'Product image added successfully' })
    async addProductImage(
        @Body() body: addUpdateProductImageDTO,
        @UploadedFile(
            new ParseFilePipeBuilder()
                .addValidator(
                    new FileTypeValidatorPipe({
                        fileType: APP_CONSTANTS.VALID_UPLOADS_MIME_TYPES,
                    }),
                )
                .addMaxSizeValidator({ maxSize: APP_CONSTANTS.MAX_PROFILE_PICTURE_SIZE_IN_BYTES })
                .build({ errorHttpStatusCode: HttpStatus.UNPROCESSABLE_ENTITY }),
        ) file: Express.Multer.File
    ): Promise<ResponseDTO> {
        this.logger.log('Entering addProductImage');
        return await this.productService.saveImages(file, body);
    }

    @ApiOperation({ summary: 'delete product image' })
    @ApiBearerAuth()
    @Roles('admin')
    @UseGuards(JwtAuthGuard, RoleGuard)
    @Delete(API_CONSTANTS.PRODUCT.DELETE_PRODUCT_IMAGE)
    @HttpCode(HttpStatus.OK)
    @ApiResponse({ status: 200, description: 'Product image deleted successfully' })
    async deleteProductImage(@Param('id') id: string): Promise<ResponseDTO> {
        return this.productService.deleteImage(id);
    }

    @ApiOperation({ summary: 'Get all products' })
    @Get(API_CONSTANTS.PRODUCT.GET_ALL_PRODUCTS)
    async getAllProducts(): Promise<ResponseDTO> {
        this.logger.log('Entering getAllProducts');
        return await this.productService.getAllProducts();
    }


    @ApiOperation({ summary: 'Update a product by ID' })
    @ApiBearerAuth()
    @Roles('admin')
    @UseGuards(JwtAuthGuard, RoleGuard)
    @UsePipes(new ValidationPipe({ transform: true }))
    @Patch(API_CONSTANTS.PRODUCT.UPDATE_PRODUCT)
    @ApiResponse({ status: 200, description: 'Product updated successfully' })
    @ApiResponse({ status: 404, description: 'Product Not Found' })
    async updateProduct(
        @Param('id') id: string,
        @Body() updateProductDTO: UpdateProductDTO
    ): Promise<ResponseDTO> {
        this.logger.log('Entering updateProduct');
        return await this.productService.updateProduct(id, updateProductDTO);
    }

    @ApiOperation({ summary: 'Delete a product by ID' })
    @ApiBearerAuth()
    @Roles('admin')
    @UseGuards(JwtAuthGuard, RoleGuard)
    @Delete(API_CONSTANTS.PRODUCT.DELETE_PRODUCT)
    @ApiResponse({ status: 200, description: 'Product deleted successfully' })
    @ApiResponse({ status: 404, description: 'Product Not Found' })
    async deleteProduct(@Param('id') id: string): Promise<ResponseDTO> {
        this.logger.log('Entering deleteProduct');
        return await this.productService.deleteProduct(id);
    }

    @ApiOperation({ summary: "add product review" })
    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard, RoleGuard)
    @Roles('user')
    @Post(API_CONSTANTS.PRODUCT.ADD_PRODUCT_REVIEW)
    @UsePipes(new ValidationPipe({ transform: true }))
    @HttpCode(HttpStatus.CREATED)
    @ApiResponse({ status: 201, description: 'Product review added successfully' })
    @ApiResponse({ status: 404, description: 'Product Not Found' })
    async addProductReview(@Request() req, @Body() addProductReviewDTO: AddProductReviewDTO): Promise<ResponseDTO> {
        this.logger.log('Entering addProductReview');
        return await this.productService.addProductReview(req.user.id, addProductReviewDTO);
    }

    @ApiOperation({ summary: "update product review" })
    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard, RoleGuard)
    @Roles('user')
    @Patch(API_CONSTANTS.PRODUCT.UPDATE_PRODUCT_REVIEW)
    @UsePipes(new ValidationPipe({ transform: true }))
    @HttpCode(HttpStatus.CREATED)
    @ApiResponse({ status: 201, description: 'Product review updated successfully' })
    @ApiResponse({ status: 404, description: 'Product Not Found' })
    async updateProductReview(@Request() req, @Param('id') id: string, @Body() updateProductReviewDTO: UpdateProductReviewDTO): Promise<ResponseDTO> {
        this.logger.log('Entering updateProductReview');
        return await this.productService.updateProductReview(req.user.id, id, updateProductReviewDTO);
    }


    @ApiOperation({ summary: "delete product review" })
    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard, RoleGuard)
    @Roles('user')
    @Delete(API_CONSTANTS.PRODUCT.REMOVE_PRODUCT_REVIEW)
    @HttpCode(HttpStatus.CREATED)
    @ApiResponse({ status: 201, description: 'Product review deleted successfully' })
    @ApiResponse({ status: 404, description: 'Product Not Found' })
    async deleteProductReview(@Request() req, @Param('id') id: string): Promise<ResponseDTO> {
        this.logger.log('Entering updateProductReview');
        return await this.productService.deleteProductReview(req.user.id, id);
    }

    @Get(API_CONSTANTS.PRODUCT.SEARCH_PRODUCT)
    @ApiOperation({ summary: 'Search products by query' })
    @ApiResponse({ status: 200, description: 'Products found' })
    async searchProduct(@Query('query') query: string): Promise<ResponseDTO> {
        this.logger.log('Entering searchProduct');
        return await this.productService.searchProduct(query);
    }


    @ApiOperation({ summary: 'Get products by category ID' })
    @Get(API_CONSTANTS.PRODUCT.GET_PRODUCTS_BY_CATEGORYID)
    @ApiResponse({ status: 200, description: 'Products by Category' })
    @ApiResponse({ status: 404, description: 'Category Not Found' })
    async getProductsByCategoryId(@Param('categoryId') categoryId: string): Promise<ResponseDTO> {
        this.logger.log('Entering getProductsByCategoryId');
        return await this.productService.getProductsByCategoryId(categoryId);
    }

    @Get(API_CONSTANTS.PRODUCT.GET_PRODUCT_BY_ID)
    @ApiOperation({ summary: 'Get a product by ID' })
    @ApiResponse({ status: 404, description: 'Product Not Found' })
    async getProductById(@Param('id') id: string): Promise<ResponseDTO> {
        this.logger.log('Entering getProductById');
        return await this.productService.getProductById(id);
    }
}
