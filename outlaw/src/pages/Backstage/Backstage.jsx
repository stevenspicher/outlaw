// Sample Component for displaying tickets sold for each date
import {useEffect, useState} from "react";
import Card from 'react-bootstrap/Card'
import {sampleData} from "./sampleData.ts"
import { Accordion, Button, ButtonGroup } from 'react-bootstrap';
import {getDocumentsFromFirebase} from "../../services/firebase/dbFunction.ts";
import { utils, writeFile } from 'xlsx';
import Badge from 'react-bootstrap/Badge';
import { useNavigate } from 'react-router-dom';
// Calculate the total number of tickets sold



const Backstage = () => {
    const navigate = useNavigate();
    const [ticketsData, setTicketsData] = useState({});
    const [excelData, setExcelData] = useState([])
let grunerTotalTicketsSold = Object.values(ticketsData).reduce((total, group) => {
    return total + (group.ticketInfo.venue === "Gruner Brothers" ? Number(group.ticketInfo.numberOfTickets) : 0);
}, 0);

// Calculate the total cost of all tickets sold
let grunerTotalTicketCost = Object.values(ticketsData).reduce((total, group) => {
    return total + (group.ticketInfo.venue === "Gruner Brothers" ? Number(group.ticketInfo.totalCost) : 0);
}, 0);

let gruner2TotalTicketsSold = Object.values(ticketsData).reduce((total, group) => {
        return total + (group.ticketInfo.venue === "Gruner Brothers Brewing - May 18th" ? Number(group.ticketInfo.numberOfTickets) : 0);
    }, 0);

// Calculate the total cost of all tickets sold
    let gruner2TotalTicketCost = Object.values(ticketsData).reduce((total, group) => {
        return total + (group.ticketInfo.venue === "Gruner Brothers Brewing - May 18th" ? Number(group.ticketInfo.totalCost) : 0);
    }, 0);

    let kayceeTotalTicketsSold = Object.values(ticketsData).reduce((total, group) => {
        return total + (group.ticketInfo.venue === "The Invasion Bar and Restaurant - Kaycee, WY" ? Number(group.ticketInfo.numberOfTickets) : 0);
    }, 0);

// Calculate the total cost of all tickets sold
    let kayceeTotalTicketCost = Object.values(ticketsData).reduce((total, group) => {
        return total + (group.ticketInfo.venue === "The Invasion Bar and Restaurant - Kaycee, WY" ? Number(group.ticketInfo.totalCost) : 0);
    }, 0);

    let CSBTotalTicketsSold = Object.values(ticketsData).reduce((total, group) => {
        return total + (group.ticketInfo.venue === "Cowboy State Brewing" ? Number(group.ticketInfo.numberOfTickets) : 0);
    }, 0);

// Calculate the total cost of all tickets sold
    let CSBTotalTicketCost = Object.values(ticketsData).reduce((total, group) => {
        return total + (group.ticketInfo.venue === "Cowboy State Brewing" ? Number(group.ticketInfo.totalCost) : 0);
    }, 0);




    const exportToExcel = () => {
let data = [];

        Object.entries(ticketsData).map((tickets) => {
let ticketInfo = [];
            if ( tickets[1].ticketInfo.venue === "Cowboy State Brewing") {
                let guest;
                Object.entries(tickets[1].ticketInfo.ticketObj).map((ticket,index) => {
                    if (ticket[1].vegan === true) {guest = " " + ticket[1].name + " - vegan"}
                    else if (ticket[1].gf === true) {guest = " " + ticket[1].name + " - gluten-free"}
                    else if (ticket[1].vegan === true && ticket[1].gf === true) {guest = " " +  ticket[1].name + " - vegan & gluten-free"}
                    else guest = " " +  ticket[1].name
                    ticketInfo.push(guest)
                })
                data.push({
                    ticketHolder: tickets[1].payer.name.given_name + " " + tickets[1].payer.name.surname,
                    guests: ticketInfo.toString(),
                    specialInstructions: tickets[1].ticketInfo.specialInstructions
                })
        }
            })
        console.log(data)
        let glutenFreeCount;
        // Convert JSON to Worksheet
           const worksheet = utils.json_to_sheet(data);

        worksheet['!cols'] = [
            { wch: 20 }, // "ticketHolder" column width. Adjust as needed.
            { wch: 15 }, // "guests" column width. Adjust as needed.
            { wch: 50 }  // "specialInstructions" column width. Adjust as needed.
        ];

            // Create a workbook
            const workbook = utils.book_new();

            utils.book_append_sheet(workbook, worksheet, "Sheet1");
            //
            // Export book
            writeFile(workbook, ticketsData[0].ticketInfo.venue + '.xlsx');
    };

useEffect(() => {
   getDocumentsFromFirebase().then(r => {
       console.log(r)
       setTicketsData(r);
               })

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
            {/*    <Accordion defaultActiveKey="0">*/}
            {/*        <Card>*/}
            {/*        <Accordion.Item>*/}
            {/*        <Accordion.Header>*/}
            {/*            <Card.Title>Gruner Brothers Brewing - April 6th</Card.Title>*/}
            {/*        </Accordion.Header>*/}
            {/*        <Accordion.Body>*/}
            {/*    <Button variant="primary" onClick={exportToExcel}>Export</Button>*/}
            {/*        <Card.Body>*/}
            {/*    <Card.Footer className="text-muted">Total Tickets Sold: {grunerTotalTicketsSold} Total Sales: ${grunerTotalTicketCost}</Card.Footer>*/}
            {/*        </Card.Body>*/}
            {/*{Object.entries(ticketsData).map((group, index) => {*/}
            {/*    if (group[1].ticketInfo.venue === "Gruner Brothers")*/}
            {/*    return (*/}
            {/*    <Card key={`accord-${index}`} style={{width: '400px'}}>*/}
            {/*            <Card.Title>Card Holder: {group[1].payer.name.given_name} {group[1].payer.name.surname} </Card.Title>*/}
            {/*            <Card.Title>Number of Tickets: {group[1].ticketInfo.numberOfTickets}</Card.Title>*/}
            {/*            <Card.Title>Total Cost: {group[1].ticketInfo.totalCost}</Card.Title>*/}
            {/*        <Card.Body>*/}
            {/*            <Card.Title>Guests:</Card.Title>*/}
            {/*            <Card.Title> {Object.entries(group[1].ticketInfo.ticketHolderNames).map((name, guestIndex) =>*/}
            {/*            { return (*/}

            {/*               <p key={guestIndex}>{guestIndex +1}: {name[1]}</p>*/}
            {/*            )*/}
            {/*            })}</Card.Title>*/}
            {/*            <Card.Title>{(() => {*/}
            {/*                const glutenFreeCount = Object.values(group[1].ticketInfo.mealOptions)*/}
            {/*                    .filter(mealOption => mealOption).length;*/}
            {/*                if (glutenFreeCount > 0) {*/}
            {/*                    return (*/}
            {/*                        <>*/}
            {/*                            Gluten free: {glutenFreeCount}*/}
            {/*                        </>*/}
            {/*                    )*/}
            {/*                }*/}
            {/*            })()}</Card.Title>*/}
            {/*        </Card.Body>*/}

            {/*    </Card>*/}
            {/*)})}*/}
            {/*        </Accordion.Body>*/}
            {/*</Accordion.Item>*/}
            {/*</Card>*/}
            {/*    </Accordion>*/}
            {/*<Accordion defaultActiveKey="0">*/}
            {/*    <Card>*/}
            {/*        <Accordion.Item>*/}
            {/*            <Accordion.Header>*/}
            {/*                <Card.Title>The Invasion Bar and Restaurant - Kaycee, WY</Card.Title>*/}
            {/*            </Accordion.Header>*/}
            {/*            <Accordion.Body>*/}
            {/*                <Button variant="primary" onClick={exportToExcel}>Export</Button>*/}
            {/*                <Card.Body>*/}
            {/*                    <Card.Footer className="text-muted">Total Tickets Sold: {kayceeTotalTicketsSold} Total Sales: ${kayceeTotalTicketCost}</Card.Footer>*/}
            {/*                </Card.Body>*/}
            {/*                {Object.entries(ticketsData).map((group, index) => {*/}
            {/*                    if (group[1].ticketInfo.venue === "The Invasion Bar and Restaurant - Kaycee, WY")*/}
            {/*                        return (*/}
            {/*                            <Card key={`accord-${index}`} style={{width: '400px'}}>*/}
            {/*                                <Card.Title>Card Holder: {group[1].payer.name.given_name} {group[1].payer.name.surname} </Card.Title>*/}
            {/*                                <Card.Title>Number of Tickets: {group[1].ticketInfo.numberOfTickets}</Card.Title>*/}
            {/*                                <Card.Title>Total Cost: {group[1].ticketInfo.totalCost}</Card.Title>*/}
            {/*                                <Card.Body>*/}
            {/*                                    /!*<Card.Title>Guests:</Card.Title>*!/*/}
            {/*                                    /!*<Card.Title> {Object.entries(group[1].ticketInfo.ticketHolderNames).map((name, guestIndex) =>*!/*/}
            {/*                                    /!*{ return (*!/*/}

            {/*                                    /!*    <p key={guestIndex}>{guestIndex +1}: {name[1]}</p>*!/*/}
            {/*                                    /!*)*!/*/}
            {/*                                    /!*})}</Card.Title>*!/*/}
            {/*                                    /!*<Card.Title>{(() => {*!/*/}
            {/*                                    /!*    const glutenFreeCount = Object.values(group[1].ticketInfo.mealOptions)*!/*/}
            {/*                                    /!*        .filter(mealOption => mealOption).length;*!/*/}
            {/*                                    /!*    if (glutenFreeCount > 0) {*!/*/}
            {/*                                    /!*        return (*!/*/}
            {/*                                    /!*            <>*!/*/}
            {/*                                    /!*                Gluten free: {glutenFreeCount}*!/*/}
            {/*                                    /!*            </>*!/*/}
            {/*                                    /!*        )*!/*/}
            {/*                                    /!*    }*!/*/}
            {/*                                    /!*})()}</Card.Title>*!/*/}
            {/*                                </Card.Body>*/}

            {/*                            </Card>*/}
            {/*                        )})}*/}
            {/*            </Accordion.Body>*/}
            {/*        </Accordion.Item>*/}
            {/*    </Card>*/}
            {/*</Accordion>*/}
            {/*        <Accordion defaultActiveKey="0">*/}
            {/*            <Card>*/}
            {/*                <Accordion.Item>*/}
            {/*                    <Accordion.Header>*/}
            {/*                        <Card.Title>Gruner Brothers Brewing - May 18th</Card.Title>*/}
            {/*                    </Accordion.Header>*/}
            {/*                    <Accordion.Body>*/}
            {/*                        <Button variant="primary" onClick={exportToExcel}>Export</Button>*/}
            {/*                        <Card.Body>*/}
            {/*                            <Card.Footer className="text-muted">Total Tickets Sold: {gruner2TotalTicketsSold} Total Sales: ${gruner2TotalTicketCost}</Card.Footer>*/}
            {/*                        </Card.Body>*/}
            {/*                        {Object.entries(ticketsData).map((group, index) => {*/}
            {/*                            if (group[1].ticketInfo.venue === "Gruner Brothers Brewing - May 18th")*/}
            {/*                                return (*/}
            {/*                                    <Card key={`accord-${index}`} style={{width: '400px'}}>*/}
            {/*                                        <Card.Title>Card Holder: {group[1].payer.name.given_name} {group[1].payer.name.surname} </Card.Title>*/}
            {/*                                        <Card.Title>Number of Tickets: {group[1].ticketInfo.numberOfTickets}</Card.Title>*/}
            {/*                                        <Card.Title>Total Cost: {group[1].ticketInfo.totalCost}</Card.Title>*/}
            {/*                                        <Card.Body>*/}
            {/*                                            <Card.Title>Guests:</Card.Title>*/}
            {/*                                            <Card.Title>{Object.entries(group[1].ticketInfo.ticketObj).map((ticket, guestIndex) => {*/}

            {/*                                                console.log(ticket)*/}
            {/*                                                return (*/}
            {/*                                                    <p key={guestIndex}>{ticket[1].name} {ticket[1].gf && (*/}
            {/*                                                         <Badge bg="primary">Gluten Free</Badge>*/}
            {/*                                                    )} {ticket[1].vegan &&  (*/}
            {/*                                                         <Badge bg="success">Vegan</Badge>*/}
            {/*                                                    )} </p>*/}
            {/*                                                )*/}
            {/*                                            })}</Card.Title>*/}

            {/*                                        </Card.Body>*/}

            {/*                                    </Card>*/}
            {/*                                )})}*/}
            {/*                    </Accordion.Body>*/}
            {/*                </Accordion.Item>*/}
            {/*    </Card>*/}
            {/*</Accordion>*/}
            <Accordion defaultActiveKey="0">
                <Card>
                    <Accordion.Item>
                        <Accordion.Header>
                            <Card.Title>Cowboy State Brewing</Card.Title>
                        </Accordion.Header>
                        <Accordion.Body>
                            <Button variant="primary" onClick={exportToExcel}>Export</Button>
                            <Card.Body>
                                <Card.Footer className="text-muted">Total Tickets Sold: {CSBTotalTicketsSold} Total Sales: ${CSBTotalTicketCost}</Card.Footer>
                            </Card.Body>
                            {Object.entries(ticketsData).map((group, index) => {
                                if (group[1].ticketInfo.venue === "Cowboy State Brewing")
                                    return (
                                        <Card key={`accord-${index}`} style={{width: '400px'}}>
                                            <Card.Title>Card Holder: {group[1].payer.name.given_name} {group[1].payer.name.surname} </Card.Title>
                                            <Card.Title>Number of Tickets: {group[1].ticketInfo.numberOfTickets}</Card.Title>
                                            <Card.Title>Total Cost: {group[1].ticketInfo.totalCost}</Card.Title>
                                            <Card.Body>
                                                {/*<Card.Title>Guests:</Card.Title>*/}
                                                {/*<Card.Title> {Object.entries(group[1].ticketInfo.ticketHolderNames).map((name, guestIndex) =>*/}
                                                {/*{ return (*/}

                                                {/*    <p key={guestIndex}>{guestIndex +1}: {name[1]}</p>*/}
                                                {/*)*/}
                                                {/*})}</Card.Title>*/}
                                                {/*<Card.Title>{(() => {*/}
                                                {/*    const glutenFreeCount = Object.values(group[1].ticketInfo.mealOptions)*/}
                                                {/*        .filter(mealOption => mealOption).length;*/}
                                                {/*    if (glutenFreeCount > 0) {*/}
                                                {/*        return (*/}
                                                {/*            <>*/}
                                                {/*                Gluten free: {glutenFreeCount}*/}
                                                {/*            </>*/}
                                                {/*        )*/}
                                                {/*    }*/}
                                                {/*})()}</Card.Title>*/}
                                            </Card.Body>

                                        </Card>
                                    )})}
                        </Accordion.Body>
                    </Accordion.Item>
                </Card>
            </Accordion>
        </div>
    );
};
export default Backstage