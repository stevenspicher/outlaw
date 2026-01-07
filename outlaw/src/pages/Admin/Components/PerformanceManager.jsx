import React, { useState, useEffect } from 'react';
import { Button, Table, Spinner, Alert, Form, Badge } from 'react-bootstrap';
import { getShows, getPerformancesByShow, deletePerformance, getVenue } from '../../../services/firebase/dbFunction';
import PerformanceFormModal from '../modals/PerformanceFormModal';

const PerformanceManager = () => {
    const [shows, setShows] = useState([]);
    const [selectedShowId, setSelectedShowId] = useState('');
    const [performances, setPerformances] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [editingPerformance, setEditingPerformance] = useState(null);

    useEffect(() => {
        loadShows();
    }, []);

    useEffect(() => {
        if (selectedShowId) {
            loadPerformances();
        } else {
            setPerformances([]);
        }
    }, [selectedShowId]);

    const loadShows = async () => {
        try {
            setLoading(true);
            const data = await getShows();
            setShows(data);
            if (data.length > 0) {
                setSelectedShowId(data[0].id);
            }
            setError(null);
        } catch (err) {
            setError('Error loading shows: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    const loadPerformances = async () => {
        try {
            const data = await getPerformancesByShow(selectedShowId);

            // Fetch venue names for each performance
            const performancesWithVenues = await Promise.all(
                data.map(async (performance) => {
                    try {
                        const venue = await getVenue(performance.venueId);
                        return { ...performance, venueName: venue.name };
                    } catch {
                        return { ...performance, venueName: 'Unknown Venue' };
                    }
                })
            );

            setPerformances(performancesWithVenues);
            setError(null);
        } catch (err) {
            setError('Error loading performances: ' + err.message);
        }
    };

    const handleAdd = () => {
        setEditingPerformance(null);
        setShowModal(true);
    };

    const handleEdit = (performance) => {
        setEditingPerformance(performance);
        setShowModal(true);
    };

    const handleDelete = async (performanceId) => {
        if (!window.confirm('Are you sure you want to delete this performance?')) {
            return;
        }

        try {
            await deletePerformance(performanceId);
            loadPerformances();
        } catch (err) {
            setError('Error deleting performance: ' + err.message);
        }
    };

    const handleModalClose = () => {
        setShowModal(false);
        setEditingPerformance(null);
        loadPerformances();
    };

    const formatDate = (timestamp) => {
        if (!timestamp) return 'N/A';
        const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    if (loading) {
        return (
            <div className="text-center p-5">
                <Spinner animation="border" />
            </div>
        );
    }

    if (shows.length === 0) {
        return (
            <Alert variant="warning" className="m-3">
                No shows found. Please create a show first before adding performances.
            </Alert>
        );
    }

    return (
        <div className="performance-manager p-3">
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h2>Performance Management</h2>
                <Button variant="primary" onClick={handleAdd} disabled={!selectedShowId}>
                    Add New Performance
                </Button>
            </div>

            <Form.Group className="mb-3">
                <Form.Label>Select Show</Form.Label>
                <Form.Select
                    value={selectedShowId}
                    onChange={(e) => setSelectedShowId(e.target.value)}
                >
                    {shows.map(show => (
                        <option key={show.id} value={show.id}>
                            {show.title}
                        </option>
                    ))}
                </Form.Select>
            </Form.Group>

            {error && <Alert variant="danger">{error}</Alert>}

            {performances.length === 0 ? (
                <Alert variant="info">
                    No performances found for this show. Click "Add New Performance" to get started.
                </Alert>
            ) : (
                <Table striped bordered hover responsive>
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Venue</th>
                            <th>Price</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {performances.map((performance) => (
                            <tr key={performance.id}>
                                <td>{formatDate(performance.performanceDate)}</td>
                                <td>{performance.venueName}</td>
                                <td>
                                    ${performance.ticketCost}
                                    {performance.ticketPairs && ` (${performance.pairPrice} for 2)`}
                                </td>
                                <td>
                                    {performance.isVisible ? (
                                        <Badge bg="success">Visible</Badge>
                                    ) : (
                                        <Badge bg="secondary">Hidden</Badge>
                                    )}
                                    {performance.showCheckout && (
                                        <Badge bg="info" className="ms-1">On Sale</Badge>
                                    )}
                                </td>
                                <td>
                                    <Button
                                        variant="warning"
                                        size="sm"
                                        onClick={() => handleEdit(performance)}
                                        className="me-2"
                                    >
                                        Edit
                                    </Button>
                                    <Button
                                        variant="danger"
                                        size="sm"
                                        onClick={() => handleDelete(performance.id)}
                                    >
                                        Delete
                                    </Button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </Table>
            )}

            <PerformanceFormModal
                show={showModal}
                onHide={handleModalClose}
                performance={editingPerformance}
                defaultShowId={selectedShowId}
                shows={shows}
            />
        </div>
    );
};

export default PerformanceManager;
