import React, { useState, useEffect } from 'react';
import { Button, Table, Spinner, Alert } from 'react-bootstrap';
import { getVenues, deleteVenue } from '../../../services/firebase/dbFunction';
import VenueFormModal from '../modals/VenueFormModal';

const VenueManager = () => {
    const [venues, setVenues] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [editingVenue, setEditingVenue] = useState(null);

    useEffect(() => {
        loadVenues();
    }, []);

    const loadVenues = async () => {
        try {
            setLoading(true);
            const data = await getVenues();
            setVenues(data);
            setError(null);
        } catch (err) {
            setError('Error loading venues: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleAdd = () => {
        setEditingVenue(null);
        setShowModal(true);
    };

    const handleEdit = (venue) => {
        setEditingVenue(venue);
        setShowModal(true);
    };

    const handleDelete = async (venueId) => {
        if (!window.confirm('Are you sure you want to delete this venue?')) {
            return;
        }

        try {
            await deleteVenue(venueId);
            loadVenues();
        } catch (err) {
            setError('Error deleting venue: ' + err.message);
        }
    };

    const handleModalClose = () => {
        setShowModal(false);
        setEditingVenue(null);
        loadVenues();
    };

    if (loading) {
        return (
            <div className="text-center p-5">
                <Spinner animation="border" />
            </div>
        );
    }

    return (
        <div className="venue-manager p-3">
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h2>Venue Management</h2>
                <Button variant="primary" onClick={handleAdd}>
                    Add New Venue
                </Button>
            </div>

            {error && <Alert variant="danger">{error}</Alert>}

            {venues.length === 0 ? (
                <Alert variant="info">
                    No venues found. Click "Add New Venue" to get started.
                </Alert>
            ) : (
                <Table striped bordered hover>
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Address</th>
                            <th>Website</th>
                            <th>Logo</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {venues.map((venue) => (
                            <tr key={venue.id}>
                                <td>{venue.name}</td>
                                <td>{venue.address}</td>
                                <td>
                                    <a href={venue.website} target="_blank" rel="noopener noreferrer">
                                        Link
                                    </a>
                                </td>
                                <td>
                                    {venue.logoUrl && (
                                        <img
                                            src={venue.logoUrl}
                                            alt={venue.name}
                                            style={{ maxWidth: '50px', maxHeight: '50px' }}
                                        />
                                    )}
                                </td>
                                <td>
                                    <Button
                                        variant="warning"
                                        size="sm"
                                        onClick={() => handleEdit(venue)}
                                        className="me-2"
                                    >
                                        Edit
                                    </Button>
                                    <Button
                                        variant="danger"
                                        size="sm"
                                        onClick={() => handleDelete(venue.id)}
                                    >
                                        Delete
                                    </Button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </Table>
            )}

            <VenueFormModal
                show={showModal}
                onHide={handleModalClose}
                venue={editingVenue}
            />
        </div>
    );
};

export default VenueManager;
