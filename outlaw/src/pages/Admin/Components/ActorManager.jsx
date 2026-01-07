import React, { useState, useEffect } from 'react';
import { Button, Table, Spinner, Alert, Form } from 'react-bootstrap';
import { getShows, getActorsByShow, deleteActor } from '../../../services/firebase/dbFunction';
import ActorFormModal from '../modals/ActorFormModal';

const ActorManager = () => {
    const [shows, setShows] = useState([]);
    const [selectedShowId, setSelectedShowId] = useState('');
    const [actors, setActors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [editingActor, setEditingActor] = useState(null);

    useEffect(() => {
        loadShows();
    }, []);

    useEffect(() => {
        if (selectedShowId) {
            loadActors();
        } else {
            setActors([]);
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

    const loadActors = async () => {
        try {
            const data = await getActorsByShow(selectedShowId);
            setActors(data);
            setError(null);
        } catch (err) {
            setError('Error loading actors: ' + err.message);
        }
    };

    const handleAdd = () => {
        setEditingActor(null);
        setShowModal(true);
    };

    const handleEdit = (actor) => {
        setEditingActor(actor);
        setShowModal(true);
    };

    const handleDelete = async (actorId) => {
        if (!window.confirm('Are you sure you want to delete this actor?')) {
            return;
        }

        try {
            await deleteActor(actorId);
            loadActors();
        } catch (err) {
            setError('Error deleting actor: ' + err.message);
        }
    };

    const handleModalClose = () => {
        setShowModal(false);
        setEditingActor(null);
        loadActors();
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
                No shows found. Please create a show first before adding actors.
            </Alert>
        );
    }

    return (
        <div className="actor-manager p-3">
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h2>Actor Management</h2>
                <Button variant="primary" onClick={handleAdd} disabled={!selectedShowId}>
                    Add New Actor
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

            {actors.length === 0 ? (
                <Alert variant="info">
                    No actors found for this show. Click "Add New Actor" to get started.
                </Alert>
            ) : (
                <Table striped bordered hover>
                    <thead>
                        <tr>
                            <th>Order</th>
                            <th>Name</th>
                            <th>Bio</th>
                            <th>Image</th>
                            <th>Visible</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {actors.map((actor) => (
                            <tr key={actor.id}>
                                <td>{actor.order}</td>
                                <td>{actor.name}</td>
                                <td>{actor.bio ? actor.bio.substring(0, 50) + '...' : 'No bio'}</td>
                                <td>
                                    {actor.imageUrl && (
                                        <img
                                            src={actor.imageUrl}
                                            alt={actor.name}
                                            style={{ maxWidth: '50px', maxHeight: '50px' }}
                                        />
                                    )}
                                </td>
                                <td>{actor.isVisible ? 'Yes' : 'No'}</td>
                                <td>
                                    <Button
                                        variant="warning"
                                        size="sm"
                                        onClick={() => handleEdit(actor)}
                                        className="me-2"
                                    >
                                        Edit
                                    </Button>
                                    <Button
                                        variant="danger"
                                        size="sm"
                                        onClick={() => handleDelete(actor.id)}
                                    >
                                        Delete
                                    </Button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </Table>
            )}

            <ActorFormModal
                show={showModal}
                onHide={handleModalClose}
                actor={editingActor}
                defaultShowId={selectedShowId}
                shows={shows}
            />
        </div>
    );
};

export default ActorManager;
