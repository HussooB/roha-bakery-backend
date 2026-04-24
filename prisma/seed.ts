// prisma/seed.ts
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const main = async () => {
    console.log('🌱 Starting seed...');

    // 1. Create Categories
    const breadCategory = await prisma.category.upsert({
        where: { name: 'Bread' },
        update: {},
        create: { name: 'Bread', description: 'Freshly baked artisan breads' },
    });

    const pastryCategory = await prisma.category.upsert({
        where: { name: 'Pastry' },
        update: {},
        create: { name: 'Pastry', description: 'Flaky and sweet pastries' },
    });

    const cakeCategory = await prisma.category.upsert({
        where: { name: 'Cake' },
        update: {},
        create: { name: 'Cake', description: 'Celebration and dessert cakes' },
    });

    // 2. Create Products
    const products = [
        {
            name: 'Artisan Sourdough',
            description: 'Traditional fermented bread with crispy crust',
            longDesc: 'Our signature sourdough, fermented for 48 hours for maximum flavor and digestibility.',
            price: 8.50,
            image: 'https://images.unsplash.com/photo-1585476644321-b9a198e5eb3d?auto=format&fit=crop&w=800&q=80',
            category: 'Bread',
            categoryId: breadCategory.id,
            bestSeller: true,
        },
        {
            name: 'Multigrain Loaf',
            description: 'Wholesome blend of grains and seeds',
            longDesc: 'Packed with flax, sunflower, and pumpkin seeds for a nutritious boost.',
            price: 7.00,
            image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80',
            category: 'Bread',
            categoryId: breadCategory.id,
            bestSeller: false,
        },
        {
            name: 'Butter Croissant',
            description: 'Flaky, buttery perfection',
            longDesc: 'Made with French butter and laminated dough for 3 days.',
            price: 4.50,
            image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=800&q=80',
            category: 'Pastry',
            categoryId: pastryCategory.id,
            bestSeller: true,
        },
        {
            name: 'Chocolate Decadence Cake',
            description: 'Rich Belgian chocolate layers',
            longDesc: 'Three layers of moist chocolate sponge with ganache filling and mirror glaze.',
            price: 45.00,
            image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&q=80',
            category: 'Cake',
            categoryId: cakeCategory.id,
            bestSeller: true,
        },
        {
            name: 'Berry Cheesecake',
            description: 'Creamy cheesecake with fresh berries',
            longDesc: 'New York style cheesecake topped with a compote of seasonal berries.',
            price: 38.00,
            image: 'https://images.unsplash.com/photo-1567327613485-fbc7bf196198?auto=format&fit=crop&w=800&q=80',
            category: 'Cake',
            categoryId: cakeCategory.id,
            bestSeller: false,
        },
    ];

    for (const product of products) {
        await prisma.product.create({
            data: {
                ...product,
                images: [product.image], // Add main image to images array too
                inStock: true,
                rating: 4.5 + Math.random() * 0.5, // Random rating between 4.5 and 5.0
            },
        });
    }

    console.log('✅ Seed completed successfully!');
    console.log(`📦 Created ${products.length} products.`);
};

main()
    .catch((e) => {
        console.error('❌ Error seeding database:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });