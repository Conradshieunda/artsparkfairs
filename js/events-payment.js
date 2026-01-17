// js/events-payment.js
// Event registration and payment functionality

document.addEventListener('DOMContentLoaded', function () {
    // Event registration modals
    initEventRegistration();

    // Ticket purchase functionality
    initTicketPurchases();
});

function initEventRegistration() {
    // Create event registration modals dynamically
    const events = {
        'arts-festival': {
            name: 'Aurora Arts Festival 2026',
            date: 'May 16-17, 2026',
            location: 'Fletcher Park, Downtown Aurora',
            tickets: [
                { type: 'General Admission', price: 0, description: 'Free entry to festival' },
                { type: 'VIP Early Access', price: 25, description: 'Early entry at 9:00 AM + festival program' },
                { type: 'Artist Reception', price: 50, description: 'Friday evening reception with artists' }
            ]
        },
        'holiday-craft-fair': {
            name: 'Southwest Holiday Craft Fair',
            date: 'November 28-30, 2026',
            location: 'Aurora Convention Center',
            tickets: [
                { type: 'Single Day', price: 8, description: 'Admission for one day' },
                { type: 'Weekend Pass', price: 20, description: 'Access all three days' },
                { type: 'Early Bird', price: 15, description: 'Friday 4-6PM early access' }
            ]
        },
        'contemporary-art-show': {
            name: 'Contemporary Art Show & Sale',
            date: 'September 12-27, 2026',
            location: 'Artspark Fairs Main Gallery',
            tickets: [
                { type: 'Opening Reception', price: 25, description: 'September 11, 6-9PM' },
                { type: 'Curator Tour', price: 15, description: 'Guided tour with curator' },
                { type: 'Exhibition Catalog', price: 30, description: 'Full-color exhibition catalog' }
            ]
        },
        'makers-market': {
            name: 'Spring Maker\'s Market',
            date: 'April 4-5, 2026',
            location: 'Artspark Fairs Campus',
            tickets: [
                { type: 'General Admission', price: 0, description: 'Free entry to market' },
                { type: 'Workshop Pass', price: 45, description: 'Includes one workshop session' },
                { type: 'Maker Bundle', price: 75, description: 'Workshop + market tote bag' }
            ]
        }
    };

    // Add registration buttons to event pages
    addRegistrationButtons(events);
}

function addRegistrationButtons(events) {
    // For each event section, add registration buttons
    Object.keys(events).forEach(eventId => {
        const eventSection = document.getElementById(eventId);
        if (eventSection) {
            const actionsDiv = eventSection.querySelector('.event-actions');
            if (actionsDiv) {
                const registerBtn = document.createElement('button');
                registerBtn.className = 'btn btn-secondary';
                registerBtn.innerHTML = '<i class="fas fa-ticket-alt"></i> Register / Buy Tickets';
                registerBtn.onclick = () => openRegistrationModal(eventId, events[eventId]);
                actionsDiv.appendChild(registerBtn);
            }
        }
    });

    // Add to upcoming events list
    const upcomingItems = document.querySelectorAll('.upcoming-event-item');
    upcomingItems.forEach(item => {
        const actionsDiv = item.querySelector('.upcoming-event-actions');
        if (actionsDiv) {
            const title = item.querySelector('h3').textContent;
            const eventKey = getEventKey(title);

            if (eventKey) {
                const registerBtn = document.createElement('button');
                registerBtn.className = 'btn btn-small';
                registerBtn.innerHTML = '<i class="fas fa-ticket-alt"></i> Register';
                registerBtn.style.marginLeft = '10px';
                registerBtn.onclick = () => openRegistrationModal(eventKey, events[eventKey] || createDefaultEvent(title));
                actionsDiv.appendChild(registerBtn);
            }
        }
    });
}

