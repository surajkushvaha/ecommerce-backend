import { Injectable } from '@nestjs/common';
import { PrismaClient } from '@prisma/client'; // Import Prisma Client

@Injectable()
export class PrismaService extends PrismaClient {
    constructor() {
        super({
            log: ['query', 'info', 'warn'],
        });
    }

    async onModuleInit() {
        await this.$connect();
    }

    async onModuleDestroy() {
        await this.$disconnect();
    }
}
