import { Request, Response } from 'express';
import { prisma } from '../server';

export const getStats = async (req: Request, res: Response) => {
    try {
        const orders = await prisma.order.findMany({
            include: { items: true },
            orderBy: { createdAt: 'desc' }
        });

        const totalOrders = orders.length;
        const totalRevenue = orders.reduce((acc, order) => acc + order.total, 0);

        const recentOrders = orders.slice(0, 5);

        res.json({
            success: true,
            data: {
                totalOrders,
                totalRevenue,
                recentOrders
            }
        });
    } catch (error: any) {
        res.status(500).json({ success: false, message: 'Error fetching stats' });
    }
};
