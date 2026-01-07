import React, { useState, useEffect } from 'react';
import { Button, Table, Spinner, Alert, Badge } from 'react-bootstrap';
import { getShows, deleteShow } from '../../../services/firebase/dbFunction';
import ShowFormModal from '../modals/ShowFormModal';

const ShowManager = () => {
    const [shows, setShows] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [editingShow, setEditingShow] = useState(null);

    useEffect(() => {
        loadShows();
    }, []);

    const loadShows = async () => {
        try {
            setLoading(true);
            console.log('Loading shows...');
            const data = await getShows();
            console.log('Shows loaded:', data);
            setShows(data);
            setError(null);
        } catch (err) {
            console.error('Error loading shows:', err);
            setError('Error loading shows: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleAdd = () => {
        setEditingShow(null);
        setShowModal(true);
    };

    const handleEdit = (show) => {
        setEditingShow(show);
        setShowModal(true);
    };

    const handleDelete = async (showId) => {
        if (!window.confirm('Are you sure you want to delete this show? This will not delete associated actors or performances.')) {
            return;
        }

        try {
            await deleteShow(showId);
            loadShows();
        } catch (err) {
            setError('Error deleting show: ' + err.message);
        }
    };

    const handleModalClose = () => {
        setShowModal(false);
        setEditingShow(null);
        loadShows();
    };

    if (loading) {
        return (
            <div className="text-center p-5">
                <Spinner animation="border" />
            </div>
        );
    }

    return (
        <div className="show-manager p-3">
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h2>Show Management</h2>
                <Button variant="primary" onClick={handleAdd}>
                    Add New Show
                </Button>
            </div>

            {error && <Alert variant="danger">{error}</Alert>}

            {shows.length === 0 ? (
                <Alert variant="info">
                    No shows found. Click "Add New Show" to get started.
                </Alert>
            ) : (
                <Table striped bordered hover>
                    <thead>
                        <tr>
                            <th>Title</th>
                            <th>Description</th>
                            <th>Poster</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {shows.map((show) => (
                            <tr key={show.id}>
                                <td>{show.title}</td>
                                <td>{show.description ? show.description.substring(0, 100) + '...' : 'No description'}</td>
                                <td>
                                    {show.posterUrl && (
                                        <img
                                            src={show.posterUrl}
                                            alt={show.title}
                                            style={{ maxWidth: '50px', maxHeight: '50px' }}
                                        />
                                    )}
                                </td>
                                <td>
                                    {show.isActive ? (
                                        <Badge bg="success">Active</Badge>
                                    ) : (
                                        <Badge bg="secondary">Inactive</Badge>
                                    )}
                                </td>
                                <td>
                                    <Button
                                        variant="warning"
                                        size="sm"
                                        onClick={() => handleEdit(show)}
                                        className="me-2"
                                    >
                                        Edit
                                    </Button>
                                    <Button
                                        variant="danger"
                                        size="sm"
                                        onClick={() => handleDelete(show.id)}
                                    >
                                        Delete
                                    </Button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </Table>
            )}

            <ShowFormModal
                show={showModal}
                onHide={handleModalClose}
                showData={editingShow}
            />
        </div>
    );
};

export default ShowManager;
