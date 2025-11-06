/**
 * email_sender.js
 * Simulated Email Sender Module
 */

function sendBookingConfirmation(userEmail, eventTitle, ticketId, quantity) {
    console.log("--- SIMULATED EMAIL SERVICE ---");
    console.log(`To: ${userEmail}`);
    console.log(`Subject: Booking Confirmation: ${eventTitle}`);
    console.log(`Body: 
        Your booking for ${eventTitle} is confirmed!
        Tickets booked: ${quantity}
        Your unique Ticket ID: ${ticketId}
        Thank you for using our Event Booking System.
    `);
    console.log("-------------------------------");
    return true;
}

module.exports = { sendBookingConfirmation };