function openRegistrationModal(eventId, eventData) {
    // Create modal HTML
    const modalHTML = `
        <div class="modal" id="registrationModal" style="display: none;">
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Register for ${eventData.name}</h3>
                    <button class="modal-close">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="event-info-summary">
                        <p><strong>Date:</strong> ${eventData.date}</p>
                        <p><strong>Location:</strong> ${eventData.location}</p>
                    </div>
                    
                    <div class="ticket-selection">
                        <h4>Select Tickets</h4>
                        ${eventData.tickets.map((ticket, index) => `
                            <div class="ticket-option" data-price="${ticket.price}">
                                <div class="ticket-header">
                                    <h5>${ticket.type}</h5>
                                    <span class="ticket-price">${ticket.price === 0 ? 'FREE' : '$' + ticket.price}</span>
                                </div>
                                <p class="ticket-description">${ticket.description}</p>
                                <div class="ticket-quantity">
                                    <button class="quantity-btn minus" data-ticket="${index}">-</button>
                                    <input type="number" class="ticket-qty" data-ticket="${index}" value="0" min="0" max="10">
                                    <button class="quantity-btn plus" data-ticket="${index}">+</button>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                    
                    <div class="attendee-info" style="margin-top: 30px;">
                        <h4>Attendee Information</h4>
                        <div class="form-group">
                            <input type="text" id="attendeeName" placeholder="Full Name" required>
                        </div>
                        <div class="form-group">
                            <input type="email" id="attendeeEmail" placeholder="Email Address" required>
                        </div>
                        <div class="form-group">
                            <input type="tel" id="attendeePhone" placeholder="Phone Number">
                        </div>
                    </div>
                    
                    <div class="order-summary" style="margin-top: 30px; padding: 20px; background: #f8f9fa; border-radius: var(--border-radius);">
                        <h4>Order Summary</h4>
                        <div id="ticketSummary"></div>
                        <div class="summary-total" style="margin-top: 15px; padding-top: 15px; border-top: 1px solid #ddd; font-weight: bold;">
                            Total: <span id="orderTotal">$0.00</span>
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-secondary" id="cancelRegistration">Cancel</button>
                    <button class="btn" id="processRegistration" disabled>
                        <i class="fas fa-shopping-cart"></i> Proceed to Payment
                    </button>
                </div>
            </div>
        </div>
        <div class="modal-overlay" style="display: none;"></div>
    `;

    // Add modal to body if not exists
    if (!document.getElementById('registrationModal')) {
        document.body.insertAdjacentHTML('beforeend', modalHTML);

        // Add modal styles
        const modalStyles = `
            <style>
                .modal {
                    position: fixed;
                    top: 50%;
                    left: 50%;
                    transform: translate(-50%, -50%);
                    background: white;
                    border-radius: var(--border-radius);
                    box-shadow: 0 5px 30px rgba(0,0,0,0.3);
                    z-index: 1002;
                    width: 90%;
                    max-width: 600px;
                    max-height: 90vh;
                    overflow-y: auto;
                }
                
                .modal-overlay {
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: rgba(0,0,0,0.5);
                    z-index: 1001;
                }
                
                .modal-content {
                    padding: 0;
                }
                
                .modal-header {
                    padding: 20px;
                    border-bottom: 1px solid var(--gray);
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }
                
                .modal-close {
                    background: none;
                    border: none;
                    font-size: 1.5rem;
                    cursor: pointer;
                    color: var(--text-light);
                }
                
                .modal-body {
                    padding: 20px;
                }
                
                .modal-footer {
                    padding: 20px;
                    border-top: 1px solid var(--gray);
                    display: flex;
                    justify-content: flex-end;
                    gap: 10px;
                }
                
                .ticket-option {
                    border: 1px solid var(--gray);
                    border-radius: var(--border-radius);
                    padding: 15px;
                    margin-bottom: 15px;
                }
                
                .ticket-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 10px;
                }
                
                .ticket-price {
                    font-weight: bold;
                    color: var(--primary-color);
                }
                
                .ticket-quantity {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    margin-top: 15px;
                }
                
                .quantity-btn {
                    width: 30px;
                    height: 30px;
                    border: 1px solid var(--gray);
                    background: white;
                    border-radius: 50%;
                    cursor: pointer;
                }
                
                .ticket-qty {
                    width: 50px;
                    text-align: center;
                    padding: 5px;
                    border: 1px solid var(--gray);
                    border-radius: var(--border-radius);
                }
            </style>
        `;
        document.head.insertAdjacentHTML('beforeend', modalStyles);
    }

    // Show modal
    const modal = document.getElementById('registrationModal');
    const overlay = document.querySelector('.modal-overlay');
    modal.style.display = 'block';
    overlay.style.display = 'block';

    // Initialize modal functionality
    initRegistrationModal(eventId, eventData);
}

function initRegistrationModal(eventId, eventData) {
    const modal = document.getElementById('registrationModal');
    const overlay = document.querySelector('.modal-overlay');
    const closeBtn = modal.querySelector('.modal-close');
    const cancelBtn = modal.querySelector('#cancelRegistration');
    const processBtn = modal.querySelector('#processRegistration');

    // Close modal
    closeBtn.onclick = cancelBtn.onclick = () => {
        modal.style.display = 'none';
        overlay.style.display = 'none';
    };

    overlay.onclick = closeBtn.onclick;

    // Ticket quantity functionality
    const quantityInputs = modal.querySelectorAll('.ticket-qty');
    const minusBtns = modal.querySelectorAll('.quantity-btn.minus');
    const plusBtns = modal.querySelectorAll('.quantity-btn.plus');

    function updateOrderSummary() {
        let total = 0;
        let summaryHTML = '';

        quantityInputs.forEach((input, index) => {
            const qty = parseInt(input.value) || 0;
            if (qty > 0) {
                const ticket = eventData.tickets[index];
                const subtotal = ticket.price * qty;
                total += subtotal;

                summaryHTML += `
                    <div class="summary-item" style="display: flex; justify-content: space-between; margin-bottom: 5px;">
                        <span>${ticket.type} × ${qty}</span>
                        <span>$${subtotal.toFixed(2)}</span>
                    </div>
                `;
            }
        });

        modal.querySelector('#ticketSummary').innerHTML = summaryHTML || '<p style="color: var(--text-light);">No tickets selected</p>';
        modal.querySelector('#orderTotal').textContent = `$${total.toFixed(2)}`;

        // Enable/disable process button
        const attendeeName = modal.querySelector('#attendeeName').value.trim();
        const attendeeEmail = modal.querySelector('#attendeeEmail').value.trim();
        processBtn.disabled = total === 0 || !attendeeName || !attendeeEmail;
    }

    minusBtns.forEach(btn => {
        btn.onclick = function () {
            const index = this.getAttribute('data-ticket');
            const input = modal.querySelector(`.ticket-qty[data-ticket="${index}"]`);
            let value = parseInt(input.value) || 0;
            if (value > 0) {
                input.value = value - 1;
                updateOrderSummary();
            }
        };
    });

    plusBtns.forEach(btn => {
        btn.onclick = function () {
            const index = this.getAttribute('data-ticket');
            const input = modal.querySelector(`.ticket-qty[data-ticket="${index}"]`);
            let value = parseInt(input.value) || 0;
            if (value < 10) {
                input.value = value + 1;
                updateOrderSummary();
            }
        };
    });

    quantityInputs.forEach(input => {
        input.oninput = updateOrderSummary;
    });

    // Attendee info validation
    modal.querySelector('#attendeeName').oninput = updateOrderSummary;
    modal.querySelector('#attendeeEmail').oninput = updateOrderSummary;

    // Process registration
    processBtn.onclick = function () {
        const attendeeName = modal.querySelector('#attendeeName').value.trim();
        const attendeeEmail = modal.querySelector('#attendeeEmail').value.trim();
        const attendeePhone = modal.querySelector('#attendeePhone').value.trim();

        // Collect ticket information
        const tickets = [];
        quantityInputs.forEach((input, index) => {
            const qty = parseInt(input.value) || 0;
            if (qty > 0) {
                tickets.push({
                    type: eventData.tickets[index].type,
                    quantity: qty,
                    price: eventData.tickets[index].price
                });
            }
        });

        // Calculate total
        const total = tickets.reduce((sum, ticket) => sum + (ticket.price * ticket.quantity), 0);

        // Prepare payment data
        const paymentData = {
            eventId: eventId,
            eventName: eventData.name,
            tickets: tickets,
            attendee: {
                name: attendeeName,
                email: attendeeEmail,
                phone: attendeePhone
            },
            total: total
        };

        // Store in sessionStorage
        sessionStorage.setItem('pendingRegistration', JSON.stringify(paymentData));

        // Process payment
        processEventRegistration(total, eventData.name, {
            eventId: eventId,
            attendeeName: attendeeName,
            attendeeEmail: attendeeEmail,
            tickets: tickets
        });

        // Close modal
        modal.style.display = 'none';
        overlay.style.display = 'none';
    };

    // Initial update
    updateOrderSummary();
}

function processEventRegistration(amount, eventName, customData) {
    // Use the payment system from payment-config.js
    if (typeof window.processEventRegistration === 'function') {
        window.processEventRegistration(amount, eventName, customData);
    } else {
        // Fallback direct PayPal
        const paypalURL = `https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&business=YOUR_PAYPAL_EMAIL&item_name=Event Registration: ${encodeURIComponent(eventName)}&amount=${amount}&currency_code=USD`;
        window.location.href = paypalURL;
    }
}

function getEventKey(title) {
    const keyMap = {
        'Aurora Arts Festival': 'arts-festival',
        'Southwest Holiday Craft Fair': 'holiday-craft-fair',
        'Contemporary Art Show': 'contemporary-art-show',
        'Spring Maker\'s Market': 'makers-market',
        'Artist Talk': 'artist-talk',
        'Family Art Day': 'family-day',
        'Wine & Design Night': 'wine-design',
        'Summer Solstice Art Walk': 'art-walk'
    };

    for (const [key, value] of Object.entries(keyMap)) {
        if (title.includes(key)) {
            return value;
        }
    }
    return null;
}

function createDefaultEvent(title) {
    return {
        name: title,
        date: 'TBD',
        location: 'Artspark Fairs',
        tickets: [
            { type: 'General Admission', price: 0, description: 'Standard entry' },
            { type: 'Premium', price: 25, description: 'Includes special benefits' }
        ]
    };
}

function initTicketPurchases() {
    // Add ticket purchase buttons to exhibition pages
    const exhibitionCards = document.querySelectorAll('.event-card, .exhibition-detail');

    exhibitionCards.forEach(card => {
        const title = card.querySelector('h3')?.textContent || '';
        const date = card.querySelector('.event-date')?.textContent || '';

        if (title && !card.querySelector('.ticket-btn')) {
            const actions = card.querySelector('.btn-small')?.parentElement || card.querySelector('.exhibition-actions');
            if (actions) {
                const ticketBtn = document.createElement('button');
                ticketBtn.className = 'btn btn-small ticket-btn';
                ticketBtn.style.marginLeft = '10px';
                ticketBtn.innerHTML = '<i class="fas fa-ticket-alt"></i> Tickets';
                ticketBtn.onclick = () => openExhibitionTickets(title, date);
                actions.appendChild(ticketBtn);
            }
        }
    });
}

function openExhibitionTickets(title, date) {
    const eventData = {
        name: title,
        date: date,
        location: 'Artspark Fairs Galleries',
        tickets: [
            { type: 'General Admission', price: 0, description: 'Free gallery admission' },
            { type: 'Guided Tour', price: 15, description: '45-minute guided tour' },
            { type: 'Exhibition Catalog', price: 25, description: 'Full-color printed catalog' }
        ]
    };

    openRegistrationModal('exhibition-' + Date.now(), eventData);
}