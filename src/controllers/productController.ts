// src/controllers/productController.ts
import { Request, Response } from 'express';
import { prisma } from '../server';

// Get All Products (with optional category filter)
export const getAllProducts = async (req: Request, res: Response) => {
    try {
        const { category, bestSeller } = req.query;

        const whereClause: any = {};

        // Fix: Ensure category is a string
        if (category && typeof category === 'string') {
            whereClause.category = category;
        }

        if (bestSeller === 'true') {
            whereClause.bestSeller = true;
        }

        const products = await prisma.product.findMany({
            where: whereClause,
            include: {
                categoryRel: true,
            },
            orderBy: {
                createdAt: 'desc',
            },
        });

        res.json({
            success: true,
            count: products.length,
            data: products,
        });
    } catch (error) {
        console.error('Error fetching products:', error);
        res.status(500).json({
            success: false,
            message: 'Server Error',
            error: error instanceof Error ? error.message : 'Unknown error',
        });
    }
};

// Get Single Product by ID
export const getProductById = async (req: Request, res: Response) => {
    try {
        // ✅ FIX: Explicitly cast id to string
        const { id } = req.params as { id: string };

        const product = await prisma.product.findUnique({
            where: { id }, // Now TypeScript knows 'id' is a string
            include: {
                categoryRel: true,
            },
        });

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found',
            });
        }

        res.json({
            success: true,
            data: product,
        });
    } catch (error) {
        console.error('Error fetching product:', error);
        res.status(500).json({
            success: false,
            message: 'Server Error',
            error: error instanceof Error ? error.message : 'Unknown error',
        });
    }
};

// Create Product (Admin Only)
export const createProduct = async (req: Request, res: Response) => {
    try {
        const { name, description, longDesc, price, oldPrice, image, images, category, bestSeller, inStock, categoryId } = req.body;

        // Basic validation
        if (!name || !price || !image) {
            return res.status(400).json({
                success: false,
                message: 'Name, price, and image are required',
            });
        }

        const product = await prisma.product.create({
            data: {
                name,
                description,
                longDesc,
                price: parseFloat(price),
                oldPrice: oldPrice ? parseFloat(oldPrice) : null,
                image,
                images: images || [],
                category,
                categoryId,
                bestSeller: bestSeller || false,
                inStock: inStock !== undefined ? inStock : true,
            },
        });

        res.status(201).json({
            success: true,
            message: 'Product created successfully',
            data: product,
        });
    } catch (error) {
        console.error('Error creating product:', error);
        res.status(500).json({
            success: false,
            message: 'Server Error',
            error: error instanceof Error ? error.message : 'Unknown error',
        });
    }
};

// Update Product (Admin Only)
export const updateProduct = async (req: Request, res: Response) => {
    try {
        const { id } = req.params as { id: string };
        const { name, description, longDesc, price, oldPrice, image, images, category, bestSeller, inStock, categoryId } = req.body;

        const dataToUpdate: any = {};
        
        if (name !== undefined) dataToUpdate.name = name;
        if (description !== undefined) dataToUpdate.description = description;
        if (longDesc !== undefined) dataToUpdate.longDesc = longDesc;
        if (price !== undefined) dataToUpdate.price = parseFloat(price);
        if (oldPrice !== undefined) dataToUpdate.oldPrice = oldPrice !== null ? parseFloat(oldPrice) : null;
        if (image !== undefined) dataToUpdate.image = image;
        if (images !== undefined) dataToUpdate.images = images;
        if (category !== undefined) dataToUpdate.category = category;
        if (categoryId !== undefined) dataToUpdate.categoryId = categoryId;
        if (bestSeller !== undefined) dataToUpdate.bestSeller = bestSeller;
        if (inStock !== undefined) dataToUpdate.inStock = inStock;

        const product = await prisma.product.update({
            where: { id },
            data: dataToUpdate,
        });

        res.json({
            success: true,
            message: 'Product updated successfully',
            data: product,
        });
    } catch (error) {
        console.error('Error updating product:', error);
        
        // Handle Prisma "Record to update not found" error
        if (error instanceof Error && error.message.includes('Record to update not found')) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }

        res.status(500).json({
            success: false,
            message: 'Server Error',
            error: error instanceof Error ? error.message : 'Unknown error',
        });
    }
};

// Delete Product (Admin Only)
export const deleteProduct = async (req: Request, res: Response) => {
    try {
        const { id } = req.params as { id: string };

        await prisma.product.delete({
            where: { id },
        });

        res.json({
            success: true,
            message: 'Product deleted successfully',
        });
    } catch (error) {
        console.error('Error deleting product:', error);

        if (error instanceof Error && error.message.includes('Record to delete does not exist')) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }

        res.status(500).json({
            success: false,
            message: 'Server Error',
            error: error instanceof Error ? error.message : 'Unknown error',
        });
    }
};