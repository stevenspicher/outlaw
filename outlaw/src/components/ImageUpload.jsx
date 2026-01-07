import React, { useState, useEffect } from 'react';
import { Form, Button, Image } from 'react-bootstrap';
import { uploadImage } from '../services/firebase/dbFunction';

const ImageUpload = ({ onImageUploaded, currentImageUrl, storagePath, label = "Image" }) => {
    const [selectedFile, setSelectedFile] = useState(null);
    const [preview, setPreview] = useState(currentImageUrl || null);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState(null);

    // Update preview when currentImageUrl changes
    useEffect(() => {
        setPreview(currentImageUrl || null);
    }, [currentImageUrl]);

    const handleFileSelect = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Validate file type
        const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
        if (!validTypes.includes(file.type)) {
            setError('Please select a valid image file (JPG, PNG, or GIF)');
            return;
        }

        // Validate file size (5MB max)
        if (file.size > 5 * 1024 * 1024) {
            setError('File size must be less than 5MB');
            return;
        }

        setError(null);
        setSelectedFile(file);

        // Create preview
        const reader = new FileReader();
        reader.onloadend = () => {
            setPreview(reader.result);
        };
        reader.readAsDataURL(file);

        // Auto-upload immediately after selection
        await handleUpload(file);
    };

    const handleUpload = async (fileToUpload) => {
        const file = fileToUpload || selectedFile;
        if (!file) {
            setError('Please select a file first');
            return;
        }

        setUploading(true);
        setError(null);

        try {
            // Create unique filename
            const timestamp = Date.now();
            const fileName = `${timestamp}_${file.name}`;
            const fullPath = `${storagePath}/${fileName}`;

            // Upload to Firebase Storage
            const downloadURL = await uploadImage(file, fullPath);

            // Notify parent component
            if (onImageUploaded) {
                onImageUploaded(downloadURL);
            }

            setUploading(false);
        } catch (err) {
            setError('Error uploading image: ' + err.message);
            setUploading(false);
        }
    };

    return (
        <div className="image-upload-component">
            <Form.Group className="mb-3">
                <Form.Label>{label}</Form.Label>
                <Form.Control
                    type="file"
                    accept="image/*"
                    onChange={handleFileSelect}
                    disabled={uploading}
                />
                {error && <div className="text-danger mt-2">{error}</div>}
            </Form.Group>

            {preview && (
                <div className="mb-3">
                    <Image
                        src={preview}
                        alt="Preview"
                        thumbnail
                        style={{ maxWidth: '300px', maxHeight: '300px' }}
                    />
                </div>
            )}

            {uploading && (
                <div className="text-primary mb-3">
                    Uploading image...
                </div>
            )}
        </div>
    );
};

export default ImageUpload;
