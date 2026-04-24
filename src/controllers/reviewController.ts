// src/controllers/reviewController.ts
import { Request, Response } from 'express';
import { prisma } from '../server';
import { AuthRequest } from '../middleware/authMiddleware';
import { z } from 'zod';

const reviewSchema = z.object({
    rating: z.number().min(1).max(5),
    comment: z.string().optional()
});

export const addReview = async (req: AuthRequest, res: Response) => {
    try {
        // ✅ FIX: Explicitly cast id to string immediately
        const { id } = req.params as { id: string };
        const productId = id;

        const userId = req.user?.id;
        if (!userId) {
            return res.status(401).json({ success: false, message: 'Not authorized' });
        }

        const data = reviewSchema.parse(req.body);

        // ✅ FIX: Added 'data:' property name back
        const review = await prisma.review.create({
            data: {
                rating: data.rating,
                comment: data.comment,
                productId,
                userId
            }
        });

        // Update product average rating
        const productReviews = await prisma.review.findMany({
            where: { productId }
        });

        const avgRating = productReviews.reduce((acc, curr) => acc + curr.rating, 0) / productReviews.length;

        // ✅ FIX: Added 'data:' property name back
        await prisma.product.update({
            where: { id: productId },
            data: { rating: avgRating }
        });

        res.status(201).json({ success: true, message: 'Review added', data: review });
    } catch (error: any) {
        res.status(400).json({ success: false, message: error.message || 'Error adding review' });
    }
};

export const getRelatedProducts = async (req: Request, res: Response) => {
    try {
        // ✅ FIX: Explicitly cast id to string immediately
        const { id } = req.params as { id: string };
        const productId = id;

        const product = await prisma.product.findUnique({
            where: { id: productId }
        });

        if (!product || !product.category) {
            return res.json({ success: true, data: [] });
        }

        const related = await prisma.product.findMany({
            where: {
                category: product.category,
                id: { not: productId }
            },
            take: 4
        });

        res.json({ success: true, data: related });
    } catch (error: any) {
        res.status(500).json({ success: false, message: 'Error fetching related products' });
    }
};