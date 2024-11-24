import { Controller, Get, Post, Patch, Delete, Param, Body, UseGuards, UsePipes, ValidationPipe, HttpCode, HttpStatus, Query, Logger } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/global/guard/jwt-auth.guard';
import { RoleGuard } from 'src/global/guard/role.guard';
import { ResponseDTO } from 'src/global/interface/api.interface';
import { CategoryService } from './category.service';
import { Roles } from 'src/global/decorators/role.decorator';
import { API_CONSTANTS } from 'src/global/constants/api.constants';
import { CreateCategoryDTO, UpdateCategoryDTO } from './dto/category.dto';

@ApiResponse({ status: 400, description: 'Bad Request' })
@ApiResponse({ status: 401, description: 'Unauthorized' })
@ApiResponse({ status: 403, description: 'Forbidden' })
@ApiResponse({ status: 500, description: 'Internal Server Error' })
@ApiTags('Category')
@Controller(API_CONSTANTS.CATEGORY.BASE)
export class CategoryController {
    private readonly logger = new Logger(CategoryController.name);
    constructor(private readonly categoryService: CategoryService) { }

    @ApiOperation({ summary: 'Create a new category' })
    @ApiBearerAuth()
    @Roles('admin')
    @UseGuards(JwtAuthGuard, RoleGuard)
    @UsePipes(new ValidationPipe({ transform: true }))
    @Post(API_CONSTANTS.CATEGORY.CREATE_CATEGORY)
    @HttpCode(HttpStatus.CREATED)
    @ApiResponse({ status: 201, description: 'Category created successfully' })
    async createCategory(
        @Body() createCategoryDTO: CreateCategoryDTO,
    ): Promise<ResponseDTO> {
        this.logger.log('Entering createCategory');
        return await this.categoryService.createCategory(createCategoryDTO);
    }



    @ApiOperation({ summary: 'Get all categories' })
    @Get(API_CONSTANTS.CATEGORY.GET_ALL_CATEGORIES)
    async getAllCategories(): Promise<ResponseDTO> {
        this.logger.log('Entering getAllCategory');
        return await this.categoryService.getAllCategories();
    }


    @ApiOperation({ summary: 'Update a category by ID includes product and subcategories if available' })
    @ApiBearerAuth()
    @Roles('admin')
    @UseGuards(JwtAuthGuard, RoleGuard)
    @UsePipes(new ValidationPipe({ transform: true }))
    @Patch(API_CONSTANTS.CATEGORY.UPDATE_CATEGORY)
    @ApiResponse({ status: 200, description: 'Category updated successfully' })
    @ApiResponse({ status: 404, description: 'Category not found' })
    async updateCategory(
        @Param('id') id: string,
        @Body() updateCategoryDTO: UpdateCategoryDTO,
    ): Promise<ResponseDTO> {
        this.logger.log('Entering updateCategory');
        return await this.categoryService.updateCategory(id, updateCategoryDTO,);
    }

    @ApiOperation({ summary: 'Delete a category by ID' })
    @ApiBearerAuth()
    @Roles('admin')
    @UseGuards(JwtAuthGuard, RoleGuard)
    @Delete(API_CONSTANTS.CATEGORY.DELETE_CATEGORY)
    @ApiResponse({ status: 200, description: 'Category deleted successfully' })
    @ApiResponse({ status: 404, description: 'Category not found' })
    async deleteCategory(@Param('id') id: string): Promise<ResponseDTO> {
        this.logger.log('Entering deleteCategory');
        return await this.categoryService.deleteCategory(id);
    }

    @Get(API_CONSTANTS.CATEGORY.SEARCH_CATEGORY)
    @ApiOperation({ summary: 'Search categories by query' })
    @ApiResponse({ status: 200, description: 'Category found' })
    async searchCategory(@Query('query') query: string): Promise<ResponseDTO> {
        this.logger.log('Entering searchCategory');
        return await this.categoryService.searchCategory(query);
    }

    @Get(API_CONSTANTS.CATEGORY.GET_CATEGORY_BY_ID)
    @ApiOperation({ summary: 'Get a category by ID' })
    @ApiResponse({ status: 404, description: 'Category Not Found' })
    async getCategoryById(@Param('id') id: string): Promise<ResponseDTO> {
        this.logger.log('Entering getCategoryById');
        return await this.categoryService.getCategoryById(id);
    }
}
