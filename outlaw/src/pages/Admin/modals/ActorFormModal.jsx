import React, { useState, useEffect } from 'react';
import { Modal, Button, Form, Alert, ListGroup } from 'react-bootstrap';
import { addActor, updateActor, getAllActors } from '../../../services/firebase/dbFunction';
import ImageUpload from '../../../components/ImageUpload';

const ActorFormModal = ({ show, onHide, actor, defaultShowId, shows }) => {
    const [formData, setFormData] = useState({
        showId: defaultShowId || '',
        name: '',
        bio: '',
        imageUrl: '',
        order: 1,
        isVisible: true
    });
    const [errors, setErrors] = useState({});
    const [saving, setSaving] = useState(false);
    const [submitError, setSubmitError] = useState(null);
    const [previousActors, setPreviousActors] = useState([]);
    const [showPreviousActors, setShowPreviousActors] = useState(false);

    useEffect(() => {
        if (show) {
            loadPreviousActors();
        }

        if (actor) {
            setFormData({
                showId: actor.showId || defaultShowId || '',
                name: actor.name || '',
                bio: actor.bio || '',
                imageUrl: actor.imageUrl || '',
                order: actor.order || 1,
                isVisible: actor.isVisible !== undefined ? actor.isVisible : true
            });
        } else {
            setFormData({
                showId: defaultShowId || '',
                name: '',
                bio: '',
                imageUrl: '',
                order: 1,
                isVisible: true
            });
        }
        setErrors({});
        setSubmitError(null);
        setShowPreviousActors(false);
    }, [actor, show, defaultShowId]);

    const loadPreviousActors = async () => {
        try {
            const allActors = await getAllActors();
            console.log('All actors from database:', allActors);

            // Group actors by name to show unique actors with their shows
            const actorMap = new Map();

            allActors.forEach(a => {
                if (!actorMap.has(a.name)) {
                    actorMap.set(a.name, {
                        name: a.name,
                        bio: a.bio || '',
                        imageUrl: a.imageUrl || '',
                        shows: []
                    });
                } else {
                    // If we already have this actor, prefer records with more complete information
                    const existing = actorMap.get(a.name);

                    // Update bio if current one is empty but new one isn't
                    if (!existing.bio && a.bio) {
                        existing.bio = a.bio;
                    }

                    // Update imageUrl if current one is empty but new one isn't
                    if (!existing.imageUrl && a.imageUrl) {
                        existing.imageUrl = a.imageUrl;
                    }
                }

                // Find show name
                const actorShow = shows.find(s => s.id === a.showId);
                if (actorShow) {
                    const actorEntry = actorMap.get(a.name);
                    if (!actorEntry.shows.includes(actorShow.title)) {
                        actorEntry.shows.push(actorShow.title);
                    }
                }
            });

            // Convert to array and sort by name
            const uniqueActors = Array.from(actorMap.values()).sort((a, b) =>
                a.name.localeCompare(b.name)
            );

            console.log('Unique actors for display:', uniqueActors);
            setPreviousActors(uniqueActors);
        } catch (err) {
            console.error('Error loading previous actors:', err);
        }
    };

    const handleSelectPreviousActor = (previousActor) => {
        setFormData(prev => ({
            ...prev,
            name: previousActor.name,
            bio: previousActor.bio,
            imageUrl: previousActor.imageUrl || ''
        }));
        setShowPreviousActors(false);
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : (name === 'order' ? parseInt(value) || 1 : value)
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
            imageUrl: downloadURL
        }));
    };

    const validate = () => {
        const newErrors = {};

        if (!formData.showId) {
            newErrors.showId = 'Show selection is required';
        }

        if (!formData.name.trim()) {
            newErrors.name = 'Actor name is required';
        }

        if (!formData.bio.trim()) {
            newErrors.bio = 'Actor bio is required';
        }

        if (formData.order < 1) {
            newErrors.order = 'Order must be at least 1';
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
            if (actor) {
                // Update existing actor
                await updateActor(actor.id, formData);
            } else {
                // Add new actor
                await addActor(formData);
            }
            onHide();
        } catch (err) {
            setSubmitError('Error saving actor: ' + err.message);
        } finally {
            setSaving(false);
        }
    };

    return (
        <Modal show={show} onHide={onHide} size="lg">
            <Modal.Header closeButton>
                <Modal.Title>{actor ? 'Edit Actor' : 'Add New Actor'}</Modal.Title>
            </Modal.Header>
            <Modal.Body>
                {submitError && <Alert variant="danger">{submitError}</Alert>}

                {!actor && previousActors.length > 0 && (
                    <Alert variant="info">
                        <div className="d-flex justify-content-between align-items-center">
                            <span>Adding an actor who's been in a previous show?</span>
                            <Button
                                size="sm"
                                variant="outline-primary"
                                onClick={() => setShowPreviousActors(!showPreviousActors)}
                            >
                                {showPreviousActors ? 'Hide' : 'Show'} Previous Actors
                            </Button>
                        </div>
                    </Alert>
                )}

                {showPreviousActors && (
                    <div className="mb-3">
                        <Form.Label>Select from Previous Actors</Form.Label>
                        <ListGroup style={{ maxHeight: '200px', overflowY: 'auto' }}>
                            {previousActors.map((prevActor, index) => (
                                <ListGroup.Item
                                    key={index}
                                    action
                                    onClick={() => handleSelectPreviousActor(prevActor)}
                                    style={{ cursor: 'pointer' }}
                                >
                                    <strong>{prevActor.name}</strong>
                                    <br />
                                    <small className="text-muted">
                                        Previously in: {prevActor.shows.join(', ')}
                                    </small>
                                </ListGroup.Item>
                            ))}
                        </ListGroup>
                        <small className="text-muted">Click an actor to pre-fill their information</small>
                    </div>
                )}

                <Form onSubmit={handleSubmit}>
                    <Form.Group className="mb-3">
                        <Form.Label>Show *</Form.Label>
                        <Form.Select
                            name="showId"
                            value={formData.showId}
                            onChange={handleChange}
                            isInvalid={!!errors.showId}
                        >
                            <option value="">Select a show...</option>
                            {shows.map(show => (
                                <option key={show.id} value={show.id}>
                                    {show.title}
                                </option>
                            ))}
                        </Form.Select>
                        <Form.Control.Feedback type="invalid">
                            {errors.showId}
                        </Form.Control.Feedback>
                    </Form.Group>

                    <Form.Group className="mb-3">
                        <Form.Label>Actor Name *</Form.Label>
                        <Form.Control
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            isInvalid={!!errors.name}
                            placeholder="e.g., Clint"
                        />
                        <Form.Control.Feedback type="invalid">
                            {errors.name}
                        </Form.Control.Feedback>
                    </Form.Group>

                    <Form.Group className="mb-3">
                        <Form.Label>Bio *</Form.Label>
                        <Form.Control
                            as="textarea"
                            rows={4}
                            name="bio"
                            value={formData.bio}
                            onChange={handleChange}
                            isInvalid={!!errors.bio}
                            placeholder="Actor biography..."
                        />
                        <Form.Control.Feedback type="invalid">
                            {errors.bio}
                        </Form.Control.Feedback>
                    </Form.Group>

                    <Form.Group className="mb-3">
                        <Form.Label>Display Order *</Form.Label>
                        <Form.Control
                            type="number"
                            name="order"
                            value={formData.order}
                            onChange={handleChange}
                            isInvalid={!!errors.order}
                            min="1"
                        />
                        <Form.Control.Feedback type="invalid">
                            {errors.order}
                        </Form.Control.Feedback>
                        <Form.Text className="text-muted">
                            Lower numbers appear first
                        </Form.Text>
                    </Form.Group>

                    <Form.Group className="mb-3">
                        <Form.Check
                            type="checkbox"
                            name="isVisible"
                            label="Visible (Display on public site)"
                            checked={formData.isVisible}
                            onChange={handleChange}
                        />
                    </Form.Group>

                    <ImageUpload
                        label="Actor Photo"
                        currentImageUrl={formData.imageUrl}
                        onImageUploaded={handleImageUploaded}
                        storagePath="actors"
                    />
                </Form>
            </Modal.Body>
            <Modal.Footer>
                <Button variant="secondary" onClick={onHide} disabled={saving}>
                    Cancel
                </Button>
                <Button variant="primary" onClick={handleSubmit} disabled={saving}>
                    {saving ? 'Saving...' : 'Save Actor'}
                </Button>
            </Modal.Footer>
        </Modal>
    );
};

export default ActorFormModal;
