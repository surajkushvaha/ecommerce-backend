import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCategoryDTO, UpdateCategoryDTO } from './dto/category.dto';
import { ResponseDTO } from 'src/global/interface/api.interface';
import { ApiService } from 'src/global/services/api.service';

@Injectable()
export class CategoryService {
    private readonly logger = new Logger(CategoryService.name);

    constructor(
        private apiService: ApiService,
        private readonly prisma: PrismaService
    ) { }

    async createCategory(createCategoryDTO: CreateCategoryDTO): Promise<ResponseDTO> {
        this.logger.log('Entered in createCategory Function');
        try {
            const parentCategory = await this.prisma.category.create({
                data: {
                    name: createCategoryDTO.name,
                    description: createCategoryDTO.description,
                    parentId: createCategoryDTO.parentId || null,
                    isHidden: createCategoryDTO.isHidden || false,
                },
            });
            if (createCategoryDTO.children && createCategoryDTO.children.length > 0) {
                await this.createChildCategories(createCategoryDTO.children, parentCategory.id);
            }
            return this.apiService.getSuccessResponse('Category created successfully');
        } catch (error) {
            this.logger.error('Error creating category:', error);
            return this.apiService.getErrorResponse();
        }
    }

    async updateCategory(updateCategoryDTO: UpdateCategoryDTO): Promise<ResponseDTO> {
        this.logger.log('Entered in updateCategory Function');
        try {
            const category = await this.prisma.category.findUnique({
                where: { id: updateCategoryDTO.id },
                include: { children: true },
            });

            if (!category) {
                return this.apiService.getFailureResponse('Category not found');
            }

            const newChildren = updateCategoryDTO.children || [];
            const updatedCategoryData = {
                name: updateCategoryDTO.name || category.name,
                description: updateCategoryDTO.description || category.description,
                parentId: updateCategoryDTO.parentId || category.parentId,
                isHidden: updateCategoryDTO.isHidden !== undefined ? updateCategoryDTO.isHidden : category.isHidden,
            };

            const isParentHiddenChanged = updatedCategoryData.isHidden !== category.isHidden;
            await this.prisma.$transaction(async (prisma) => {
                if (isParentHiddenChanged) {
                    await prisma.product.updateMany({
                        where: { categoryId: updateCategoryDTO.id },
                        data: { isHidden: updatedCategoryData.isHidden },
                    });
                    await this.updateChildVisibility(updateCategoryDTO.id, updatedCategoryData.isHidden, prisma);
                }
                if (newChildren.length > 0) {
                    for (const newChild of newChildren) {
                        await this.updateOrCreateChildCategory(newChild, updateCategoryDTO.id, prisma); // Handle new and existing children
                    }
                }
                await prisma.category.update({
                    where: { id: updateCategoryDTO.id },
                    data: updatedCategoryData,
                });
            });

            return this.apiService.getSuccessResponse('Category updated successfully');
        } catch (error) {
            this.logger.error('Error updating category:', error);
            return this.apiService.getErrorResponse();
        }
    }

    private async createChildCategories(children: any[], parentId: string): Promise<void> {
        for (const child of children) {
            const childCategory = await this.prisma.category.create({
                data: {
                    name: child.name,
                    description: child.description,
                    parentId,
                    isHidden: child.isHidden || false,
                },
            });

            if (child.children && child.children.length > 0) {
                await this.createChildCategories(child.children, childCategory.id);
            }
        }
    }

    private async updateOrCreateChildCategory(newChild: any, parentId: string, prisma: any) {
        if (newChild.id) {
            await prisma.category.update({
                where: { id: newChild.id },
                data: {
                    name: newChild.name,
                    description: newChild.description,
                    isHidden: newChild.isHidden || false,
                },
            });
        } else {
            const createdChild = await prisma.category.create({
                data: {
                    name: newChild.name,
                    description: newChild.description,
                    parentId, // Assign the correct parentId
                    isHidden: newChild.isHidden || false,
                },
            });

            if (newChild.children && newChild.children.length > 0) {
                for (const child of newChild.children) {
                    await this.updateOrCreateChildCategory(child, createdChild.id, prisma); // Pass created child as parent
                }
            }
        }
    }

