export interface ResponseDTO {
    status: 'success' | 'failure' | 'error' | 'unauthorized';
    message: string;
    data?: any | any[];
    statusCode: number;
}