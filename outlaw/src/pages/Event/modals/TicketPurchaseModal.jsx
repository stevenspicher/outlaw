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
                                 offerVipPricing,
                                 vipTicketCost,
                                 vipPairPrice,
                                 showGlutenFreeOption,
                                 showVeganOption,
                                 totalCost,
                                 setTotalCost,
                                 ticketObj,
                                 setTicketObj
                             }) {
    const [showPaymentOptions, setShowPaymentOptions] = useState(false)
    const [showTicketModal, setShowTicketModal] = useState(true)
    const [vipTickets, setVipTickets] = useState({})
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
        setVipTickets({})
        setShowPaymentOptions(false)
        setShowTicketModal(true)
    }

    // Calculate total cost based on ticket count and VIP selections
    const calculateTotalCost = (ticketCount, vipSelections) => {
        if (ticketCount <= 0) {
            return "0";
        }

        // Count regular and VIP tickets
        let regularCount = 0;
        let vipCount = 0;

        for (let i = 0; i < ticketCount; i++) {
            if (vipSelections[i]) {
                vipCount++;
            } else {
                regularCount++;
            }
        }

        let total = 0;

        // Calculate regular tickets cost
        if (regularCount > 0) {
            if (ticketPairs) {
                const pairs = Math.floor(regularCount / 2);
                const hasOddTicket = regularCount % 2 === 1;
                total += (pairs * parseFloat(pairPrice)) + (hasOddTicket ? parseFloat(ticketCost) : 0);
            } else {
                total += regularCount * parseFloat(ticketCost);
            }
        }

        // Calculate VIP tickets cost
        if (vipCount > 0 && offerVipPricing) {
            if (ticketPairs && vipPairPrice) {
                const vipPairs = Math.floor(vipCount / 2);
                const hasOddVipTicket = vipCount % 2 === 1;
                total += (vipPairs * parseFloat(vipPairPrice)) + (hasOddVipTicket ? parseFloat(vipTicketCost) : 0);
            } else {
                total += vipCount * parseFloat(vipTicketCost);
            }
        }

        return total.toString();
    }

    const handleVipToggle = (ticketIndex, isVip) => {
        const newVipTickets = { ...vipTickets, [ticketIndex]: isVip };
        setVipTickets(newVipTickets);

        // Update ticketObj with VIP status
        ticketObj[ticketIndex] = { ...ticketObj[ticketIndex], isVip: isVip };
        setTicketObj(ticketObj);

        // Recalculate total
        const newTotal = calculateTotalCost(parseInt(numberOfTickets), newVipTickets);
        setTotalCost(newTotal);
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
                                    {offerVipPricing && ' - add tickets to see VIP options'}
                                </Form.Label>
                                <Form.Control type="text" value={numberOfTickets} onChange={(e) => {
                                    const value = e.target.value;
                                    setNumberOfTickets(value);

                                    const quantity = parseInt(value);
                                    if (quantity > 0) {
                                        // Reset VIP selections when ticket count changes
                                        const newVipTickets = {};
                                        for (let i = 0; i < quantity; i++) {
                                            newVipTickets[i] = vipTickets[i] || false;
                                        }
                                        setVipTickets(newVipTickets);

                                        const total = calculateTotalCost(quantity, newVipTickets);
                                        setTotalCost(total);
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
                                { (!showOptions && !offerVipPricing) ? <></> :
                                    [...Array(parseInt(numberOfTickets))].map((_, i) => (
                                        <div key={i} className="border-class">
                                        <React.Fragment >
                                            {showOptions && (
                                                <Form.Group className="mb-3">
                                                    <Form.Label>Ticket #{i + 1} - Name</Form.Label>
                                                    <Form.Control type="text" value={ticketHolderNames[i]}
                                                                  onChange={(e) => {
                                                                      ticketObj[i] = {...ticketObj[i], name : e.target.value};
                                                                      setTicketObj(ticketObj)
                                                                  }} required/>
                                                </Form.Group>
                                            )}
                                            {offerVipPricing && (
                                                <Form.Group className="mb-3">
                                                    <Form.Check
                                                        type="checkbox"
                                                        id={`vip-checkbox-${i}`}
                                                        label={`Ticket #${i + 1} - VIP (+$${(vipTicketCost - ticketCost).toFixed(2)})`}
                                                        checked={vipTickets[i] || false}
                                                        onChange={(e) => handleVipToggle(i, e.target.checked)}
                                                    />
                                                </Form.Group>
                                            )}
                                            {showOptions && (
                                                <Form.Group className="mb-3">
                                                    {optionsList[0] && (
                                                        <>
                                                            <Form.Label>Meal Options</Form.Label>
                                                            <Form.Select defaultValue="" required onChange={(e) => {
                                                                ticketObj[i] = {...ticketObj[i], options : e.target.value};
                                                                setTicketObj(ticketObj)
                                                            }}>
                                                                <option disabled value="">Select a meal option</option>
                                                                {/* Prompt: Map through the "options" prop to generate choices below */}
                                                                {optionsList.map((option, index) => (
                                                                    <option key={index} value={option.value}>{option.label}</option>
                                                                ))}
                                                            </Form.Select>
                                                        </>
                                                    )}
                                                    {showGlutenFreeOption && (
                                                        <Form.Check
                                                            type="checkbox"
                                                            id={`gluten-free-checkbox-${i}`}
                                                            label={`Gluten Free?`}
                                                            onChange={(e) => {
                                                                if (e.target.checked) {
                                                                    ticketObj[i] = {...ticketObj[i], gf : e.target.checked};
                                                                    setTicketObj(ticketObj)
                                                                }
                                                            }}
                                                        />
                                                    )}
                                                    {showVeganOption && (
                                                        <Form.Check
                                                            type="checkbox"
                                                            id={`vegan-checkbox-${i}`}
                                                            label={`Vegan?`}
                                                            onChange={(e) => {
                                                                if (e.target.checked) {
                                                                    ticketObj[i] = {...ticketObj[i], vegan : e.target.checked};
                                                                    setTicketObj(ticketObj)
                                                                }
                                                            }}
                                                        />
                                                    )}
                                                </Form.Group>
                                            )}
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