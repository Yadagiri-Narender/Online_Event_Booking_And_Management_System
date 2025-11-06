document.addEventListener("DOMContentLoaded", function() {
    // Initialize variables
    const token = localStorage.getItem('token');
    const urlParams = new URLSearchParams(window.location.search);
    const eventId = urlParams.get('id');
    const API_BASE = 'http://localhost:4000/api';
    let eventPrice = 50;

    // Get DOM elements
    const standardPass = document.getElementById('standard-pass');
    const vipPass = document.getElementById('vip-pass');
    const totalQuantityDisplay = document.getElementById('total-quantity');
    const subtotalDisplay = document.getElementById('subtotal');
    const proceedBtn = document.getElementById('proceed-btn');
    const eventDetailsTable = document.getElementById('event_details');
    const ticketSummary = document.getElementById('ticket-summary');
    const perTicketFees = document.getElementById('per-ticket-fees');

    // Function to update total price and ticket summary
    function updateTotal() {
        const standardQty = parseInt(standardPass?.value) || 0;
        const vipQty = parseInt(vipPass?.value) || 0;
        const qty = standardQty + vipQty;
        
        // Calculate fees and total
        const standardTotal = standardQty * eventPrice;
        const vipTotal = vipQty * (eventPrice * 2);
        const serviceFee = qty * 2.50; // $2.50 service fee per ticket
        const total = standardTotal + vipTotal + serviceFee;
        
        // Update quantity and total displays
        if (totalQuantityDisplay) totalQuantityDisplay.textContent = qty;
        if (subtotalDisplay) subtotalDisplay.textContent = total.toFixed(2);
        
        // Update ticket summary section
        if (ticketSummary) {
            ticketSummary.innerHTML = `
                <div class="ticket-summary-header">
                    <h3>Order Summary</h3>
                    ${qty > 0 ? `<span class="ticket-count">${qty} ticket${qty > 1 ? 's' : ''} selected</span>` : ''}
                </div>
                ${standardQty > 0 ? `
                <div class="ticket-line-item">
                    <span>Standard Pass × ${standardQty}</span>
                    <span>$${standardTotal.toFixed(2)}</span>
                </div>` : ''}
                ${vipQty > 0 ? `
                <div class="ticket-line-item">
                    <span>VIP Pass × ${vipQty}</span>
                    <span>$${vipTotal.toFixed(2)}</span>
                </div>` : ''}
                ${qty > 0 ? `
                <div class="ticket-line-item fee">
                    <span>Service Fee</span>
                    <span>$${serviceFee.toFixed(2)}</span>
                </div>
                <div class="ticket-line-item total">
                    <span><strong>Total</strong></span>
                    <span><strong>$${total.toFixed(2)}</strong></span>
                </div>` : '<p class="no-tickets">No tickets selected</p>'}
            `;
        }

        // Update per-ticket pricing info
        if (perTicketFees) {
            perTicketFees.innerHTML = `
                <div class="fees-info">
                    <small>* Service fee: $2.50 per ticket</small>
                    <small>* All prices include applicable taxes</small>
                </div>
            `;
        }

        // Update proceed button state
        if (proceedBtn) {
            proceedBtn.disabled = qty === 0;
            proceedBtn.className = qty === 0 ? 'btn btn-disabled' : 'btn btn-primary';
        }
    }

    // Function to generate random seat numbers
    function generateRandomSeats(quantity) {
        const seats = new Set();
        while(seats.size < quantity) {
            const row = String.fromCharCode(65 + Math.floor(Math.random() * 8)); // A to H
            const number = Math.floor(Math.random() * 30) + 1; // 1 to 30
            seats.add(`${row}${number}`);
        }
        return Array.from(seats).join(', ');
    }

    // Check if event ID exists
    if (!eventId) {
        const nameElement = document.getElementById('event-name');
        const confirmationElement = document.getElementById('booking-confirmation');
        
        if (nameElement) nameElement.textContent = '— NO EVENT SELECTED —';
        if (confirmationElement) {
            confirmationElement.innerHTML = `
                <h3 style="color: red;">Error: No Event Specified in URL</h3>
                <p>Please return to the <a href="venue.html">Events Page</a> and select an event to book tickets.</p>
            `;
        }
        if (proceedBtn) proceedBtn.disabled = true;
        return;
    }

    // Initialize event listeners for quantity inputs
    if (standardPass) {
        standardPass.addEventListener('input', updateTotal);
    }
    if (vipPass) {
        vipPass.addEventListener('input', updateTotal);
    }

    // Fetch event details
    fetch(`${API_BASE}/events/${eventId}`)
        .then(function(res) {
            if (!res.ok) throw new Error('Event data fetch failed');
            return res.json();
        })
        .then(function(event) {
            if (!event) {
                throw new Error('No event data received');
            }

            console.log("Event data received:", event); // Debug log

            // Update event name
            const eventNameElements = document.querySelectorAll('[id="event-name"]');
            eventNameElements.forEach(function(el) {
                if (el) el.textContent = event.title;
            });
            
            // Update price information
            eventPrice = parseFloat(event.price) > 0 ? parseFloat(event.price) : 50;
            
            const standardLabel = document.getElementById('standard-pass-label');
            const vipLabel = document.getElementById('vip-pass-label');
            
            if (standardLabel) {
                standardLabel.textContent = `Standard Pass ($${eventPrice.toFixed(2)}):`;
            }
            if (vipLabel) {
                vipLabel.textContent = `VIP Pass ($${(eventPrice * 2).toFixed(2)}):`;
            }

            // Update organizer info
            const organizerSpan = document.getElementById('organizer');
            if (organizerSpan) {
                organizerSpan.textContent = event.organizer_id ? 
                    `Event Organizer #${event.organizer_id}` : 'Event Corp';
            }
            
            // Update event details table
            if (eventDetailsTable) {
                const availableSeats = event.seats || 0;
                const randomSeats = generateRandomSeats(Math.min(5, availableSeats));
                
                eventDetailsTable.innerHTML = `
                    <tr><th colspan="2">EVENT DETAILS</th></tr>
                    <tr>
                        <td><strong>🎫 Event Name:</strong></td>
                        <td><span style="color: var(--primary-color); font-weight: bold;">${event.title}</span></td>
                    </tr>
                    <tr>
                        <td><strong>📆 Date:</strong></td>
                        <td>${event.date}</td>
                    </tr>
                    <tr>
                        <td><strong>📌 Location:</strong></td>
                        <td>${event.location || 'TBA'}</td>
                    </tr>
                    <tr>
                        <td><strong>🎟️ Available Tickets:</strong></td>
                        <td><span style="color: var(--primary-color); font-weight: bold;">${event.seats}</span> remaining</td>
                    </tr>
                    <tr>
                        <td><strong>💺 Sample Seat Numbers:</strong></td>
                        <td><span style="color: var(--primary-color); font-weight: bold;">${randomSeats}</span></td>
                    </tr>
                    <tr>
                        <td colspan="2">
                            <strong>🎪 Event Description:</strong>
                            <div style="margin-top: 10px; padding: 15px; background: var(--background-light); border-radius: var(--radius-sm); line-height: 1.6;">
                                ${event.description || 'No description available.'}
                            </div>
                        </td>
                    </tr>
                `;
            }
            
            updateTotal();
        })
        .catch(function(error) {
            console.error('Error fetching event details:', error);
            const confirmationElement = document.getElementById('booking-confirmation');
            if (confirmationElement) {
                confirmationElement.innerHTML = `
                    <h3 style="color: red;">Error: Failed to load event details</h3>
                    <p>Please try again later or contact support if the problem persists.</p>
                `;
            }
            if (proceedBtn) {
                proceedBtn.disabled = true;
            }
        });

    // Add proceed button functionality
    if (proceedBtn) {
        proceedBtn.addEventListener('click', function() {
            if (!token) {
                alert('Please log in to book tickets.');
                window.location.href = 'login.html';
                return;
            }

            const requestedSeats = parseInt(totalQuantityDisplay?.textContent) || 0;

            if (requestedSeats <= 0) {
                alert('Please select at least one ticket.');
                return;
            }

            fetch(`${API_BASE}/bookings`, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json', 
                    'Authorization': `Bearer ${token}` 
                },
                body: JSON.stringify({ 
                    event_id: eventId, 
                    quantity: requestedSeats 
                })
            })
            .then(function(res) { return res.json(); })
            .then(function(data) {
                if (data.ticket_id) {
                    const confirmationElement = document.getElementById('booking-confirmation');
                    if (confirmationElement) {
                        confirmationElement.innerHTML = `
                            <div class="booking-success">
                                <div class="success-icon">✓</div>
                                <h3>Booking Confirmed!</h3>
                                <div class="booking-details">
                                    <div class="detail-item">
                                        <span class="label">Ticket ID:</span>
                                        <span class="value">${data.ticket_id}</span>
                                    </div>
                                    <div class="detail-item">
                                        <span class="label">Quantity:</span>
                                        <span class="value">${data.booked_quantity} ticket${data.booked_quantity > 1 ? 's' : ''}</span>
                                    </div>
                                    <div class="detail-item">
                                        <span class="label">Status:</span>
                                        <span class="value status-confirmed">Confirmed</span>
                                    </div>
                                </div>
                                <div class="confirmation-message">
                                    <p>Your booking has been confirmed successfully!</p>
                                    <p>A confirmation email will be sent to your registered email address.</p>
                                    <p class="redirect-message">Redirecting to your Dashboard in 2 seconds...</p>
                                </div>
                            </div>
                        `;

                        // Add success animation class
                        confirmationElement.classList.add('booking-confirmed');
                    }
                    
                    setTimeout(function() {
                        window.location.replace('dashboard.html');
                    }, 2000);
                } else {
                    alert('Booking failed: ' + (data.error || 'Unknown server error.'));
                }
            })
            .catch(function(err) {
                const confirmationElement = document.getElementById('booking-confirmation');
                if (confirmationElement) {
                    confirmationElement.innerHTML = `
                        <div class="booking-error">
                            <div class="error-icon">!</div>
                            <h3>Booking Failed</h3>
                            <div class="error-details">
                                <p class="error-message">${err.message}</p>
                                <div class="error-actions">
                                    <button class="btn btn-secondary" onclick="window.location.reload()">Try Again</button>
                                    <button class="btn btn-outline" onclick="window.history.back()">Go Back</button>
                                </div>
                            </div>
                        </div>
                    `;
                    confirmationElement.classList.add('booking-failed');
                } else {
                    alert('Network error during booking: ' + err.message);
                }
            });
        });
    }
});zzz