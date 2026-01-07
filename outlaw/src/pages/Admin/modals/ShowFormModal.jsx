import React, { useState, useEffect } from 'react';
import { Modal, Button, Form, Alert } from 'react-bootstrap';
import { addShow, updateShow } from '../../../services/firebase/dbFunction';
import ImageUpload from '../../../components/ImageUpload';

const ShowFormModal = ({ show, onHide, showData }) => {
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        posterUrl: '',
        isActive: false
    });
    const [errors, setErrors] = useState({});
    const [saving, setSaving] = useState(false);
    const [submitError, setSubmitError] = useState(null);

    useEffect(() => {
        if (showData) {
            setFormData({
                title: showData.title || '',
                description: showData.description || '',
                posterUrl: showData.posterUrl || '',
                isActive: showData.isActive || false
            });
        } else {
            setFormData({
                title: '',
                description: '',
                posterUrl: '',
                isActive: false
            });
        }
        setErrors({});
        setSubmitError(null);
    }, [showData, show]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
        // Clear error for this field
        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: null
            }));
        }
    };

    const handleImageUploaded = (downloadURL) => {
        setFormData(prev => ({
            ...prev,
            posterUrl: downloadURL
        }));
    };

    const validate = () => {
        const newErrors = {};

        if (!formData.title.trim()) {
            newErrors.title = 'Show title is required';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validate()) {
            return;
        }

        setSaving(true);
        setSubmitError(null);

        try {
            console.log('Saving show with data:', formData);

            if (showData) {
                // Update existing show
                console.log('Updating show with ID:', showData.id);
                await updateShow(showData.id, formData);
                console.log('Show updated successfully');
            } else {
                // Add new show
                console.log('Adding new show');
                const newShowId = await addShow(formData);
                console.log('Show added successfully with ID:', newShowId);
            }
            onHide();
        } catch (err) {
            console.error('Error saving show:', err);
            setSubmitError('Error saving show: ' + err.message);
        } finally {
            setSaving(false);
        }
    };

    return (
        <Modal show={show} onHide={onHide} size="lg">
            <Modal.Header closeButton>
                <Modal.Title>{showData ? 'Edit Show' : 'Add New Show'}</Modal.Title>
            </Modal.Header>
            <Modal.Body>
                {submitError && <Alert variant="danger">{submitError}</Alert>}

                <Form onSubmit={handleSubmit}>
                    <Form.Group className="mb-3">
                        <Form.Label>Show Title *</Form.Label>
                        <Form.Control
                            type="text"
                            name="title"
                            value={formData.title}
                            onChange={handleChange}
                            isInvalid={!!errors.title}
                            placeholder="e.g., Molly Howard"
                        />
                        <Form.Control.Feedback type="invalid">
                            {errors.title}
                        </Form.Control.Feedback>
                    </Form.Group>

                    <Form.Group className="mb-3">
                        <Form.Label>Description</Form.Label>
                        <Form.Control
                            as="textarea"
                            rows={3}
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            placeholder="Brief description of the show..."
                        />
                    </Form.Group>

                    <Form.Group className="mb-3">
                        <Form.Check
                            type="checkbox"
                            name="isActive"
                            label="Active (Display on public site)"
                            checked={formData.isActive}
                            onChange={handleChange}
                        />
                    </Form.Group>

                    <ImageUpload
                        label="Show Poster"
                        currentImageUrl={formData.posterUrl}
                        onImageUploaded={handleImageUploaded}
                        storagePath="shows"
                    />
                </Form>
            </Modal.Body>
            <Modal.Footer>
                <Button variant="secondary" onClick={onHide} disabled={saving}>
                    Cancel
                </Button>
                <Button variant="primary" type="submit" onClick={handleSubmit} disabled={saving}>
                    {saving ? 'Saving...' : 'Save Show'}
                </Button>
            </Modal.Footer>
        </Modal>
    );
};

export default ShowFormModal;
