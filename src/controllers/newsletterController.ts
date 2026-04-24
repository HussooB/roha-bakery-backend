import { Request, Response } from 'express';
import { prisma } from '../server';
import { z } from 'zod';

const subscriberSchema = z.object({
    email: z.string().email('Invalid email address')
});

export const subscribeNewsletter = async (req: Request, res: Response) => {
    try {
        const { email } = subscriberSchema.parse(req.body);

        const existing = await prisma.subscriber.findUnique({ where: { email } });
        if (existing) {
            return res.status(400).json({ success: false, message: 'Email already subscribed' });
        }

        const subscriber = await prisma.subscriber.create({
            data: { email }
        });

        res.status(201).json({ success: true, message: 'Subscribed successfully', data: subscriber });
    } catch (error: any) {
        res.status(400).json({ success: false, message: error.errors ? error.errors[0].message : error.message });
    }
};
