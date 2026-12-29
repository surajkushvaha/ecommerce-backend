import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { env } from 'process';

const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: env.DATABASE_URL }),
});

function required(name: string): string {
    const value = env[name];
    if (!value) throw new Error(`Set ${name} before running the seed`);
    return value;
}

async function main() {
    const adminEmail = required('ADMIN_EMAIL');
    const adminPassword = required('ADMIN_PASSWORD');
    const userPassword = required('SEED_USER_PASSWORD');

    const hashedAdminPassword = bcrypt.hashSync(adminPassword, 10);
    const adminUser = await prisma.user.upsert({
        where: { email: adminEmail },
        update: {},
        create: {
            email: adminEmail,
            password: hashedAdminPassword,
            fname: 'Admin',
            lname: 'User',
            role: 'ADMIN',
            address: 'Admin Address',
            city: 'Admin City',
            country: 'Admin Country',
            pincode: '000000',
        },
    });
    console.log('Admin user created:', adminUser.id);

    const hashedUserPassword = bcrypt.hashSync(userPassword, 10);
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
    console.log('User created or already exists:', user.id);

    const parentCategory = await prisma.category.create({
        data: {
            name: 'Electronics',
            description: 'Electronic devices and gadgets',
        },
    });

    const subCategory = await prisma.category.create({
        data: {
            name: 'Smartphones',
            description: 'Latest smartphones',
            parentId: parentCategory.id,
        },
    });
    console.log('Category and Subcategory created:', { parentCategory, subCategory });

    const product = await prisma.product.create({
        data: {
            name: 'SuperPhone X',
            weight: 0.5,
            price: 999.99,
            description: 'A top-notch smartphone with amazing features.',
            categoryId: subCategory.id,
        },
    });
    console.log('Product created:', product);

    const product2 = await prisma.product.create({
        data: {
            name: 'MegaLaptop Pro',
            weight: 2.5,
            price: 1999.99,
            description: 'High-performance laptop for professionals.',
            categoryId: parentCategory.id,
        },
    });
    console.log('Product created:', product2);

    const inventory1 = await prisma.inventory.create({
        data: {
            productId: product.id,
            stock: 100,
            lowStockThreshold: 10,
        },
    });

    const inventory2 = await prisma.inventory.create({
        data: {
            productId: product2.id,
            stock: 50,
            lowStockThreshold: 5,
        },
    });
    console.log('Inventory created:', { inventory1, inventory2 });

    const order = await prisma.order.create({
        data: {
            userId: user.id,
            totalAmount: 1999.99,
            status: 'PENDING',
            orderItems: {
                create: [
                    {
                        productId: product.id,
                        quantity: 2,
                        price: product.price,
                    },
                    {
                        productId: product2.id,
                        quantity: 1,
                        price: product2.price,
                    },
                ],
            },
        },
    });
    console.log('Order created:', order);

    const cart = await prisma.cart.create({
        data: {
            userId: user.id,
            items: {
                create: [
                    {
                        productId: product.id,
                        quantity: 1,
                    },
                    {
                        productId: product2.id,
                        quantity: 1,
                    },
                ],
            },
        },
    });
    console.log('Cart created:', cart);

    // Create Reviews
    const review1 = await prisma.review.create({
        data: {
            userId: user.id,
            productId: product.id,
            rating: 5,
            comment: 'Amazing product! Highly recommended.',
        },
    });

    const review2 = await prisma.review.create({
        data: {
            userId: user.id,
            productId: product2.id,
            rating: 4,
            comment: 'Great laptop, but a bit pricey.',
        },
    });
    console.log('Reviews created:', { review1, review2 });
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
