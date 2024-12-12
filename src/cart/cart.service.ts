import { ApiService } from 'src/global/services/api.service';
import { v4 as uuidv4 } from 'uuid';

import { Injectable, Logger } from "@nestjs/common";
import { ResponseDTO } from "src/global/interface/api.interface";
import { join } from "path";
import { existsSync, mkdirSync, unlinkSync, writeFileSync } from "fs";
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class CartService {
    constructor(private apiService: ApiService, private readonly prisma: PrismaService) { }

    // updateCart(updateCartDTO: any): Promise<ResponseDTO> {
    //     try {

    //     } catch (error) {

    //     }
    // }
}