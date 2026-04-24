import { Request, Response } from 'express';
import { prisma } from '../server';
import { z } from 'zod';

const contactSchema = z.object({
    name: z.string().min(2, 'Name is required'),
    email: z.string().email('Invalid email address'),
    message: z.string().min(10, 'Message must be at least 10 characters long')
});

export const submitContactForm = async (req: Request, res: Response) => {
    try {
        const data = contactSchema.parse(req.body);

        const contact = await prisma.contactMessage.create({ data });

        res.status(201).json({ success: true, message: 'Message sent successfully', data: contact });
    } catch (error: any) {
        res.status(400).json({ success: false, message: error.errors?.map((e:any) => e.message).join(', ') || error.message });
    }
};
