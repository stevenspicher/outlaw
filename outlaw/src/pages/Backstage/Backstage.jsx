// Sample Component for displaying tickets sold for each date
import {useEffect, useState} from "react";
import Card from 'react-bootstrap/Card'
import {sampleData} from "./sampleData.ts"
import { Accordion, Button, ButtonGroup } from 'react-bootstrap';
import {getDocumentsFromFirebase, getPerformancesForCalendar} from "../../services/firebase/dbFunction.ts";
import { utils, writeFile } from 'xlsx';
import Badge from 'react-bootstrap/Badge';
import { useNavigate } from 'react-router-dom';

// Helper function to convert venue name to URL slug (remove spaces)
const venueNameToSlug = (name) => {
    return name.toLowerCase().replace(/\s+/g, '');
};



const Backstage = () => {
    const navigate = useNavigate();
    const [ticketsData, setTicketsData] = useState({});
    const [performances, setPerformances] = useState([]);
    const [venueTicketData, setVenueTicketData] = useState({});

    // Group tickets by venue and calculate totals
    const calculateVenueData = (tickets, performances) => {
        const venueData = {};

        // Get unique venue names from performances with dates
        const performanceVenues = performances.reduce((acc, perf) => {
            if (perf.venue && perf.venue.name) {
                acc[perf.venue.name] = {
                    hasPerformance: true,
                    date: perf.performanceDate
                };
            }
            return acc;
        }, {});

        // Group tickets by venue
        Object.values(tickets).forEach((group) => {
            const venueName = group.ticketInfo?.venue;
            if (!venueName) return;

            if (!venueData[venueName]) {
                venueData[venueName] = {
                    tickets: [],
                    totalTicketsSold: 0,
                    totalCost: 0,
                    hasScheduledPerformance: performanceVenues[venueName]?.hasPerformance || false,
                    performanceDate: performanceVenues[venueName]?.date || null
                };
            }

            venueData[venueName].tickets.push(group);
            venueData[venueName].totalTicketsSold += Number(group.ticketInfo.numberOfTickets) || 0;
            venueData[venueName].totalCost += Number(group.ticketInfo.totalCost) || 0;
        });

        return venueData;
    };




    const exportToExcel = (venueName) => {
        let data = [];

        const venueTickets = venueTicketData[venueName]?.tickets || [];
        const performanceDate = venueTicketData[venueName]?.performanceDate;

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

        venueTickets.forEach((ticketGroup) => {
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

        console.log(data);

        // Convert JSON to Worksheet
        const worksheet = utils.json_to_sheet(data);

        worksheet['!cols'] = [
            { wch: 25 }, // "Ticket Holder" column width
            { wch: 12 }, // "Number of Tickets" column width
            { wch: 40 }, // "Guest List" column width
            { wch: 35 }, // "Menu Choices" column width
            { wch: 50 }  // "Special Instructions" column width
        ];

        // Create a workbook
        const workbook = utils.book_new();
        utils.book_append_sheet(workbook, worksheet, "Sheet1");

        // Export book with venue name and date
        const filename = dateStr ? `${venueName} - ${dateStr}.xlsx` : `${venueName}.xlsx`;
        writeFile(workbook, filename);
    };

useEffect(() => {
    const fetchData = async () => {
        try {
            // Fetch tickets and performances
            const tickets = await getDocumentsFromFirebase();
            const performancesData = await getPerformancesForCalendar();

            console.log('Tickets:', tickets);
            console.log('Performances:', performancesData);

            setTicketsData(tickets);
            setPerformances(performancesData);

            // Calculate venue-specific data
            const venueData = calculateVenueData(tickets, performancesData);
            setVenueTicketData(venueData);
        } catch (error) {
            console.error('Error fetching data:', error);
        }
    };

    fetchData();
}, []);
    return (
        <div style={{textAlign: 'left', width: '100%'}}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h1>Backstage - Ticket Sales</h1>
                <ButtonGroup>
                    <Button variant="outline-primary" onClick={() => navigate('/')}>
                        Main Page
                    </Button>
                    <Button variant="outline-secondary" onClick={() => navigate('/admin')}>
                        Admin
                    </Button>
                </ButtonGroup>
            </div>

            {Object.keys(venueTicketData).length === 0 ? (
                <p>No ticket data available.</p>
            ) : (
                Object.entries(venueTicketData)
                    .filter(([venueName, data]) => data.hasScheduledPerformance)
                    .map(([venueName, data], venueIndex) => {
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

                        const dateStr = formatDate(data.performanceDate);
                        const displayTitle = dateStr ? `${venueName} - ${dateStr}` : venueName;

                        return (
                        <Accordion key={`venue-${venueIndex}`} defaultActiveKey="0" style={{ marginBottom: '20px' }}>
                            <Card>
                                <Accordion.Item eventKey="0">
                                    <Accordion.Header>
                                        <Card.Title>{displayTitle}</Card.Title>
                                    </Accordion.Header>
                                    <Accordion.Body>
                                        <Button variant="primary" onClick={() => exportToExcel(venueName)} style={{ marginBottom: '15px' }}>
                                            Export
                                        </Button>
                                        <Card.Body>
                                            <Card.Footer className="text-muted">
                                                Total Tickets Sold: {data.totalTicketsSold} | Total Sales: ${data.totalCost.toFixed(2)}
                                            </Card.Footer>
                                        </Card.Body>
                                        {data.tickets.map((group, index) => (
                                            <Card key={`ticket-${venueIndex}-${index}`} style={{width: '100%', maxWidth: '600px', marginBottom: '10px'}}>
                                                <Card.Body>
                                                    <Card.Title>
                                                        Card Holder: {group.payer?.name?.given_name} {group.payer?.name?.surname}
                                                    </Card.Title>
                                                    <Card.Text>
                                                        Number of Tickets: {group.ticketInfo.numberOfTickets}
                                                    </Card.Text>
                                                    <Card.Text>
                                                        Total Cost: ${group.ticketInfo.totalCost}
                                                    </Card.Text>
                                                    {group.ticketInfo.ticketObj && (
                                                        <>
                                                            <Card.Title style={{ fontSize: '1rem', marginTop: '10px' }}>Guests:</Card.Title>
                                                            {Object.entries(group.ticketInfo.ticketObj).map((ticket, guestIndex) => (
                                                                <p key={guestIndex}>
                                                                    {ticket[1].name}
                                                                    {ticket[1].gf && <Badge bg="primary" style={{ marginLeft: '5px' }}>Gluten Free</Badge>}
                                                                    {ticket[1].vegan && <Badge bg="success" style={{ marginLeft: '5px' }}>Vegan</Badge>}
                                                                </p>
                                                            ))}
                                                        </>
                                                    )}
                                                    {group.ticketInfo.specialInstructions && (
                                                        <Card.Text style={{ marginTop: '10px', fontStyle: 'italic' }}>
                                                            Special Instructions: {group.ticketInfo.specialInstructions}
                                                        </Card.Text>
                                                    )}
                                                </Card.Body>
                                            </Card>
                                        ))}
                                    </Accordion.Body>
                                </Accordion.Item>
                            </Card>
                        </Accordion>
                        );
                    })
            )}
        </div>
    );
};
export default Backstage