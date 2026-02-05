import {useEffect, useState} from "react";
import {useParams, useNavigate} from "react-router-dom";
import Card from 'react-bootstrap/Card';
import {Button, ButtonGroup} from 'react-bootstrap';
import {getDocumentsFromFirebase, getPerformancesForCalendar} from "../../services/firebase/dbFunction.ts";
import {utils, writeFile} from 'xlsx';
import Badge from 'react-bootstrap/Badge';

// Helper function to convert venue name to URL slug
const venueNameToSlug = (name) => {
    return name.toLowerCase().replace(/\s+/g, '');
};

// Helper function to find venue name from slug
const findVenueNameFromSlug = (slug, venueNames) => {
    return venueNames.find(name => venueNameToSlug(name) === slug.toLowerCase());
};

const VenueDetails = () => {
    const {venueName: venueSlug} = useParams();
    const navigate = useNavigate();
    const [venueData, setVenueData] = useState(null);
    const [actualVenueName, setActualVenueName] = useState(null);
    const [performanceDate, setPerformanceDate] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const tickets = await getDocumentsFromFirebase();
                const performancesData = await getPerformancesForCalendar();

                // Get all unique venue names from performances
                const venueNames = performancesData
                    .filter(perf => perf.venue?.name)
                    .map(perf => perf.venue.name);

                // Find the actual venue name from the slug
                const matchedVenueName = findVenueNameFromSlug(venueSlug, venueNames);

                if (!matchedVenueName) {
                    setVenueData(null);
                    setActualVenueName(null);
                    setLoading(false);
                    return;
                }

                setActualVenueName(matchedVenueName);

                // Check if venue has a scheduled performance and get the date
                const performance = performancesData.find(
                    perf => perf.venue?.name === matchedVenueName
                );

                if (!performance) {
                    setVenueData(null);
                    setPerformanceDate(null);
                    setLoading(false);
                    return;
                }

                setPerformanceDate(performance.performanceDate);

                // Filter and aggregate tickets for this venue
                const venueTickets = Object.values(tickets).filter(
                    group => group.ticketInfo?.venue === matchedVenueName
                );

                const totalTicketsSold = venueTickets.reduce(
                    (total, group) => total + (Number(group.ticketInfo.numberOfTickets) || 0),
                    0
                );

                const totalCost = venueTickets.reduce(
                    (total, group) => total + (Number(group.ticketInfo.totalCost) || 0),
                    0
                );

                setVenueData({
                    tickets: venueTickets,
                    totalTicketsSold,
                    totalCost,
                    hasScheduledPerformance: true
                });

                setLoading(false);
            } catch (error) {
                console.error('Error fetching venue data:', error);
                setLoading(false);
            }
        };

        fetchData();
    }, [venueSlug]);

    const exportToExcel = () => {
        let data = [];

        // Format date for filename
        const formatDateForFilename = (timestamp) => {
            if (!timestamp) return '';
            const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            return `${year}-${month}-${day}`;
        };

        const dateStr = formatDateForFilename(performanceDate);

        venueData.tickets.forEach((ticketGroup) => {
            let guestList = [];
            let menuChoices = [];

            if (ticketGroup.ticketInfo.ticketObj) {
                Object.entries(ticketGroup.ticketInfo.ticketObj).forEach((ticket) => {
                    let guest = ticket[1].name;
                    let preferences = [];

                    if (ticket[1].vegan === true) {
                        preferences.push("vegan");
                    }
                    if (ticket[1].gf === true) {
                        preferences.push("gluten-free");
                    }

                    guestList.push(guest);
                    if (preferences.length > 0) {
                        menuChoices.push(guest + ": " + preferences.join(", "));
                    }
                });
            }

            data.push({
                "Ticket Holder": ticketGroup.payer.name.given_name + " " + ticketGroup.payer.name.surname,
                "Number of Tickets": ticketGroup.ticketInfo.numberOfTickets || 0,
                "Guest List": guestList.join(", "),
                "Menu Choices": menuChoices.length > 0 ? menuChoices.join("; ") : "None",
                "Special Instructions": ticketGroup.ticketInfo.specialInstructions || "None"
            });
        });

        const worksheet = utils.json_to_sheet(data);
        worksheet['!cols'] = [
            {wch: 25}, // "Ticket Holder" column width
            {wch: 12}, // "Number of Tickets" column width
            {wch: 40}, // "Guest List" column width
            {wch: 35}, // "Menu Choices" column width
            {wch: 50}  // "Special Instructions" column width
        ];

        const workbook = utils.book_new();
        utils.book_append_sheet(workbook, worksheet, "Sheet1");

        // Export book with venue name and date
        const filename = dateStr ? `${actualVenueName} - ${dateStr}.xlsx` : `${actualVenueName}.xlsx`;
        writeFile(workbook, filename);
    };

    if (loading) {
        return (
            <div style={{textAlign: 'left', width: '100%', padding: '20px'}}>
                <h1>Loading...</h1>
            </div>
        );
    }

    if (!venueData || !venueData.hasScheduledPerformance) {
        return (
            <div style={{textAlign: 'left', width: '100%', padding: '20px'}}>
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px'}}>
                    <h1>Venue Not Found</h1>
                    <ButtonGroup>
                        <Button variant="outline-primary" onClick={() => navigate('/')}>
                            Main Page
                        </Button>
                    </ButtonGroup>
                </div>
                <p>No scheduled performances found for this venue</p>
            </div>
        );
    }

    // Format the performance date
    const formatDate = (timestamp) => {
        if (!timestamp) return '';
        const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
        return date.toLocaleDateString('en-US', {
            month: 'long',
            day: 'numeric',
            year: 'numeric'
        });
    };

    const dateStr = formatDate(performanceDate);
    const displayTitle = dateStr ? `${actualVenueName} - ${dateStr}` : actualVenueName;

    return (
        <div style={{textAlign: 'left', width: '100%', padding: '20px'}}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px'}}>
                <h1>{displayTitle}</h1>
                <ButtonGroup>
                    <Button variant="outline-primary" onClick={() => navigate('/')}>
                        Main Page
                    </Button>
                </ButtonGroup>
            </div>

            <div style={{marginBottom: '20px'}}>
                <Button variant="primary" onClick={exportToExcel}>
                    Export to Excel
                </Button>
            </div>

            <Card style={{marginBottom: '20px'}}>
                <Card.Body>
                    <Card.Title>Sales Summary</Card.Title>
                    <Card.Text>
                        Total Tickets Sold: <strong>{venueData.totalTicketsSold}</strong>
                    </Card.Text>
                    <Card.Text>
                        Total Sales: <strong>${venueData.totalCost.toFixed(2)}</strong>
                    </Card.Text>
                </Card.Body>
            </Card>

            <h3 style={{marginBottom: '15px'}}>Ticket Orders</h3>
            {venueData.tickets.map((group, index) => (
                <Card key={`ticket-${index}`} style={{width: '100%', maxWidth: '800px', marginBottom: '15px'}}>
                    <Card.Body>
                        <Card.Title>
                            Card Holder: {group.payer?.name?.given_name} {group.payer?.name?.surname}
                        </Card.Title>
                        <Card.Text>
                            Number of Tickets: <strong>{group.ticketInfo.numberOfTickets}</strong>
                        </Card.Text>
                        <Card.Text>
                            Total Cost: <strong>${group.ticketInfo.totalCost}</strong>
                        </Card.Text>
                        {group.ticketInfo.ticketObj && (
                            <>
                                <Card.Title style={{fontSize: '1rem', marginTop: '15px', marginBottom: '10px'}}>
                                    Guests:
                                </Card.Title>
                                {Object.entries(group.ticketInfo.ticketObj).map((ticket, guestIndex) => (
                                    <p key={guestIndex} style={{marginBottom: '8px'}}>
                                        {ticket[1].name}
                                        {ticket[1].gf && <Badge bg="primary" style={{marginLeft: '8px'}}>Gluten Free</Badge>}
                                        {ticket[1].vegan && <Badge bg="success" style={{marginLeft: '8px'}}>Vegan</Badge>}
                                    </p>
                                ))}
                            </>
                        )}
                        {group.ticketInfo.specialInstructions && (
                            <Card.Text style={{marginTop: '15px', padding: '10px', backgroundColor: '#f8f9fa', borderRadius: '5px'}}>
                                <strong>Special Instructions:</strong> {group.ticketInfo.specialInstructions}
                            </Card.Text>
                        )}
                    </Card.Body>
                </Card>
            ))}
        </div>
    );
};

export default VenueDetails;
