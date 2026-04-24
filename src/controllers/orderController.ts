// src/controllers/orderController.ts
import { Request, Response } from 'express';
import { prisma } from '../server';
import { AuthRequest } from '../middleware/authMiddleware';
import { z } from 'zod';

const orderSchema = z.object({
    customerName: z.string().optional(),
    customerEmail: z.string().email().optional(),
    customerPhone: z.string().optional(),
    deliveryPoint: z.string().optional(),
    deliveryDate: z.string().optional(),
    paymentMethod: z.string().optional(),
    transactionId: z.string().optional(),
    receiptUrl: z.string().optional(),
    total: z.number().min(0),
    deliveryFee: z.number().default(0),
    items: z.array(z.object({
        productId: z.string(),
        quantity: z.number().min(1),
        price: z.number().min(0)
    })).min(1, 'Order must contain at least one item')
});

export const createOrder = async (req: AuthRequest, res: Response) => {
    try {
        const data = orderSchema.parse(req.body);
        const userId = req.user?.id; // Optional if guest checkout is allowed

        const order = await prisma.order.create({
            data: {
                userId,
                customerName: data.customerName,
                customerEmail: data.customerEmail,
                customerPhone: data.customerPhone,
                deliveryPoint: data.deliveryPoint,
                deliveryDate: data.deliveryDate ? new Date(data.deliveryDate) : null,
                paymentMethod: data.paymentMethod,
                transactionId: data.transactionId,
                receiptUrl: data.receiptUrl,
                total: data.total,
                deliveryFee: data.deliveryFee,
                items: {
                    create: data.items.map(item => ({
                        productId: item.productId,
                        quantity: item.quantity,
                        price: item.price
                    }))
                }
            },
            include: { items: true }
        });
        res.status(201).json({ success: true, message: 'Order created', data: order });
    } catch (error: any) {
        res.status(400).json({ success: false, message: error.message || 'Error creating order' });
    }
};

export const getAllOrders = async (req: Request, res: Response) => {
    try {
        const orders = await prisma.order.findMany({
            include: { items: true },
            orderBy: { createdAt: 'desc' }
        });
        res.json({ success: true, data: orders });
    } catch (error: any) {
        res.status(500).json({ success: false, message: 'Error fetching orders' });
    }
};

export const getMyOrders = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            return res.status(401).json({ success: false, message: 'Not authorized' });
        }
        const orders = await prisma.order.findMany({
            where: { userId },
            include: { items: true },
            orderBy: { createdAt: 'desc' }
        });
        res.json({ success: true, data: orders });
    } catch (error: any) {
        res.status(500).json({ success: false, message: 'Error fetching your orders' });
    }
};

export const updateOrderStatus = async (req: Request, res: Response) => {
    try {
        // ✅ FIX: Explicitly cast id to string
        const { id } = req.params as { id: string };
        const { status } = req.body;

        const order = await prisma.order.update({
            where: { id }, // Now TS knows 'id' is a string
            data: { status }
        });
        res.json({ success: true, message: 'Order status updated', data: order });
    } catch (error: any) {
        res.status(400).json({ success: false, message: 'Error updating order status' });
    }
};

export const deleteOrder = async (req: Request, res: Response) => {
    try {
        // ✅ FIX: Explicitly cast id to string
        const { id } = req.params as { id: string };

        await prisma.order.delete({
            where: { id } // Now TS knows 'id' is a string
        });
        res.json({ success: true, message: 'Order deleted' });
    } catch (error: any) {
        res.status(400).json({ success: false, message: 'Error deleting order' });
    }
};