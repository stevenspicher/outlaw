import React, { useState, useEffect } from "react";
import { Spinner, Alert, Modal, Button, Image, Col } from "react-bootstrap";
import { getPerformancesForCalendar } from '../../../services/firebase/dbFunction';
import TicketPurchaseModal from '../modals/TicketPurchaseModal';
import "../../css/UpcomingPerformances.css";

const UpcomingPerformances = () => {
    const [performances, setPerformances] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedPerformance, setSelectedPerformance] = useState(null);
    const [showDetailModal, setShowDetailModal] = useState(false);
    const [showTicketModal, setShowTicketModal] = useState(false);
    const [ticketHolderNames, setTicketHolderNames] = useState([]);
    const [numberOfTickets, setNumberOfTickets] = useState(0);
    const [mealOptions, setMealOptions] = useState('');
    const [specialInstructions, setSpecialInstructions] = useState('');
    const [glutenFree, setGlutenFree] = useState(0);
    const [vegan, setVegan] = useState(0);
    const [totalCost, setTotalCost] = useState("0");
    const [ticketObj, setTicketObj] = useState({});

    useEffect(() => {
        const loadPerformances = async () => {
            try {
                setLoading(true);
                const performancesData = await getPerformancesForCalendar();

                // Filter for upcoming performances and sort chronologically
                const now = new Date();
                const upcomingPerformances = performancesData
                    .filter(perf => {
                        const perfDate = perf.performanceDate.toDate ?
                            perf.performanceDate.toDate() :
                            new Date(perf.performanceDate);
                        return perfDate >= now;
                    })
                    .sort((a, b) => {
                        const dateA = a.performanceDate.toDate ?
                            a.performanceDate.toDate() :
                            new Date(a.performanceDate);
                        const dateB = b.performanceDate.toDate ?
                            b.performanceDate.toDate() :
                            new Date(b.performanceDate);
                        return dateA - dateB;
                    });

                setPerformances(upcomingPerformances);
                setError(null);
            } catch (err) {
                console.error('Error loading performances:', err);
                setError('Unable to load upcoming performances');
                setPerformances([]);
            } finally {
                setLoading(false);
            }
        };

        loadPerformances();
    }, []);

    const handleVenueClick = (performance) => {
        setSelectedPerformance(performance);
        setShowDetailModal(true);
    };

    const handleDetailModalClose = () => {
        setShowDetailModal(false);
    };

    const handleBuyTickets = () => {
        setShowDetailModal(false);
        setShowTicketModal(true);
        setTotalCost(0);
        setNumberOfTickets(0);
    };

    const handleTicketModalClose = () => {
        setShowTicketModal(false);
        setSelectedPerformance(null);
    };

    const formatDate = (timestamp) => {
        const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
        return date.toLocaleDateString('en-US', {
            weekday: 'long',
            month: 'long',
            day: 'numeric',
            year: 'numeric'
        });
    };

    if (loading) {
        return (
            <div className="container text-center py-5">
                <Spinner animation="border" role="status">
                    <span className="visually-hidden">Loading...</span>
                </Spinner>
                <p className="mt-3">Loading upcoming performances...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="container py-5">
                <Alert variant="danger">
                    {error}
                </Alert>
            </div>
        );
    }

    if (performances.length === 0) {
        return (
            <div className="container py-5">
                <Alert variant="info">
                    <Alert.Heading>No Upcoming Performances</Alert.Heading>
                    <p>Check back soon for upcoming show dates!</p>
                </Alert>
            </div>
        );
    }

    return (
        <div className="upcoming-performances-container">
            {/* Combined Instruction and Disclaimer */}
            <div className="ticket-disclaimer">
                <h3>Click on a venue below to purchase tickets</h3>
                <p>Ticket holders do not need to provide tickets - a list will be checked at the door</p>
                <p className="contact-info">(For more information, email <a href="mailto:clint@opgart.com">clint@opgart.com</a>)</p>
            </div>

            {/* Venue Grid */}
            <div className="venue-grid">
                {performances.map((performance, index) => {
                    const perfDate = performance.performanceDate.toDate ?
                        performance.performanceDate.toDate() :
                        new Date(performance.performanceDate);

                    return (
                        <div
                            key={index}
                            className="venue-item"
                            onClick={() => handleVenueClick(performance)}
                            style={{ cursor: 'pointer' }}
                        >
                            <div className="venue-logo-circle">
                                {performance.venue?.logoUrl ? (
                                    <img
                                        src={performance.venue.logoUrl}
                                        alt={performance.venue.name}
                                        className="venue-logo-img"
                                    />
                                ) : (
                                    <div className="venue-logo-placeholder-circle">
                                        <span>{performance.venue?.name || 'Venue'}</span>
                                    </div>
                                )}
                            </div>
                            <div className="venue-show-name">
                                {performance.show?.title || 'Show'}
                            </div>
                            <div className="venue-date">
                                {perfDate.toLocaleDateString('en-US', {
                                    weekday: 'short',
                                    month: 'short',
                                    day: 'numeric'
                                }) + ', ' + perfDate.getFullYear()}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Detail Modal */}
            {selectedPerformance && (
                <Modal show={showDetailModal} onHide={handleDetailModalClose} size="md">
                    <Modal.Header closeButton>
                        <div className="modal-header-row">
                            <Modal.Title>
                                <div>{selectedPerformance.show?.title || 'Show'}</div>
                                <div style={{ fontSize: '0.9rem', fontWeight: 'normal', marginTop: '0.25rem' }}>
                                    {(selectedPerformance.performanceDate.toDate ?
                                        selectedPerformance.performanceDate.toDate() :
                                        new Date(selectedPerformance.performanceDate))
                                        .toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                                </div>
                            </Modal.Title>
                            {selectedPerformance.showCheckout ? (
                                <Button variant="primary" onClick={handleBuyTickets} className="header-buy-btn">
                                    Buy Tickets
                                </Button>
                            ) : (
                                <span className="sold-out-text">Sold out!</span>
                            )}
                        </div>
                    </Modal.Header>
                    <Modal.Body>
                        <div className="modal-content-stack">
                            {/* Poster */}
                            <div className="modal-poster">
                                {selectedPerformance.show?.posterUrl && (
                                    <Image
                                        src={selectedPerformance.show.posterUrl}
                                        rounded
                                        style={{ width: '100%', maxWidth: '200px' }}
                                    />
                                )}
                            </div>

                            {/* Venue */}
                            <div className="detail-section">
                                <h5>Venue</h5>
                                <div className="venue-info-row-wrapper">
                                    <div className="venue-info-row">
                                        <div className="venue-text">
                                            <p>
                                                {selectedPerformance.venue?.website ? (
                                                    <a href={selectedPerformance.venue.website} target="_blank" rel="noopener noreferrer">
                                                        {selectedPerformance.venue?.name || 'Venue'}
                                                    </a>
                                                ) : (
                                                    selectedPerformance.venue?.name || 'Venue'
                                                )}
                                            </p>
                                            {selectedPerformance.venue?.address && (
                                                <p className="venue-address">{selectedPerformance.venue.address}</p>
                                            )}
                                        </div>
                                        <Image
                                            src={selectedPerformance.venue?.logoUrl}
                                            rounded
                                            style={{ width: '80px', height: '80px', objectFit: 'contain' }}
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Pricing */}
                            <div className="detail-section">
                                <h5>Pricing</h5>
                                {selectedPerformance.ticketCost > 0 && (
                                    <p><strong>Single Ticket:</strong> ${selectedPerformance.ticketCost}</p>
                                )}
                                {selectedPerformance.ticketPairs && selectedPerformance.pairPrice > 0 && (
                                    <p><strong>Pair:</strong> ${selectedPerformance.pairPrice}</p>
                                )}
                                {selectedPerformance.offerVipPricing && (
                                    <>
                                        {selectedPerformance.vipTicketCost > 0 && (
                                            <p><strong>VIP Single:</strong> ${selectedPerformance.vipTicketCost}</p>
                                        )}
                                        {selectedPerformance.vipPairPrice > 0 && (
                                            <p><strong>VIP Pair:</strong> ${selectedPerformance.vipPairPrice}</p>
                                        )}
                                    </>
                                )}
                            </div>

                            {/* Menu */}
                            {selectedPerformance.menu && (
                                <div className="detail-section">
                                    <h5>Menu</h5>
                                    <p>{selectedPerformance.menu}</p>
                                </div>
                            )}
                        </div>
                    </Modal.Body>
                </Modal>
            )}

            {/* Ticket Purchase Modal */}
            {selectedPerformance && (
                <TicketPurchaseModal
                    show={showTicketModal}
                    onHide={handleTicketModalClose}
                    onSubmit={(e) => { e.preventDefault(); handleTicketModalClose(); }}
                    date={selectedPerformance.performanceDate.toDate ?
                        selectedPerformance.performanceDate.toDate() :
                        new Date(selectedPerformance.performanceDate)}
                    venue={selectedPerformance.venue?.name || ''}
                    showOptions={selectedPerformance.showOptions || false}
                    ticketHolderNames={ticketHolderNames}
                    setTicketHolderNames={setTicketHolderNames}
                    numberOfTickets={numberOfTickets}
                    setNumberOfTickets={setNumberOfTickets}
                    mealOptions={mealOptions}
                    setMealOptions={setMealOptions}
                    optionsList={selectedPerformance.optionsList || []}
                    specialInstructions={specialInstructions}
                    setSpecialInstructions={setSpecialInstructions}
                    glutenFree={glutenFree}
                    setGlutenFree={setGlutenFree}
                    vegan={vegan}
                    setVegan={setVegan}
                    ticketCost={selectedPerformance.ticketCost?.toString() || '0'}
                    ticketPairs={selectedPerformance.ticketPairs || false}
                    pairPrice={selectedPerformance.pairPrice?.toString() || '0'}
                    offerVipPricing={selectedPerformance.offerVipPricing || false}
                    vipTicketCost={selectedPerformance.vipTicketCost?.toString() || '0'}
                    vipPairPrice={selectedPerformance.vipPairPrice?.toString() || '0'}
                    showGlutenFreeOption={selectedPerformance.showGlutenFreeOption || false}
                    showVeganOption={selectedPerformance.showVeganOption || false}
                    totalCost={totalCost}
                    setTotalCost={setTotalCost}
                    ticketObj={ticketObj}
                    setTicketObj={setTicketObj}
                />
            )}
        </div>
    );
};

export default UpcomingPerformances;
