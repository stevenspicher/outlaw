import React, {useEffect, useState} from 'react';
import {Button, Form, Modal} from 'react-bootstrap';
import {
    PayPalScriptProvider,
} from "@paypal/react-paypal-js";
import CheckoutModal from "./CheckoutModal.jsx";
import Stack from "react-bootstrap/Stack";
import '../../css/EventCalendar.css'
import ConfirmationModal from "./ConfirmationModal.jsx";

function TicketPurchaseModal({
                                 show,
                                 onHide,
                                 onSubmit,
                                 date,
                                 venue,
                                 showOptions,
                                 ticketHolderNames,
                                 numberOfTickets,
                                 setNumberOfTickets,
                                 optionsList,
                                 specialInstructions,
                                 setSpecialInstructions,
                                 ticketCost,
                                 ticketPairs,
                                 pairPrice,
                                 totalCost,
                                 setTotalCost,
                                 ticketObj,
                                 setTicketObj
                             }) {
    const [showPaymentOptions, setShowPaymentOptions] = useState(false)
    const [showTicketModal, setShowTicketModal] = useState(true)
    const initialOptions = {
        "client-id": 'AVHdlUjjl49BqebNpOl_iv3hv2TZMBet1ZufwX2bxSS-0W6tbLnVg83KPSBszOCaGkkyUwqzVeWBoJGL',
        currency: "USD",
        intent: "capture",
        disableFunding: "credit",
    };

 let ticketInfoObj = {};
    const handleShow = () => {
        if (totalCost === "0" || totalCost === 0) {
            alert("please select number of tickets and meal options")
        } else {
            setShowPaymentOptions(true)
            setShowTicketModal(false)
        }
    }
    const handleClose = () => {
        setNumberOfTickets(0)
        setSpecialInstructions('')
        setTicketObj({})
        setShowPaymentOptions(false)
        setShowTicketModal(true)

    }

    return (
        <>
            {!showTicketModal ? <>
                    <PayPalScriptProvider options={initialOptions}>
                        <CheckoutModal show={showPaymentOptions} handleClose={handleClose} totalCost={totalCost} closeTicketModal={onHide} options={{
                            venue: venue,
                            date: date,
                            numberOfTickets: numberOfTickets,
                            totalCost: totalCost,
                            specialInstructions: specialInstructions,
                            ticketObj: ticketObj
                        }}/>
                    </PayPalScriptProvider>
                </> :
                <Modal show={show} onHide={onHide}>
                    <Modal.Header closeButton>
                        <Stack>
                        <Modal.Title>Venue: {venue}</Modal.Title>
                            <Modal.Title>Date: {date.toLocaleDateString('en-US')}</Modal.Title>

                        </Stack>
                    </Modal.Header>
                    <Modal.Body>
                        <Form onSubmit={onSubmit}>
                            <Form.Group className="mb-3">
                                <Form.Label>
                                    Number of Tickets
                                    {ticketPairs
                                        ? ` (1 ticket: $${ticketCost}, 2 tickets: $${pairPrice})`
                                        : ` ($${ticketCost} per ticket)`
                                    }
                                </Form.Label>
                                <Form.Control type="text" value={numberOfTickets} onChange={(e) => {
                                    const value = e.target.value;
                                    setNumberOfTickets(value);

                                    const quantity = parseInt(value);
                                    if (quantity > 0) {
                                        let total;
                                        if (ticketPairs) {
                                            const pairs = Math.floor(quantity / 2);
                                            const hasOddTicket = quantity % 2 === 1;
                                            total = (pairs * parseFloat(pairPrice)) + (hasOddTicket ? parseFloat(ticketCost) : 0);
                                        } else {
                                            total = quantity * parseFloat(ticketCost);
                                        }
                                        setTotalCost(total.toString());
                                    } else {
                                        setTotalCost("0");
                                    }
                                }} required/>
                            </Form.Group>
                            {totalCost === "0" ? <></> : <>
                                <Form.Label><h3>Total Cost: {new Intl.NumberFormat('en-US', {
                                    style: 'currency',
                                    currency: 'USD'
                                }).format(Number(totalCost))}</h3></Form.Label>

                                {/* Generate the Ticket Holder and Meal Option fields */}
                                { !showOptions ? <></> :
                                    [...Array(parseInt(numberOfTickets))].map((_, i) => (
                                        <div key={i} className="border-class">
                                        <React.Fragment >
                                            <Form.Group className="mb-3">
                                                <Form.Label>Ticket #{i + 1} - Name</Form.Label>
                                                <Form.Control type="text" value={ticketHolderNames[i]}
                                                              onChange={(e) => {
                                                                  ticketObj[i] = {...ticketObj[i], name : e.target.value};
                                                                  setTicketObj(ticketObj)
                                                              }} required/>
                                            </Form.Group>
                                            <Form.Group className="mb-3">
                                                <Form.Label>Meal Options</Form.Label>
                                                {optionsList[0] ?
                                                <Form.Select defaultValue="" required onChange={(e) => {
                                                    ticketObj[i] = {...ticketObj[i], options : e.target.value};
                                                    setTicketObj(ticketObj)
                                                }}>
                                                    <option disabled value="">Select a meal option</option>
                                                    {/* Prompt: Map through the "options" prop to generate choices below */}
                                                     optionsList.map((option, index) => (
                                                        <option key={index} value={option.value}>{option.label}</option>
                                                    ))
                                                </Form.Select>: <></>}
                                                <Form.Check
                                                    type="checkbox"
                                                    id={`custom-checkbox-${i}`}
                                                    label={`Gluten Free?`}
                                                    onChange={(e) => {
                                                        if (e.target.checked) {
                                                            ticketObj[i] = {...ticketObj[i], gf : e.target.checked};
                                                            setTicketObj(ticketObj)
                                                        }
                                                        // } else {setGlutenFree(glutenFree)}
                                                    }}
                                                />
                                                <Form.Check
                                                    type="checkbox"
                                                    id={`custom-checkbox-${i}`}
                                                    label={`Vegan?`}
                                                    onChange={(e) => {
                                                        if (e.target.checked) {
                                                            ticketObj[i] = {...ticketObj[i], vegan : e.target.checked};
                                                            setTicketObj(ticketObj)
                                                        }
                                                        // } else {setGlutenFree(glutenFree)}
                                                    }}
                                                />
                                            </Form.Group>
                                        </React.Fragment>
                                        </div>
                                    ))
                                }
                                <Form.Group className="mb-3">
                                    <Form.Label>Special Instructions</Form.Label>
                                    <Form.Control as="textarea" rows={3} value={specialInstructions}
                                                  onChange={(e) => setSpecialInstructions(e.target.value)}/>
                                </Form.Group>
                            </>
                            }

                            <Button onClick={
                                handleShow
                            }>Checkout</Button>

                            <PayPalScriptProvider options={initialOptions}>
                                <CheckoutModal show={showPaymentOptions} handleClose={handleClose} totalCost={totalCost} closeTicketModal={onHide} options={{
                                    venue: venue,
                                    date: date,
                                    numberOfTickets: numberOfTickets,
                                    totalCost: totalCost,
                                    specialInstructions: specialInstructions,
                                    ticketObj: ticketObj
                                }}/>
                            </PayPalScriptProvider>
                        </Form>
                    </Modal.Body>
                </Modal>}
        </>
    );
}

export default TicketPurchaseModal;