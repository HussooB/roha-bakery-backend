import { Response } from 'express';
import { prisma } from '../server';
import { AuthRequest } from '../middleware/authMiddleware';
import { z } from 'zod';

const updateProfileSchema = z.object({
    name: z.string().optional(),
    phone: z.string().optional(),
    address: z.string().optional()
});

export const getProfile = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            return res.status(401).json({ success: false, message: 'Not authorized' });
        }

        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: { id: true, name: true, email: true, phone: true, address: true, role: true, createdAt: true }
        });

        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        res.json({ success: true, data: user });
    } catch (error: any) {
        res.status(500).json({ success: false, message: 'Error fetching profile' });
    }
};

export const updateProfile = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            return res.status(401).json({ success: false, message: 'Not authorized' });
        }

        const data = updateProfileSchema.parse(req.body);

        const user = await prisma.user.update({
            where: { id: userId },
            data,
            select: { id: true, name: true, email: true, phone: true, address: true, role: true, createdAt: true }
        });

        res.json({ success: true, message: 'Profile updated', data: user });
    } catch (error: any) {
        res.status(400).json({ success: false, message: error.message || 'Error updating profile' });
    }
};
