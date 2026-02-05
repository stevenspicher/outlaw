import React, {useEffect, useState} from 'react';
import {Modal, Button, Form, Spinner, Alert} from 'react-bootstrap';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import '../../css/EventCalendar.css'
import Stack from "react-bootstrap/Stack";
import EventDetailModal from '../modals/EventDetailModal.jsx'; // import EventDetailModal here
import TicketPurchaseModal from '../modals/TicketPurchaseModal';
import { getPerformancesForCalendar } from '../../../services/firebase/dbFunction';
import grunerLogo from '../../../assets/grunerBrosLogo_small.png';
import csbLogo from '../../../assets/csb_logo.jpg';
import threeCrownsLogo from '../../../assets/refinery.png'
import invasionLogo from '../../../assets/invasionBar.png'


function CalendarComponent() {
    const [date, setDate] = useState(new Date());
    const [show, setShow] = useState(false);
    const [info, setInfo] = useState(0);
    const [secondModalShow, setSecondModalShow] = useState(false); // For second modal
    const [paymentModalShow, setPaymentModalShow] = useState(false); // For payment modal
    const [selectedVenue, setSelectedVenue] = useState("");
    const [filteredDates, setFilteredDates] = useState([]);
    const [ticketHolderNames, setTicketHolderNames] = useState([]);
    const [numberOfTickets, setNumberOfTickets] = useState(0);
    const [mealOptions, setMealOptions] = useState('');
    const [specialInstructions, setSpecialInstructions] = useState('');
    const [glutenFree, setGlutenFree] = useState(0);
    const [vegan, setVegan] = useState(0);
    const [totalCost, setTotalCost] = useState("0")
    const [ticketObj, setTicketObj] = useState({})
    const [highlightDates, setHighlightDates] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [hoveredDate, setHoveredDate] = useState(null);
    const [popupStyle, setPopupStyle] = useState({});


    // Fetch performances from Firebase
    useEffect(() => {
        const loadPerformances = async () => {
            try {
                setLoading(true);
                console.log('Loading performances for calendar...');
                const performances = await getPerformancesForCalendar();
                console.log('Raw performances from Firebase:', performances);

                // Transform Firebase data to match existing highlightDates structure
                const transformedDates = performances.map(performance => {
                    const performanceDate = performance.performanceDate.toDate ?
                        performance.performanceDate.toDate() :
                        new Date(performance.performanceDate);

                    console.log('Transforming performance:', {
                        id: performance.id,
                        date: performanceDate,
                        venue: performance.venue,
                        show: performance.show,
                        isVisible: performance.isVisible
                    });

                    return {
                        date: performanceDate,
                        showName: performance.show?.title || 'Unknown Show',
                        posterUrl: performance.show?.posterUrl || '',
                        venue: performance.venue.name || 'Unknown Venue',
                        website: performance.venue.website || '',
                        logo: performance.venue.logoUrl || csbLogo,
                        menu: performance.menu || '',
                        cost: performance.ticketCost?.toString() || '0',
                        ticketPairs: performance.ticketPairs || false,
                        pairPrice: performance.pairPrice?.toString() || '0',
                        offerVipPricing: performance.offerVipPricing || false,
                        vipTicketCost: performance.vipTicketCost?.toString() || '0',
                        vipPairPrice: performance.vipPairPrice?.toString() || '0',
                        color: performance.color || 'blue',
                        showOptions: performance.showOptions || false,
                        optionsList: performance.optionsList || [],
                        showGlutenFreeOption: performance.showGlutenFreeOption || false,
                        showVeganOption: performance.showVeganOption || false,
                        showCheckout: performance.showCheckout || false
                    };
                });

                console.log('Transformed dates for calendar:', transformedDates);
                setHighlightDates(transformedDates);
                setError(null);
            } catch (err) {
                console.error('Error loading performances:', err);
                setError('Unable to load performances');
                // Fallback to empty array
                setHighlightDates([]);
            } finally {
                setLoading(false);
            }
        };

        loadPerformances();
    }, []);

    const handleDateChange = (date) => {
        setDate(date);
        const index = highlightDates.findIndex(
            d => d.date.getFullYear() === date.getFullYear() &&
                d.date.getMonth() === date.getMonth() &&
                d.date.getDate() === date.getDate());
        setInfo(index);
        setShow(true);
        setNumberOfTickets(0)

    };

    useEffect(() => {
        if (selectedVenue) {
            const filtered = highlightDates.filter(item => item.venue === selectedVenue);
            setFilteredDates(filtered);
        } else {
            setFilteredDates(highlightDates);
        }
    }, [selectedVenue, highlightDates]);

    const handleVenueSelection = (venue) => {
        setSelectedVenue(prevVenue => prevVenue === venue ? "" : venue);
    };
    const isHighlightDate = (date) => {
        return filteredDates.some(d =>
            d.date.getFullYear() === date.getFullYear() &&
            d.date.getMonth() === date.getMonth() &&
            d.date.getDate() === date.getDate()
        );
    }
    const handleClose = () => {
        setShow(false);
    }
    const handleSecondModalClose = () => {
        setSecondModalShow(false);
        setPaymentModalShow(true)
    } // For second modal
    const handleBuyTickets = () => {
        setShow(false);
        setSecondModalShow(true);
        setTotalCost(0)

    }; // Function to close the first modal and open the second modal when Buy Tickets button is pressed.




    const handleFormSubmit = (event) => {
        event.preventDefault();
        // do something with the form field values
        // for example you can just print them to the console
        console.log(ticketHolderName, numberOfTickets, mealOption, specialInstructions);
        setSecondModalShow(false);  //close the form after submission
    };
    if (loading) {
        return (
            <div className="container text-center py-5">
                <Spinner animation="border" role="status">
                    <span className="visually-hidden">Loading...</span>
                </Spinner>
                <p className="mt-3">Loading performances...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="container py-5">
                <Alert variant="danger">
                    <Alert.Heading>Error Loading Performances</Alert.Heading>
                    <p>{error}</p>
                </Alert>
            </div>
        );
    }

    if (highlightDates.length === 0) {
        return (
            <div className="container py-5">
                <Alert variant="info">
                    <Alert.Heading>No Upcoming Performances</Alert.Heading>
                    <p>Check back soon for upcoming show dates!</p>
                </Alert>
            </div>
        );
    }

    // Create ticker text with all upcoming performances
    const createTickerText = () => {
        if (highlightDates.length === 0) {
            return 'Check back for upcoming performances!';
        }

        const performanceTexts = highlightDates.map(perf =>
            `${perf.showName}, ${perf.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} at ${perf.venue}`
        );

        return `Upcoming Performances: ${performanceTexts.join('.....')}`;
    };

    return (
        <div className="container">
            <div className="row">
                {/*<div className="col">*/}
                {/*<div className="calendar-container">*/}
                <div>
                    <div className={"showinfo"}>
                        {/*<h1 className="text-center py-3 ">Calendar</h1>*/}
                        {/*<h3 className="text-center py-3 ">Select a date to view location, menu, and purchase*/}
                        {/*    tickets: </h3>*/}
                        {highlightDates.length > 0 ? (
                            <div className="ticker-wrapper">
                                <div className="ticker">
                                    <span className="ticker-item">{createTickerText()}</span>
                                    <span className="ticker-item">{createTickerText()}</span>
                                </div>
                            </div>
                        ) : (
                            <h2 className="text-center py-3 ">Check back for upcoming performances!</h2>
                        )}
                        {/*<h4 className="text-center py-3 ">Keep an eye out for upcoming performances!</h4>*/}
                    </div>
                    <div className="text-center py-3">
                        <div className={"calendar-border"}>
                        <Calendar
                                onChange={handleDateChange}
                                value={date}
                                navigationA11yLabel=""
                                prev2AriaLabel=""
                                next2AriaLabel=""
                                tileClassName={({date, view}) => {
                                    if (view === 'month') {
                                        const highlight = highlightDates.find(d =>
                                            d.date.getFullYear() === date.getFullYear() &&
                                            d.date.getMonth() === date.getMonth() &&
                                            d.date.getDate() === date.getDate()
                                        );

                                        // Only return color if this date has a performance
                                        return highlight ? highlight.color : null;
                                    }
                                }}
                                tileContent={({date, view}) => {
                                    if (view === 'month') {
                                        const highlight = highlightDates.find(d =>
                                            d.date.getFullYear() === date.getFullYear() &&
                                            d.date.getMonth() === date.getMonth() &&
                                            d.date.getDate() === date.getDate()
                                        );

                                        if (highlight) {
                                            const dateKey = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
                                            return (
                                                <div
                                                    className="hover-popup-trigger"
                                                    onMouseEnter={(e) => {
                                                        const rect = e.currentTarget.closest('.react-calendar__tile').getBoundingClientRect();
                                                        setPopupStyle({
                                                            position: 'fixed',
                                                            top: `${rect.top - 10}px`,
                                                            left: `${rect.left + rect.width / 2}px`,
                                                            transform: 'translate(-50%, -100%)',
                                                            zIndex: 99999
                                                        });
                                                        setHoveredDate(dateKey);
                                                    }}
                                                    onMouseLeave={() => {
                                                        setHoveredDate(null);
                                                    }}
                                                    style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'auto' }}
                                                >
                                                    {hoveredDate === dateKey && (
                                                        <div
                                                            className="hover-popup"
                                                            style={{
                                                                ...popupStyle,
                                                                background: 'white',
                                                                border: '3px solid #333',
                                                                borderRadius: '8px',
                                                                padding: '12px',
                                                                boxShadow: '0 6px 20px rgba(0, 0, 0, 0.5)',
                                                                minWidth: '220px',
                                                                maxWidth: '300px',
                                                                pointerEvents: 'none'
                                                            }}
                                                        >
                                                            {highlight.posterUrl && (
                                                                <img src={highlight.posterUrl} alt={highlight.showName} style={{ width: '100%', maxWidth: '200px', borderRadius: '4px', marginBottom: '8px' }} />
                                                            )}
                                                            <div className="show-name" style={{ textAlign: 'center', fontWeight: 'bold', fontSize: '14px', color: '#333' }}>{highlight.showName}</div>
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        }
                                    }
                                    return null;
                                }}
                                tileDisabled={({date, view}) =>
                                    view === 'month' &&
                                    !isHighlightDate(date) // Disable clicking non-highlighted dates
                                }
                            />
                        <h4 className="text-center py-3 highlighted-bold">Ticket holders do not need to provide tickets - a list will be checked at the door </h4>
                            <h5>(For more information, email
                                <a href="mailto:clint@opgart.com"> clint@opgart.com</a>)
                            </h5>
                            <EventDetailModal
                                show={show}
                                onHide={handleClose}
                                onBuyTickets={handleBuyTickets}
                                date={date}
                                showName={highlightDates[info].showName}
                                venue={highlightDates[info].venue}
                                logo={highlightDates[info].logo}
                                url={highlightDates[info].website}
                                menu={highlightDates[info].menu}
                                cost={highlightDates[info].cost}
                                showCheckout={highlightDates[info].showCheckout}
                            />
                            <TicketPurchaseModal
                                show={secondModalShow}
                                onHide={handleSecondModalClose}
                                onSubmit={handleFormSubmit}
                                date={date}
                                venue={highlightDates[info].venue}
                                showOptions={highlightDates[info].showOptions}
                                ticketHolderNames={ticketHolderNames}
                                setTicketHolderNames={setTicketHolderNames}
                                numberOfTickets={numberOfTickets}
                                setNumberOfTickets={setNumberOfTickets}
                                mealOptions={mealOptions}
                                setMealOptions={setMealOptions}
                                optionsList={highlightDates[info].optionsList}
                                specialInstructions={specialInstructions}
                                setSpecialInstructions={setSpecialInstructions}
                                glutenFree={glutenFree}
                                setGlutenFree={setGlutenFree}
                                vegan={vegan}
                                setVegan={setVegan}
                                ticketCost={highlightDates[info].cost}
                                ticketPairs={highlightDates[info].ticketPairs}
                                pairPrice={highlightDates[info].pairPrice}
                                offerVipPricing={highlightDates[info].offerVipPricing}
                                vipTicketCost={highlightDates[info].vipTicketCost}
                                vipPairPrice={highlightDates[info].vipPairPrice}
                                showGlutenFreeOption={highlightDates[info].showGlutenFreeOption}
                                showVeganOption={highlightDates[info].showVeganOption}
                                totalCost={totalCost}
                                setTotalCost={setTotalCost}
                                ticketObj={ticketObj}
                                setTicketObj={setTicketObj}
                            />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default CalendarComponent;