    private async updateChildVisibility(parentId: string, isHidden: boolean, prisma: any) {
        const children = await prisma.category.findMany({
            where: { parentId },
        });

        for (const child of children) {
            await prisma.category.update({
                where: { id: child.id },
                data: { isHidden },
            });
            await this.updateChildVisibility(child.id, isHidden, prisma);
        }

        await prisma.product.updateMany({
            where: { categoryId: parentId },
            data: { isHidden },
        });
    }

    async getAllCategories(): Promise<ResponseDTO> {
        this.logger.log('Entered in getAllCategories Function');
        try {
            const mainCategories: any = await this.prisma.category.findMany({
                where: { parentId: null, isDeleted: false },
            });
            this.logger.log('Getting subcategories');
            for (let category of mainCategories) {
                category.subCategories = await this.getSubCategories(category.id);
            }
            return this.apiService.getSuccessResponse('Success', mainCategories);
        } catch (error) {
            this.logger.error('Error fetching all categories:', error);
            return this.apiService.getErrorResponse();
        }
    }

    async getSubCategories(parentId: string | null): Promise<any[]> {
        const subCategories: any = await this.prisma.category.findMany({
            where: { parentId, isDeleted: false },
        });
        for (let subCategory of subCategories) {
            subCategory.subCategories = await this.getSubCategories(subCategory.id);
        }
        return subCategories;
    }

    async getCategoryById(id: string): Promise<ResponseDTO> {
        this.logger.log('Entered in getCategoryById Function');
        try {
            const category: any = await this.prisma.category.findUnique({
                where: { id, isDeleted: false },
            });
            if (!category) {
                return this.apiService.getFailureResponse('Category not found');
            }
            const subCategories = await this.getSubCategories(category.id);
            category.subCategories = subCategories;

            return this.apiService.getSuccessResponse('Success', category);
        } catch (error) {
            this.logger.error('Error fetching category by id:', error);
            return this.apiService.getErrorResponse();
        }
    }

    async deleteCategory(categoryId: string): Promise<ResponseDTO> {
        try {
            const category = await this.prisma.category.findUnique({
                where: { id: categoryId },
            });

            if (!category) {
                return this.apiService.getFailureResponse('Category not found');
            }

            await this.prisma.$transaction(async (prisma) => {
                const deleteSubcategories = async (parentId: string) => {
                    const subcategories = await prisma.category.findMany({
                        where: { parentId },
                    });

                    for (const subcategory of subcategories) {
                        await deleteSubcategories(subcategory.id);
                        await prisma.product.updateMany({
                            where: { categoryId: subcategory.id },
                            data: { isDeleted: true },
                        });
                        await prisma.category.update({
                            where: { id: subcategory.id },
                            data: { isDeleted: true },
                        });
                    }
                };

                await deleteSubcategories(categoryId);
                await prisma.product.updateMany({
                    where: { categoryId },
                    data: { isDeleted: true },
                });
                await prisma.category.update({
                    where: { id: categoryId },
                    data: { isDeleted: true },
                });
            });

            return this.apiService.getSuccessResponse('Category deleted successfully');
        } catch (error) {
            this.logger.error('Error deleting category:', error);
            return this.apiService.getErrorResponse();
        }
    }

    async searchCategory(query: string): Promise<ResponseDTO> {
        try {
            const categories = await this.prisma.category.findMany({
                where: {
                    OR: [
                        {
                            name: {
                                contains: query,
                                mode: 'insensitive',
                            },
                        },
                        {
                            description: {
                                contains: query,
                                mode: 'insensitive',
                            },
                        },
                        {
                            isDeleted: false,
                        },
                    ],
                },
            });

            return this.apiService.getSuccessResponse('Success', categories);
        } catch (error) {
            this.logger.error('Error searching categories:', error);
            return this.apiService.getErrorResponse();
        }
    }
}
