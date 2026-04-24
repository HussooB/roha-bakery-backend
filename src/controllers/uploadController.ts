// src/controllers/uploadController.ts
import { Request, Response } from 'express';
import { v2 as cloudinary } from 'cloudinary';
import multer from 'multer';
import { CloudinaryStorage } from 'multer-storage-cloudinary';

// Configure Cloudinary
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Configure Multer Storage (Cloudinary)
// ✅ FIX: Cast params to 'any' to bypass strict TypeScript checks for valid Cloudinary options
const storage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
        folder: 'roha-bakery',
        allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
        transformation: [{ width: 800, height: 800, crop: 'limit' }]
    } as any, // <--- This tells TS to trust us
});

const upload = multer({ storage });

// Middleware export
export const uploadSingle = upload.single('file');
export const uploadArray = upload.array('files', 5);

// Controller Function
export const uploadFile = async (req: Request, res: Response) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: 'No file uploaded' });
        }

        res.status(200).json({
            success: true,
            message: 'File uploaded successfully',
            url: req.file.path,
            public_id: req.file.filename,
        });
    } catch (error: any) {
        console.error('Upload error:', error);
        res.status(500).json({ success: false, message: 'Upload failed', error: error.message });
    }
};