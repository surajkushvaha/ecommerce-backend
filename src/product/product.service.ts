import { ApiService } from '../global/services/api.service';
import { randomUUID } from 'crypto';

import { Injectable, Logger } from "@nestjs/common";
import { AddProductReviewDTO, CreateProductDTO, UpdateProductDTO, UpdateProductReviewDTO } from "./dto/product.dto";
import { ResponseDTO } from "../global/interface/api.interface";
import { join } from "path";
import { existsSync, mkdirSync, unlinkSync, writeFileSync } from "fs";
import { PrismaService } from '../prisma/prisma.service';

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

    async saveImages(file: Express.Multer.File, body: any): Promise<ResponseDTO> {
        this.logger.log('Entered in saveImages Function');
        try {
            if (!body || (!body.id && !body.productId) || (!body.productId && !file)) {
                return this.apiService.getBadRequestResponse('Bad Request');
            }
            if (body.id) {
                return this.updateImage(file, body);
            } else {
                return this.createImage(file, body);
            }
        } catch (error) {
            this.logger.error('Error saving files:', error);
            return this.apiService.getErrorResponse();
        }
    }

    private async createImage(file: Express.Multer.File, body: any): Promise<ResponseDTO> {
        this.logger.log('Entered in createImage Function');
        try {
            const fileUrl = await this.saveFiles(file);
            if (!fileUrl) {
                return this.apiService.getFailureResponse('Error in while saving files');
            }
            const product = await this.prisma.product.findUnique({ where: { id: body.productId } });
            if (!product) {
                return this.apiService.getNotFoundResponse('Product not found');
            }
            await this.prisma.product.update({
                where: {
                    id: body.productId,
                },
                data: {
                    productImage: {
                        create: {
                            absolutePath: fileUrl.absolutePath,
                            publicUrl: fileUrl.relativePath,
                            fileDetails: body.extra
                        },
                    },
                },
            });
            return this.apiService.getSuccessResponse('Product Image created successfully');
        } catch (error) {
            this.logger.error('Error saving files:', error);
        }
    }

    private async updateImage(file: Express.Multer.File, body: any): Promise<ResponseDTO> {
        this.logger.log('Entered in updateImage Function');
        try {
            const product = await this.prisma.productImage.findUnique({ where: { id: body.id } });
            if (!product) {
                return this.apiService.getNotFoundResponse('Product Image not found');
            }
            if (file) this.cleanupFiles(product.publicUrl);
            const fileUrl = await this.saveFiles(file);
            if (!fileUrl) {
                return this.apiService.getFailureResponse('Error in while saving files');
            }
            await this.prisma.productImage.update({
                where: {
                    id: body.id,
                },
                data: {
                    absolutePath: fileUrl.absolutePath,
                    publicUrl: fileUrl.relativePath,
                    fileDetails: body.extra
                },
            });
            return this.apiService.getSuccessResponse('Product Image updated successfully');
        } catch (error) {
            this.logger.error('Error saving files:', error);
        }
    }

    private async saveFiles(file: Express.Multer.File): Promise<any> {
        let fileUrl: any = '';
        try {
            const uploadDir = join(__dirname, '..', '..', '..', 'assets', 'productImage');
            if (!existsSync(uploadDir)) {
                mkdirSync(uploadDir, { recursive: true });
            }
            // Extension from the validated type; the client's file name is not trusted.
            const uniqueFileName = `${randomUUID()}${file.mimetype === 'image/png' ? '.png' : '.jpg'}`;
            const filePath = join(uploadDir, uniqueFileName);
            writeFileSync(filePath, file.buffer);
            this.logger.log('File saved successfully');
            fileUrl = `/productImage/${uniqueFileName}`;
            return {
                absolutePath: filePath,
                relativePath: fileUrl
            };
        } catch (error) {
            this.logger.error('Error saving files:', error);
            this.cleanupFiles(fileUrl);
            return '';
        }
    }

    private cleanupFiles(fileUrl: string): void {
        this.logger.log('Entered in cleanupFiles Function');
        const filePath = join(__dirname, '..', '..', '..', 'assets', 'productImage', fileUrl.replace('/productImage/', ''));
        if (existsSync(filePath)) {
            unlinkSync(filePath);
        }
    }

    public async deleteImage(id: string): Promise<ResponseDTO> {
        this.logger.log('Entered in deleteFiles Function');
        try {
            const product = await this.prisma.productImage.findUnique({ where: { id } });
            if (product) {
                this.cleanupFiles(product.publicUrl);
                await this.prisma.productImage.delete({ where: { id } });
                return this.apiService.getSuccessResponse('Product Image deleted successfully');
            } else {
                return this.apiService.getNotFoundResponse('Product Image not found');
            }
        } catch (error) {
            this.logger.error('Error deleting files:', error);
        }
    }


    async getAllProducts(): Promise<ResponseDTO> {
        try {
            const products: any = await this.prisma.product.findMany({
                include: {
                    category: true,
                    inventory: true,
                    reviews: true,
                    sales: true,
                    productImage: true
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
            const product: any = await this.prisma.product.findUnique({
                where: { id, isDeleted: false }, include: {
                    category: true,
                    inventory: true,
                    reviews: true,
                    sales: true,
                    productImage: true
                }
            });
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
            const products = await this.prisma.product.findMany({
                where: { categoryId, isDeleted: false }, include: {
                    category: true,
                    inventory: true,
                    reviews: {
                        where: { isDeleted: false }
                    },
                    sales: true
                }
            });

            if (products.length === 0) {
                return this.apiService.getFailureResponse('No products found in this category');
            }

            return this.apiService.getSuccessResponse('Success', products);
        } catch (error) {
            this.logger.error('Error fetching products by categoryId:', error);
            return this.apiService.getErrorResponse();
        }
    }

    async addProductReview(userId: string, addProductReview: AddProductReviewDTO): Promise<ResponseDTO> {
        this.logger.log('Entered addProductReview');
        try {
            const review = await this.prisma.review.findMany({ where: { productId: addProductReview.productId, userId } });
            if (review.length > 0) {
                return this.apiService.getFailureResponse('You have already reviewed this product');
            }
            await this.prisma.review.create({
                data: {
                    productId: addProductReview.productId,
                    userId,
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

    async updateProductReview(userId: string, id: string, updateProductReviewDTO: UpdateProductReviewDTO): Promise<ResponseDTO> {
        this.logger.log('Entered updateProductReview');
        try {
            const { count } = await this.prisma.review.updateMany({
                where: { id, userId, isDeleted: false },
                data: { rating: updateProductReviewDTO.rating, comment: updateProductReviewDTO.review },
            });
            if (count === 0) {
                return this.apiService.getNotFoundResponse('Review not found');
            }
            return this.apiService.getSuccessResponse('Review updated successfully');
        } catch (error) {
            this.logger.error('Error updating product review:', error);
            return this.apiService.getErrorResponse();
        }
    }

    async deleteProductReview(userId: string, id: string): Promise<ResponseDTO> {
        this.logger.log('Entered deleteProductReview');
        try {
            const { count } = await this.prisma.review.updateMany({ where: { id, userId }, data: { isDeleted: true } });
            if (count === 0) {
                return this.apiService.getNotFoundResponse('Review not found');
            }
            return this.apiService.getSuccessResponse('Review deleted successfully');
        } catch (error) {
            this.logger.error('Error deleting product review:', error);
            return this.apiService.getErrorResponse();
        }
    }
}
