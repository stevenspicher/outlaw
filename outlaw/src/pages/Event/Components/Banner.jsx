import React, { useState, useEffect } from 'react';
import { Spinner, Alert } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import outlawLogo from '../../../assets/Outlaw_logo.png';
import defaultPoster from '../../../assets/molly_howard_poster.jpeg';
import { getNextUpcomingShow } from '../../../services/firebase/dbFunction';
import "../../css/Banner.css"

const Banner = () => {
    const navigate = useNavigate();
    const [isImageLoaded, setIsImageLoaded] = useState(false);
    const [isTextFaded, setIsTextFaded] = useState(false);
    const [poster, setPoster] = useState(defaultPoster);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [oKeyPressed, setOKeyPressed] = useState(false);

    useEffect(() => {
        const loadNextShow = async () => {
            try {
                console.log('[Banner] Starting to load next show...');
                setLoading(true);
                const nextShow = await getNextUpcomingShow();
                console.log('[Banner] Received next show:', nextShow);

                if (nextShow && nextShow.posterUrl) {
                    console.log('[Banner] Setting poster to:', nextShow.posterUrl);
                    setPoster(nextShow.posterUrl);
                } else {
                    console.log('[Banner] No show or posterUrl, using default poster');
                    // Use default poster if no upcoming show
                    setPoster(defaultPoster);
                }
                setError(null);
            } catch (err) {
                console.error('Error loading next upcoming show:', err);
                setError('Unable to load show poster');
                // Fallback to default poster
                setPoster(defaultPoster);
            } finally {
                setLoading(false);
            }
        };

        loadNextShow();
    }, []);

    const onImageLoad = () => {
        setIsImageLoaded(true);

        setTimeout(() => {
            setIsTextFaded(true);
        }, 900);  // After 900 milliseconds, the overlay text will fade
    };

    // Listen for 'O' key press
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'o' || e.key === 'O') {
                setOKeyPressed(true);
            }
        };

        const handleKeyUp = (e) => {
            if (e.key === 'o' || e.key === 'O') {
                setOKeyPressed(false);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('keyup', handleKeyUp);
        };
    }, []);

    const handleLogoClick = (e) => {
        // Check if O key is held
        if (oKeyPressed) {
            e.preventDefault();
            navigate('/admin');
        }
    };

    if (loading) {
        return (
            <div className="container text-center py-5">
                <Spinner animation="border" role="status">
                    <span className="visually-hidden">Loading...</span>
                </Spinner>
            </div>
        );
    }

    return (
        <div className="container">
            <div className="row">
                <div className="col">
                    <div className="banner">
                        <img
                            src={outlawLogo}
                            alt="Outlaw Logo"
                            className="logo"
                            onClick={handleLogoClick}
                        />
                    </div>
                    {error && (
                        <Alert variant="warning" className="mt-3">
                            {error}
                        </Alert>
                    )}
                    <div>
                        <img
                            src={poster}
                            alt="Poster"
                            className={`poster ${isImageLoaded ? 'poster-after-load' : 'poster-before-load'}`}
                            onLoad={onImageLoad}
                        />
                        {!isTextFaded && (
                            <div className="overlay-text">Presents...</div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Banner;