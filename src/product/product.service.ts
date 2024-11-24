import { ApiService } from 'src/global/services/api.service';
import { v4 as uuidv4 } from 'uuid';

import { Injectable, Logger } from "@nestjs/common";
import { AddProductReviewDTO, CreateProductDTO, UpdateProductDTO, UpdateProductReviewDTO } from "./dto/product.dto";
import { ResponseDTO } from "src/global/interface/api.interface";
import { join } from "path";
import { existsSync, mkdirSync, unlinkSync, writeFileSync } from "fs";
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class ProductService {
    private readonly logger = new Logger(ProductService.name);
    constructor(private apiService: ApiService, private readonly prisma: PrismaService) { }
    async createProduct(createProductDTO: CreateProductDTO): Promise<ResponseDTO> {
        this.logger.log('Entered in createProduct Function');
        try {
            let salesData = createProductDTO.saleStartDate && createProductDTO.saleEndDate
                ? {
                    create: {
                        quantity: createProductDTO.noOfSaleQuantity || 0,
                        salePrice: createProductDTO.salePrice || 0,
                        saleDate: createProductDTO.saleStartDate,
                        saleEnd: createProductDTO.saleEndDate,
                    }
                }
                : undefined;

            const product = await this.prisma.product.create({
                data: {
                    name: createProductDTO.name,
                    description: createProductDTO.description,
                    price: createProductDTO.price,
                    categoryId: createProductDTO.categoryId,
                    weight: createProductDTO.weight,
                    productImage: createProductDTO.productImages || [],
                    isHidden: createProductDTO.isHidden || false,
                    inventory: {
                        create: {
                            stock: createProductDTO.stock || 0,
                            lowStockThreshold: createProductDTO.lowStockThresold || 0,
                        }
                    },
                    sales: salesData,
                },
            });
            return this.apiService.getSuccessResponse('Product created successfully');
        } catch (error) {
            this.logger.error('Error creating product:', error);
            return this.apiService.getErrorResponse();
        }
    }

    private async saveFiles(files: Express.Multer.File[]): Promise<string[]> {
        const fileUrls: string[] = [];
        try {
            const uploadDir = join(__dirname, '..', '..', '..', 'uploads', 'uploads');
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
            const filePath = join(__dirname, '..', '..', '..', 'uploads', 'uploads', fileUrl.replace('/uploads/', ''));
            if (existsSync(filePath)) {
                unlinkSync(filePath);
            }
        });
    }
    async getAllProducts(): Promise<ResponseDTO> {
        try {
            const products: any = await this.prisma.product.findMany({
                include: {
                    category: true,
                    inventory: true,
                    reviews: true,
                    sales: true,
                },
                where: { isDeleted: false },
            });


            return this.apiService.getSuccessResponse('Success', products);
        } catch (error) {
            this.logger.error('Error fetching all products:', error);
            return this.apiService.getErrorResponse();
        }
    }



    async getProductById(id: string): Promise<ResponseDTO> {
        try {
            const product: any = await this.prisma.product.findUnique({ where: { id , isDeleted: false}, include: {
                category: true,
                inventory: true,
                reviews: true,
                sales: true
            } });
            if (!product) {
                return this.apiService.getFailureResponse('Product not found');
            }

            return this.apiService.getSuccessResponse('Success', product);
        } catch (error) {
            this.logger.error('Error fetching product by id:', error);
            return this.apiService.getErrorResponse();
        }
    }


    async updateProduct(id: string, updateProductDTO: UpdateProductDTO): Promise<ResponseDTO> {
        try {
            const product = await this.prisma.product.findUnique({ where: { id }, include: { inventory: true, sales: true } });
            if (!product) {
                return this.apiService.getFailureResponse('Product not found');
            }

            let salesData = updateProductDTO.saleStartDate && updateProductDTO.saleEndDate
                ? {
                    update: {
                        quantity: updateProductDTO.noOfSaleQuantity || product.sales.quantity,
                        salePrice: updateProductDTO.salePrice || product.sales.salePrice,
                        saleDate: updateProductDTO.saleStartDate || product.sales.saleDate,
                        saleEnd: updateProductDTO.saleEndDate || product.sales.saleEnd
                    }
                }
                : undefined;

            const updatedProductData = {
                name: updateProductDTO.name || product.name,
                description: updateProductDTO.description || product.description,
                price: updateProductDTO.price || product.price,
                categoryId: updateProductDTO.categoryId || product.categoryId,
                weight: updateProductDTO.weight || product.weight,
                productImage: updateProductDTO.productImages || product.productImage,
                isHidden: updateProductDTO.isHidden || product.isHidden,
                inventory: {
                    update: {
                        stock: updateProductDTO.stock,
                        lowStockThreshold: updateProductDTO.lowStockThresold || product.inventory.lowStockThreshold,
                    }
                },
                sales: salesData
            };
            await this.prisma.product.update({
                where: { id },
                data: updatedProductData,
            });

            return this.apiService.getSuccessResponse('Product updated successfully');
        } catch (error) {
            this.logger.error('Error updating product:', error);
            return this.apiService.getErrorResponse();
        }
    }



    async deleteProduct(productId: string): Promise<ResponseDTO> {
        try {
            const product = await this.prisma.product.findUnique({ where: { id: productId } });

            if (!product) {
                return this.apiService.getFailureResponse('Product not found');
            }

            await this.prisma.product.update({
                where: { id: productId },
                data: { isDeleted: true },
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
                    AND: [
                        {
                            isDeleted: false
                        }
                    ]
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
            const products = await this.prisma.product.findMany({ where: { categoryId ,isDeleted: false },include: {
                category: true,
                inventory: true,
                reviews: {
                    where : { isDeleted: false }
                },
                sales: true
            } });

            if (products.length === 0) {
                return this.apiService.getFailureResponse('No products found in this category');
            }

            return this.apiService.getSuccessResponse('Success', products);
        } catch (error) {
            this.logger.error('Error fetching products by categoryId:', error);
            return this.apiService.getErrorResponse();
        }
    }

    async addProductReview(addProductReview: AddProductReviewDTO): Promise<ResponseDTO> {
        this.logger.log('Entered addProductReview');
        try {
            const review = await this.prisma.review.findMany({ where: { productId: addProductReview.productId, userId: addProductReview.userId } });
            if(review.length > 0){
                return this.apiService.getFailureResponse('You have already reviewed this product');
            }
            await this.prisma.review.create({
                data: {
                    productId: addProductReview.productId,
                    userId: addProductReview.userId,
                    rating: addProductReview.rating,
                    comment: addProductReview.comment
                }
            });
            return this.apiService.getSuccessResponse('Review added successfully');
        } catch (error) {
            this.logger.error('Error adding product review:', error);
            return this.apiService.getErrorResponse();
        }
    }

    async updateProductReview(id: string , updateProductReviewDTO: UpdateProductReviewDTO): Promise<ResponseDTO> {
        this.logger.log('Entered updateProductReview');
        try {
            await this.prisma.review.update({ where: { id }, data: updateProductReviewDTO });
            return this.apiService.getSuccessResponse('Review updated successfully');
        } catch (error) {
            this.logger.error('Error updating product review:', error);
            return this.apiService.getErrorResponse();
        }
    }

    async deleteProductReview(id: string): Promise<ResponseDTO> {
        this.logger.log('Entered deleteProductReview');
        try {
            await this.prisma.review.update({ where: { id }, data: { isDeleted: true } });
            return this.apiService.getSuccessResponse('Review deleted successfully');
        } catch (error) {
            this.logger.error('Error deleting product review:', error);
            return this.apiService.getErrorResponse();
        }
    }
}
