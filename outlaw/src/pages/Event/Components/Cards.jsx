import React, { useState, useEffect } from "react";
import Stack from "react-bootstrap/Stack";
import { Card, Spinner, Alert } from "react-bootstrap";
import { getNextUpcomingShow, getActorsByShow } from '../../../services/firebase/dbFunction';
import "../../css/EventCards.css"

const EventCards = () => {
    const [actors, setActors] = useState([]);
    const [showName, setShowName] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const loadActors = async () => {
            try {
                console.log('[Cards] Starting to load actors...');
                setLoading(true);

                // Get the next upcoming show based on performances
                const nextShow = await getNextUpcomingShow();
                console.log('[Cards] Received next show:', nextShow);

                if (nextShow) {
                    console.log('[Cards] Fetching actors for show ID:', nextShow.id);

                    // Store show name
                    setShowName(nextShow.title || '');

                    // Then get actors for that show
                    const actorsData = await getActorsByShow(nextShow.id);
                    console.log('[Cards] Received actors data:', actorsData);

                    // Filter only visible actors and transform to match existing structure
                    const visibleActors = actorsData
                        .filter(actor => actor.isVisible)
                        .map(actor => ({
                            name: actor.name,
                            image: actor.imageUrl,
                            bio: actor.bio
                        }));

                    console.log('[Cards] Visible actors after filtering:', visibleActors);
                    setActors(visibleActors);
                } else {
                    console.log('[Cards] No show found, setting actors to empty array');
                    setActors([]);
                    setShowName('');
                }

                setError(null);
            } catch (err) {
                console.error('Error loading actors:', err);
                setError('Unable to load cast information');
                setActors([]);
            } finally {
                setLoading(false);
            }
        };

        loadActors();
    }, []);
    if (loading) {
        return (
            <div className="container text-center py-5">
                <Spinner animation="border" role="status">
                    <span className="visually-hidden">Loading...</span>
                </Spinner>
                <p className="mt-3">Loading cast...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="container py-5">
                <Alert variant="warning">
                    {error}
                </Alert>
            </div>
        );
    }

    if (actors.length === 0) {
        return (
            <div className="container py-5">
                <Alert variant="info">
                    Cast information will be available soon!
                </Alert>
            </div>
        );
    }

    return (
        <>
            <div className="container">
                <div className="row">
                    <div className="col">
                        {/* Cast Introduction Box */}
                        {showName && (
                            <div className="cast-intro-box">
                                <h3>Meet the cast for {showName}!</h3>
                            </div>
                        )}
            <Stack direction={'horizontal'} className="event-stack centered">
                {actors.map((actor, index) => (
                    <div key={index} className="flip-card actor-card">
                        <div className="flip-card-inner">
                            <div className="flip-card-front">
                                <Card className="event-card actor-card">
                                        <Card.Title>{actor.name}</Card.Title>
                                    <Card.Img variant="top" src={actor.image} />
                                    <Card.Body>
                                    </Card.Body>
                                </Card>
                            </div>
                            <div className="flip-card-back">
                                <Card className="event-card actor-card">
                                    <Card.Body>
                                        <p style={{ fontSize: '10px', overflow: 'scroll'}}>
                                             {actor.bio}
                                        </p>
                                    </Card.Body>
                                </Card>
                            </div>
                        </div>
                    </div>
                ))}
            </Stack>
                    </div>
                </div>
            </div>
        </>
    )
};
export default EventCards