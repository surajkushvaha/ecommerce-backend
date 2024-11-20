import {
    Controller,
    Post,
    Body,
    UseGuards,
    UsePipes,
    ValidationPipe,
    UploadedFiles,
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
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/global/guard/jwt-auth.guard';
import { RoleGuard } from 'src/global/guard/role.guard';
import { ResponseDTO } from 'src/global/interface/api.interface';
import { API_CONSTANTS } from 'src/global/constants/api.constants';
import { FilesInterceptor } from '@nestjs/platform-express';
import { ProductService } from './product.service';
import { Roles } from 'src/global/decorators/role.decorator';
import { CreateProductDTO,UpdateProductDTO } from './dto/product.dto';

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
    @ApiConsumes('multipart/form-data')
    @UseInterceptors(FilesInterceptor('images', 10))
    async createProduct(
        @Body() createProductDTO: CreateProductDTO,
        @UploadedFiles() files: Express.Multer.File[],
    ): Promise<ResponseDTO> {
        this.logger.log('Entering createProduct');
        return await this.productService.createProduct(createProductDTO, files);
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
    @ApiConsumes('multipart/form-data')
    @UseInterceptors(FilesInterceptor('images', 10))
    async updateProduct(
        @Param('id') id: string,
        @Body() updateProductDTO: UpdateProductDTO,
        @UploadedFiles() files: Express.Multer.File[],
    ): Promise<ResponseDTO> {
        this.logger.log('Entering updateProduct');
        return await this.productService.updateProduct(id, updateProductDTO, files);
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

    @Get(API_CONSTANTS.PRODUCT.SEARCH_PRODUCT)
    @ApiOperation({ summary: 'Search products by query' })
    @ApiResponse({ status: 200, description: 'Products found' })
    async searchProduct(@Query('query') query: string): Promise<ResponseDTO> {
        this.logger.log('Entering searchProduct');
        return await this.productService.searchProduct(query);
    }

    @Get(API_CONSTANTS.PRODUCT.GET_PRODUCT_BY_ID)
    @ApiOperation({ summary: 'Get a product by ID' })
    @ApiResponse({ status: 404, description: 'Product Not Found' })
    async getProductById(@Param('id') id: string): Promise<ResponseDTO> {
        this.logger.log('Entering getProductById');
        return await this.productService.getProductById(id);
    }

    @ApiOperation({ summary: 'Get products by category ID' })
    @Get(API_CONSTANTS.PRODUCT.GET_PRODUCTS_BY_CATEGORYID)
    @ApiResponse({ status: 200, description: 'Products by Category' })
    @ApiResponse({ status: 404, description: 'Category Not Found' })
    async getProductsByCategoryId(@Param('categoryId') categoryId: string): Promise<ResponseDTO> {
        this.logger.log('Entering getProductsByCategoryId');
        return await this.productService.getProductsByCategoryId(categoryId);
    }
}
