import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

// Global so that every module shares one database connection pool.
@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
