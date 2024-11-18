import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { env } from 'process';

const prisma = new PrismaClient();

async function main() {
    const hashedPassword = bcrypt.hashSync(env.ADMIN_PASSWORD, 10);

    const adminUser = await prisma.user.upsert({
        where: { email: env.ADMIN_EMAIL },
        update: {},
        create: {
            email: env.ADMIN_EMAIL,
            password: hashedPassword,
            fname: 'Admin',
            lname: 'User',
            role: 'ADMIN',
            address: 'Admin Address',
            city: 'Admin City',
            country: 'Admin Country',
            pincode: '000000',
        },
    });

    console.log('Admin user created:', adminUser);

    const hashedUserPassword = bcrypt.hashSync('user@123', 10);

    const user = await prisma.user.upsert({
        where: { email: 'user@yopmail.com' },
        update: {},
        create: {
            email: 'user@yopmail.com',
            password: hashedUserPassword,
            fname: 'John',
            lname: 'Doe',
            role: 'USER',
            address: '123 Main St',
            city: 'Metropolis',
            country: 'Wonderland',
            pincode: '123456',
        },
    });

    console.log('User created or already exists:', user);

    const parentCategory = await prisma.category.create({
        data: {
            name: 'Sweets',
            description: 'Sweets',
        },
    });

    const subCategory = await prisma.category.create({
        data: {
            name: 'Burfi',
            description: 'Burfi',
            parentId: parentCategory.id,
        },
    });

    console.log('Category and Subcategory created:', {
        parentCategory,
        subCategory,
    });

    const product = await prisma.product.create({
        data: {
            name: 'SuperPhone X',
            productImage: [
                'https://example.com/image1.jpg',
                'https://example.com/image2.jpg',
            ],
            weight: 0.5,
            price: 999.99,
            description: 'A top-notch smartphone with amazing features.',
            categoryId: subCategory.id,
        },
    });

    console.log('Product created:', product);
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
