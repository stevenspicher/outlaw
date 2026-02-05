import React, { useState, useEffect } from 'react';
import { Modal, Button, Form, Alert, Row, Col } from 'react-bootstrap';
import { addPerformance, updatePerformance, getVenues } from '../../../services/firebase/dbFunction';
import { Timestamp } from 'firebase/firestore';

const PerformanceFormModal = ({ show, onHide, performance, defaultShowId, shows }) => {
    const [venues, setVenues] = useState([]);
    const [formData, setFormData] = useState({
        showId: defaultShowId || '',
        venueId: '',
        performanceDate: '',
        menu: '',
        ticketCost: '',
        ticketPairs: false,
        pairPrice: '',
        offerVipPricing: false,
        vipTicketCost: '',
        vipPairPrice: '',
        color: 'blue',
        showOptions: false,
        optionsList: [],
        showGlutenFreeOption: false,
        showVeganOption: false,
        showCheckout: true,
        isVisible: true
    });
    const [mealOption, setMealOption] = useState({ value: '', label: '' });
    const [errors, setErrors] = useState({});
    const [saving, setSaving] = useState(false);
    const [submitError, setSubmitError] = useState(null);

    useEffect(() => {
        if (show) {
            loadVenues();
        }
    }, [show]);

    useEffect(() => {
        if (performance) {
            const date = performance.performanceDate?.toDate ? performance.performanceDate.toDate() : new Date(performance.performanceDate);
            // Format in local timezone, not UTC
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            const hours = String(date.getHours()).padStart(2, '0');
            const minutes = String(date.getMinutes()).padStart(2, '0');
            const formattedDate = `${year}-${month}-${day}T${hours}:${minutes}`;

            setFormData({
                showId: performance.showId || defaultShowId || '',
                venueId: performance.venueId || '',
                performanceDate: formattedDate,
                menu: performance.menu || '',
                ticketCost: performance.ticketCost?.toString() || '',
                ticketPairs: performance.ticketPairs || false,
                pairPrice: performance.pairPrice?.toString() || '',
                offerVipPricing: performance.offerVipPricing || false,
                vipTicketCost: performance.vipTicketCost?.toString() || '',
                vipPairPrice: performance.vipPairPrice?.toString() || '',
                color: performance.color || 'blue',
                showOptions: performance.showOptions || false,
                optionsList: performance.optionsList || [],
                showGlutenFreeOption: performance.showGlutenFreeOption || false,
                showVeganOption: performance.showVeganOption || false,
                showCheckout: performance.showCheckout !== undefined ? performance.showCheckout : true,
                isVisible: performance.isVisible !== undefined ? performance.isVisible : true
            });
        } else {
            setFormData({
                showId: defaultShowId || '',
                venueId: '',
                performanceDate: '',
                menu: '',
                ticketCost: '',
                ticketPairs: false,
                pairPrice: '',
                offerVipPricing: false,
                vipTicketCost: '',
                vipPairPrice: '',
                color: 'blue',
                showOptions: false,
                optionsList: [],
                showGlutenFreeOption: false,
                showVeganOption: false,
                showCheckout: true,
                isVisible: true
            });
        }
        setErrors({});
        setSubmitError(null);
    }, [performance, show, defaultShowId]);

    const loadVenues = async () => {
        try {
            const data = await getVenues();
            setVenues(data);
        } catch (err) {
            setSubmitError('Error loading venues: ' + err.message);
        }
    };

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

    const handleAddMealOption = () => {
        if (!mealOption.label.trim() || !mealOption.value) {
            return;
        }

        setFormData(prev => ({
            ...prev,
            optionsList: [...prev.optionsList, {
                value: parseInt(mealOption.value),
                label: mealOption.label
            }]
        }));
        setMealOption({ value: '', label: '' });
    };

    const handleRemoveMealOption = (index) => {
        setFormData(prev => ({
            ...prev,
            optionsList: prev.optionsList.filter((_, i) => i !== index)
        }));
    };

    const validate = () => {
        const newErrors = {};

        if (!formData.showId) {
            newErrors.showId = 'Show selection is required';
        }

        if (!formData.venueId) {
            newErrors.venueId = 'Venue selection is required';
        }

        if (!formData.performanceDate) {
            newErrors.performanceDate = 'Performance date is required';
        }

        if (!formData.ticketCost || parseFloat(formData.ticketCost) <= 0) {
            newErrors.ticketCost = 'Valid ticket cost is required';
        }

        if (formData.ticketPairs && (!formData.pairPrice || parseFloat(formData.pairPrice) <= 0)) {
            newErrors.pairPrice = 'Valid pair price is required when ticket pairs are enabled';
        }

        if (formData.offerVipPricing && (!formData.vipTicketCost || parseFloat(formData.vipTicketCost) <= 0)) {
            newErrors.vipTicketCost = 'Valid VIP ticket cost is required when VIP pricing is enabled';
        }

        if (formData.ticketPairs && formData.offerVipPricing && (!formData.vipPairPrice || parseFloat(formData.vipPairPrice) <= 0)) {
            newErrors.vipPairPrice = 'Valid VIP pair price is required when both pair pricing and VIP pricing are enabled';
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
            const performanceData = {
                ...formData,
                performanceDate: Timestamp.fromDate(new Date(formData.performanceDate)),
                ticketCost: parseFloat(formData.ticketCost),
                pairPrice: formData.ticketPairs ? parseFloat(formData.pairPrice) : 0,
                vipTicketCost: formData.offerVipPricing ? parseFloat(formData.vipTicketCost) : 0,
                vipPairPrice: (formData.ticketPairs && formData.offerVipPricing) ? parseFloat(formData.vipPairPrice) : 0
            };

            if (performance) {
                // Update existing performance
                await updatePerformance(performance.id, performanceData);
            } else {
                // Add new performance
                await addPerformance(performanceData);
            }
            onHide();
        } catch (err) {
            setSubmitError('Error saving performance: ' + err.message);
        } finally {
            setSaving(false);
        }
    };

    return (
        <Modal show={show} onHide={onHide} size="lg">
            <Modal.Header closeButton>
                <Modal.Title>{performance ? 'Edit Performance' : 'Add New Performance'}</Modal.Title>
            </Modal.Header>
            <Modal.Body style={{ maxHeight: '70vh', overflowY: 'auto' }}>
                {submitError && <Alert variant="danger">{submitError}</Alert>}

                <Form onSubmit={handleSubmit}>
                    <Row>
                        <Col md={6}>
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
                        </Col>

                        <Col md={6}>
                            <Form.Group className="mb-3">
                                <Form.Label>Venue *</Form.Label>
                                <Form.Select
                                    name="venueId"
                                    value={formData.venueId}
                                    onChange={handleChange}
                                    isInvalid={!!errors.venueId}
                                >
                                    <option value="">Select a venue...</option>
                                    {venues.map(venue => (
                                        <option key={venue.id} value={venue.id}>
                                            {venue.name}
                                        </option>
                                    ))}
                                </Form.Select>
                                <Form.Control.Feedback type="invalid">
                                    {errors.venueId}
                                </Form.Control.Feedback>
                            </Form.Group>
                        </Col>
                    </Row>

                    <Form.Group className="mb-3">
                        <Form.Label>Performance Date & Time *</Form.Label>
                        <Form.Control
                            type="datetime-local"
                            name="performanceDate"
                            value={formData.performanceDate}
                            onChange={handleChange}
                            isInvalid={!!errors.performanceDate}
                        />
                        <Form.Control.Feedback type="invalid">
                            {errors.performanceDate}
                        </Form.Control.Feedback>
                    </Form.Group>

                    <Form.Group className="mb-3">
                        <Form.Label>Menu</Form.Label>
                        <Form.Control
                            as="textarea"
                            rows={3}
                            name="menu"
                            value={formData.menu}
                            onChange={handleChange}
                            placeholder="e.g., Buffet Pizza and Subs, Dessert and a drink"
                        />
                    </Form.Group>

                    <Row>
                        <Col md={6}>
                            <Form.Group className="mb-3">
                                <Form.Label>Ticket Cost *</Form.Label>
                                <Form.Control
                                    type="number"
                                    step="0.01"
                                    name="ticketCost"
                                    value={formData.ticketCost}
                                    onChange={handleChange}
                                    isInvalid={!!errors.ticketCost}
                                    placeholder="45.00"
                                />
                                <Form.Control.Feedback type="invalid">
                                    {errors.ticketCost}
                                </Form.Control.Feedback>
                            </Form.Group>
                        </Col>

                        <Col md={6}>
                            <Form.Group className="mb-3">
                                <Form.Check
                                    type="checkbox"
                                    name="ticketPairs"
                                    label="Offer pair pricing"
                                    checked={formData.ticketPairs}
                                    onChange={handleChange}
                                    className="mt-4"
                                />
                            </Form.Group>
                        </Col>
                    </Row>

                    {formData.ticketPairs && (
                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Pair Price *</Form.Label>
                                    <Form.Control
                                        type="number"
                                        step="0.01"
                                        name="pairPrice"
                                        value={formData.pairPrice}
                                        onChange={handleChange}
                                        isInvalid={!!errors.pairPrice}
                                        placeholder="80.00"
                                    />
                                    <Form.Control.Feedback type="invalid">
                                        {errors.pairPrice}
                                    </Form.Control.Feedback>
                                </Form.Group>
                            </Col>
                        </Row>
                    )}

                    <Row>
                        <Col md={6}>
                            <Form.Group className="mb-3">
                                <Form.Check
                                    type="checkbox"
                                    name="offerVipPricing"
                                    label="Offer VIP pricing"
                                    checked={formData.offerVipPricing}
                                    onChange={handleChange}
                                />
                            </Form.Group>
                        </Col>
                    </Row>

                    {formData.offerVipPricing && (
                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>VIP Ticket Cost *</Form.Label>
                                    <Form.Control
                                        type="number"
                                        step="0.01"
                                        name="vipTicketCost"
                                        value={formData.vipTicketCost}
                                        onChange={handleChange}
                                        isInvalid={!!errors.vipTicketCost}
                                        placeholder="75.00"
                                    />
                                    <Form.Control.Feedback type="invalid">
                                        {errors.vipTicketCost}
                                    </Form.Control.Feedback>
                                </Form.Group>
                            </Col>
                            {formData.ticketPairs && (
                                <Col md={6}>
                                    <Form.Group className="mb-3">
                                        <Form.Label>VIP Pair Price *</Form.Label>
                                        <Form.Control
                                            type="number"
                                            step="0.01"
                                            name="vipPairPrice"
                                            value={formData.vipPairPrice}
                                            onChange={handleChange}
                                            isInvalid={!!errors.vipPairPrice}
                                            placeholder="130.00"
                                        />
                                        <Form.Control.Feedback type="invalid">
                                            {errors.vipPairPrice}
                                        </Form.Control.Feedback>
                                    </Form.Group>
                                </Col>
                            )}
                        </Row>
                    )}

                    <Form.Group className="mb-3">
                        <Form.Label>Calendar Color</Form.Label>
                        <Form.Select
                            name="color"
                            value={formData.color}
                            onChange={handleChange}
                        >
                            <option value="blue">Blue</option>
                            <option value="red">Red</option>
                            <option value="green">Green</option>
                            <option value="yellow">Yellow</option>
                            <option value="purple">Purple</option>
                        </Form.Select>
                    </Form.Group>

                    <Form.Group className="mb-3">
                        <Form.Check
                            type="checkbox"
                            name="showOptions"
                            label="Show meal options"
                            checked={formData.showOptions}
                            onChange={handleChange}
                        />
                    </Form.Group>

                    {formData.showOptions && (
                        <div className="mb-3">
                            <Form.Label>Meal Options</Form.Label>
                            <Row className="mb-2">
                                <Col md={3}>
                                    <Form.Control
                                        type="number"
                                        placeholder="Value"
                                        value={mealOption.value}
                                        onChange={(e) => setMealOption(prev => ({ ...prev, value: e.target.value }))}
                                    />
                                </Col>
                                <Col md={7}>
                                    <Form.Control
                                        type="text"
                                        placeholder="Label"
                                        value={mealOption.label}
                                        onChange={(e) => setMealOption(prev => ({ ...prev, label: e.target.value }))}
                                    />
                                </Col>
                                <Col md={2}>
                                    <Button variant="secondary" onClick={handleAddMealOption} size="sm">
                                        Add
                                    </Button>
                                </Col>
                            </Row>
                            {formData.optionsList.length > 0 && (
                                <div className="border p-2">
                                    {formData.optionsList.map((option, index) => (
                                        <div key={index} className="d-flex justify-content-between align-items-center mb-1">
                                            <span>{option.value}: {option.label}</span>
                                            <Button
                                                variant="danger"
                                                size="sm"
                                                onClick={() => handleRemoveMealOption(index)}
                                            >
                                                Remove
                                            </Button>
                                        </div>
                                    ))}
                                </div>
                            )}

                            <Row className="mt-3">
                                <Col md={6}>
                                    <Form.Group className="mb-3">
                                        <Form.Check
                                            type="checkbox"
                                            name="showGlutenFreeOption"
                                            label="Show Gluten Free option"
                                            checked={formData.showGlutenFreeOption}
                                            onChange={handleChange}
                                        />
                                    </Form.Group>
                                </Col>
                                <Col md={6}>
                                    <Form.Group className="mb-3">
                                        <Form.Check
                                            type="checkbox"
                                            name="showVeganOption"
                                            label="Show Vegan option"
                                            checked={formData.showVeganOption}
                                            onChange={handleChange}
                                        />
                                    </Form.Group>
                                </Col>
                            </Row>
                        </div>
                    )}

                    <Form.Group className="mb-3">
                        <Form.Check
                            type="checkbox"
                            name="showCheckout"
                            label="Enable ticket sales"
                            checked={formData.showCheckout}
                            onChange={handleChange}
                        />
                    </Form.Group>

                    <Form.Group className="mb-3">
                        <Form.Check
                            type="checkbox"
                            name="isVisible"
                            label="Visible on calendar"
                            checked={formData.isVisible}
                            onChange={handleChange}
                        />
                    </Form.Group>
                </Form>
            </Modal.Body>
            <Modal.Footer>
                <Button variant="secondary" onClick={onHide} disabled={saving}>
                    Cancel
                </Button>
                <Button variant="primary" onClick={handleSubmit} disabled={saving}>
                    {saving ? 'Saving...' : 'Save Performance'}
                </Button>
            </Modal.Footer>
        </Modal>
    );
};

export default PerformanceFormModal;
