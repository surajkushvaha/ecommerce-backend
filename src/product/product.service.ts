import { ApiService } from 'src/global/services/api.service';
import { v4 as uuidv4 } from 'uuid';

import { Injectable, Logger } from "@nestjs/common";
import { CreateProductDTO, UpdateProductDTO } from "./dto/product.dto";
import { ResponseDTO } from "src/global/interface/api.interface";
import { join } from "path";
import { existsSync, mkdirSync, unlinkSync, writeFileSync } from "fs";
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class ProductService {
    private readonly logger = new Logger(ProductService.name);
    constructor(private apiService: ApiService, private readonly prisma: PrismaService) { }
    async createProduct(createProductDTO: CreateProductDTO, files: Express.Multer.File[]): Promise<ResponseDTO> {
        this.logger.log('Enetered in createProduct Function')
        let fileUrls: string[] = [];
        try {
            if(files || files.length !== 0){          
                fileUrls = await this.saveFiles(files);
                if (fileUrls.length === 0) {
                    return this.apiService.getFailureResponse('Failed to Save Files');
                }
            }
            await this.prisma.product.create({
                data: {
                    name: createProductDTO.name,
                    description: createProductDTO.description,
                    price: createProductDTO.price,
                    categoryId: createProductDTO.categoryId,
                    weight: createProductDTO.weight,
                    productImage: fileUrls,
                },
            });
            return this.apiService.getSuccessResponse('Product created successfully');
        } catch (error) {
            this.logger.error('Error creating product:', error);
            this.cleanupFiles(fileUrls);
            return this.apiService.getErrorResponse();
        }
    }

    private async saveFiles(files: Express.Multer.File[]): Promise<string[]> {
        const fileUrls: string[] = [];
        try {
            const uploadDir = join(__dirname, '..', '..','..','uploads', 'uploads');
            if (!existsSync(uploadDir)) {
                mkdirSync(uploadDir);
            }

            for (const file of files) {
                const uniqueFileName = `${uuidv4()}-${file.originalname}`;
                const filePath = join(uploadDir, uniqueFileName);
                writeFileSync(filePath, file.buffer);
                fileUrls.push(`/uploads/${uniqueFileName}`);
            }

            return fileUrls;
        } catch (error) {
            this.logger.error('Error saving files:', error);
            this.cleanupFiles(fileUrls);
            return [];
        }
    }

    private cleanupFiles(fileUrls: string[]): void {
        fileUrls.forEach(fileUrl => {
            const filePath = join(__dirname, '..', '..', '..','uploads', 'uploads', fileUrl.replace('/uploads/', ''));
            if (existsSync(filePath)) {
                unlinkSync(filePath);
            }
        });
    }
    async getAllProducts(): Promise<ResponseDTO> {
        try {
            const products: any = await this.prisma.product.findMany();
            const productsWithCategories = await Promise.all(products.map(async product => {
                const category = await this.prisma.category.findUnique({ where: { id: product.categoryId } });
                product.category = category;
                return product;
            }));

            return this.apiService.getSuccessResponse('Success', productsWithCategories);
        } catch (error) {
            this.logger.error('Error fetching all products:', error);
            return this.apiService.getErrorResponse();
        }
    }



    async getProductById(id: string): Promise<ResponseDTO> {
        try {
            const product:any = await this.prisma.product.findUnique({ where: { id } });  
            if (!product) {
                return this.apiService.getFailureResponse('Product not found');
            }
            const category = await this.prisma.category.findUnique({ where: { id: product.categoryId } });
            product.category = category;

            return this.apiService.getSuccessResponse('Success', product);
        } catch (error) {
            this.logger.error('Error fetching product by id:', error);
            return this.apiService.getErrorResponse();
        }
    }


    async updateProduct(id: string, updateProductDTO: UpdateProductDTO, files: Express.Multer.File[]): Promise<ResponseDTO> {
        let fileUrls: string[] = [];
        try {
            if (files && files.length > 0) {
                fileUrls = await this.saveFiles(files);
                if (fileUrls.length === 0) {
                    return this.apiService.getFailureResponse('Failed to Save Files');
                }
            }

            const product = await this.prisma.product.findUnique({ where: { id } });
            if (!product) {
                return this.apiService.getFailureResponse('Product not found');
            }

            const updatedProductData = {
                name: updateProductDTO.name || product.name,
                description: updateProductDTO.description || product.description,
                price: updateProductDTO.price || product.price,
                categoryId: updateProductDTO.categoryId || product.categoryId,
                weight: updateProductDTO.weight || product.weight,
                productImage: fileUrls.length > 0 ? fileUrls : product.productImage,
            };
            await this.prisma.product.update({
                where: { id },
                data: updatedProductData,
            });

            if (fileUrls.length > 0) {
                this.cleanupFiles(product.productImage);
            }

            return this.apiService.getSuccessResponse('Product updated successfully');
        } catch (error) {
            this.logger.error('Error updating product:', error);
            this.cleanupFiles(fileUrls);
            return this.apiService.getErrorResponse();
        }
    }



    async deleteProduct(productId: string): Promise<ResponseDTO> {
        try {
            const product = await this.prisma.product.findUnique({ where: { id: productId } });

            if (!product) {
                return this.apiService.getFailureResponse('Product not found');
            }

            await this.prisma.$transaction(async (prisma) => {
                await prisma.review.deleteMany({ where: { productId } });
                await prisma.inventory.delete({ where: { productId } });
                await prisma.cartItem.deleteMany({ where: { productId } });
                await prisma.orderItem.deleteMany({ where: { productId } });
                await prisma.product.delete({ where: { id: productId } });
            });

            return this.apiService.getSuccessResponse('Product deleted successfully');
        } catch (error) {
            this.logger.error('Error deleting product:', error);
            return this.apiService.getErrorResponse();
        }
    }


    async searchProduct(query: string): Promise<ResponseDTO> {
        try {
            const products = await this.prisma.product.findMany({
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
                    ],
                },
            });

            return this.apiService.getSuccessResponse('Success', products);
        } catch (error) {
            this.logger.error('Error searching products:', error);
            return this.apiService.getErrorResponse();
        }
    }


    async getProductsByCategoryId(categoryId: string): Promise<ResponseDTO> {
        try {
            const products = await this.prisma.product.findMany({ where: { categoryId } });

            if (products.length === 0) {
                return this.apiService.getFailureResponse('No products found in this category');
            }

            return this.apiService.getSuccessResponse('Success', products);
        } catch (error) {
            this.logger.error('Error fetching products by categoryId:', error);
            return this.apiService.getErrorResponse();
        }
    }

}
