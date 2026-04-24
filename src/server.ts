// src/server.ts
import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import productRoutes from './routes/productRoutes';
import newsletterRoutes from './routes/newsletterRoutes';
import contactRoutes from './routes/contactRoutes';
import orderRoutes from './routes/orderRoutes';
import dashboardRoutes from './routes/dashboardRoutes';
import userRoutes from './routes/userRoutes';
import uploadRoutes from './routes/uploadRoutes';
import authRoutes from './routes/authRoutes';

// Load environment variables
dotenv.config();

const app: Application = express();
const PORT = process.env.PORT || 5000;

// Initialize Prisma Client
export const prisma = new PrismaClient();

// Middleware
app.use(cors({
    origin: ['http://localhost:5173', 'https://roha-bakery.vercel.app'], // Allow your frontend
    credentials: true,
}));
app.use(express.json()); // Parse JSON bodies
app.use(express.urlencoded({ extended: true }));

// --- ROUTES ---

// 1. Health Check
app.get('/', (req: Request, res: Response) => {
    res.json({
        message: 'Roha Bakery API is running! 🥐',
        status: 'OK',
        timestamp: new Date().toISOString()
    });
});

// 2. Test Database Connection
app.get('/api/db-test', async (req: Request, res: Response) => {
    try {
        await prisma.$connect();
        res.json({ message: 'Database connected successfully! ✅', db: 'Neon Postgres' });
    } catch (error) {
        res.status(500).json({ error: 'Database connection failed ❌', details: error });
    }
});

// Register Routes
app.use('/api/products', productRoutes);
app.use('/api/newsletter', newsletterRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/users', userRoutes);
app.use('/api/uploads', uploadRoutes);
app.use('/api/auth', authRoutes);

// --- START SERVER ---
const startServer = async () => {
    try {
        await prisma.$connect();
        console.log('🗄️  Database connected successfully');

        app.listen(PORT, () => {
            console.log(`🚀 Server is running on http://localhost:${PORT}`);
            console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
        });
    } catch (error) {
        console.error('❌ Failed to start server:', error);
        process.exit(1);
    }
};

// Graceful Shutdown
process.on('SIGINT', async () => {
    await prisma.$disconnect();
    console.log('\n👋 Prisma disconnected.');
    process.exit(0);
});

startServer();