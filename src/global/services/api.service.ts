import { Injectable, Logger } from "@nestjs/common";
import { ResponseDTO } from "../interface/api.interface";
import * as bcrypt from 'bcrypt';

@Injectable()
export class ApiService {
    constructor() { }
    getUnauthorizedResponse(messeage?: string): ResponseDTO {
        return {
            statusCode: 401,
            message: messeage || 'Unauthorized',
            status: 'unauthorized'
        }
    }

    getErrorResponse(): ResponseDTO {
        return {
            statusCode: 500,
            message: 'Internal Server Error',
            status: 'error'
        }
    }

    getSuccessResponse(messeage?: string, data?: any): ResponseDTO {
        return {
            statusCode: 200,
            message: messeage || 'Success',
            status: 'success',
            data: data || []
        }
    }

    getFailureResponse(messeage?: string, data?: any): ResponseDTO {
        return {
            statusCode: 200,
            message: messeage || 'Failure',
            status: 'failure',
            data: data || []
        }
    }

    getBadRequestResponse(messeage?: string): ResponseDTO {
        return {
            statusCode: 400,
            message: messeage || 'Bad Request',
            status: 'error',
        }
    }

    getNotFoundResponse(messeage?: string): ResponseDTO {
        return {
            statusCode: 404,
            message: messeage || 'Not Found',
            status: 'error',
        }
    }

    encrypt(key: string) {
        return bcrypt.hashSync(key, 10);
    }

    decrypt(key: string, hash: string) {
        return bcrypt.compareSync(key, hash);
    }

    
}