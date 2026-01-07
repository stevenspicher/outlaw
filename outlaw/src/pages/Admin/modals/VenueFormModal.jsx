import React, { useState, useEffect } from 'react';
import { Modal, Button, Form, Alert } from 'react-bootstrap';
import { addVenue, updateVenue } from '../../../services/firebase/dbFunction';
import ImageUpload from '../../../components/ImageUpload';

const VenueFormModal = ({ show, onHide, venue }) => {
    const [formData, setFormData] = useState({
        name: '',
        address: '',
        website: '',
        logoUrl: ''
    });
    const [errors, setErrors] = useState({});
    const [saving, setSaving] = useState(false);
    const [submitError, setSubmitError] = useState(null);

    useEffect(() => {
        if (venue) {
            setFormData({
                name: venue.name || '',
                address: venue.address || '',
                website: venue.website || '',
                logoUrl: venue.logoUrl || ''
            });
        } else {
            setFormData({
                name: '',
                address: '',
                website: '',
                logoUrl: ''
            });
        }
        setErrors({});
        setSubmitError(null);
    }, [venue, show]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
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
            logoUrl: downloadURL
        }));
    };

    const validate = () => {
        const newErrors = {};

        if (!formData.name.trim()) {
            newErrors.name = 'Venue name is required';
        }

        if (!formData.address.trim()) {
            newErrors.address = 'Address is required';
        }

        if (!formData.website.trim()) {
            newErrors.website = 'Website is required';
        } else if (!formData.website.startsWith('http')) {
            newErrors.website = 'Website must be a valid URL (starting with http:// or https://)';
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
            if (venue) {
                // Update existing venue
                await updateVenue(venue.id, formData);
            } else {
                // Add new venue
                await addVenue(formData);
            }
            onHide();
        } catch (err) {
            setSubmitError('Error saving venue: ' + err.message);
        } finally {
            setSaving(false);
        }
    };

    return (
        <Modal show={show} onHide={onHide} size="lg">
            <Modal.Header closeButton>
                <Modal.Title>{venue ? 'Edit Venue' : 'Add New Venue'}</Modal.Title>
            </Modal.Header>
            <Modal.Body>
                {submitError && <Alert variant="danger">{submitError}</Alert>}

                <Form onSubmit={handleSubmit}>
                    <Form.Group className="mb-3">
                        <Form.Label>Venue Name *</Form.Label>
                        <Form.Control
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            isInvalid={!!errors.name}
                            placeholder="e.g., Cowboy State Brewing"
                        />
                        <Form.Control.Feedback type="invalid">
                            {errors.name}
                        </Form.Control.Feedback>
                    </Form.Group>

                    <Form.Group className="mb-3">
                        <Form.Label>Address *</Form.Label>
                        <Form.Control
                            type="text"
                            name="address"
                            value={formData.address}
                            onChange={handleChange}
                            isInvalid={!!errors.address}
                            placeholder="e.g., 316 W. Birch St. Glenrock, WY"
                        />
                        <Form.Control.Feedback type="invalid">
                            {errors.address}
                        </Form.Control.Feedback>
                    </Form.Group>

                    <Form.Group className="mb-3">
                        <Form.Label>Website *</Form.Label>
                        <Form.Control
                            type="url"
                            name="website"
                            value={formData.website}
                            onChange={handleChange}
                            isInvalid={!!errors.website}
                            placeholder="https://www.example.com"
                        />
                        <Form.Control.Feedback type="invalid">
                            {errors.website}
                        </Form.Control.Feedback>
                    </Form.Group>

                    <ImageUpload
                        label="Venue Logo"
                        currentImageUrl={formData.logoUrl}
                        onImageUploaded={handleImageUploaded}
                        storagePath="venues"
                    />
                </Form>
            </Modal.Body>
            <Modal.Footer>
                <Button variant="secondary" onClick={onHide} disabled={saving}>
                    Cancel
                </Button>
                <Button variant="primary" onClick={handleSubmit} disabled={saving}>
                    {saving ? 'Saving...' : 'Save Venue'}
                </Button>
            </Modal.Footer>
        </Modal>
    );
};

export default VenueFormModal;
