// js/payment-config.js
// Centralized payment configuration for Artspark Fairs

const PAYMENT_CONFIG = {
    // Your PayPal email address
    paypalEmail: 'payments@artsparkfairs.org',

    // Business name for PayPal
    businessName: 'Artspark Fairs',

    // Currency
    currency: 'USD',

    // Return URL after payment
    returnUrl: 'https://artsparkfairs.org/thank-you.html',

    // Cancel URL
    cancelUrl: 'https://artsparkfairs.org/cancel-payment.html',

    // Payment endpoints for different types
    paymentTypes: {
        donation: 'DON',
        membership: 'MEM',
        event: 'EVT',
        vendor: 'VEN',
        class: 'CLS',
        camp: 'CMP'
    }
};

// PayPal payment URL generator
function generatePayPalURL(params) {
    const {
        amount,
        itemName,
        itemNumber,
        paymentType,
        customData = {}
    } = params;

    // Base PayPal URL
    let paypalURL = `https://www.paypal.com/cgi-bin/webscr?`;

    // Required PayPal parameters
    const paypalParams = new URLSearchParams({
        cmd: '_xclick',
        business: PAYMENT_CONFIG.paypalEmail,
        item_name: itemName,
        amount: amount.toFixed(2),
        currency_code: PAYMENT_CONFIG.currency,
        item_number: `${PAYMENT_CONFIG.paymentTypes[paymentType]}-${itemNumber}`,
        return: PAYMENT_CONFIG.returnUrl,
        cancel_return: PAYMENT_CONFIG.cancelUrl,
        no_shipping: '1',
        no_note: '1',
        custom: JSON.stringify({
            ...customData,
            paymentType: paymentType,
            timestamp: new Date().toISOString()
        })
    });

    return paypalURL + paypalParams.toString();
}

// Validate payment amount
function validateAmount(amount) {
    return !isNaN(amount) && amount > 0 && amount <= 100000; // Max $100,000
}

// Format currency
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}

// Store payment data in localStorage
function storePaymentSession(data) {
    const sessionId = 'pay_' + Date.now();
    const sessionData = {
        id: sessionId,
        ...data,
        createdAt: new Date().toISOString()
    };

    // Store in localStorage
    localStorage.setItem(`payment_${sessionId}`, JSON.stringify(sessionData));

    // Also store in session for quick retrieval
    sessionStorage.setItem('lastPaymentSession', sessionId);

    return sessionId;
}

// Retrieve payment session
function getPaymentSession(sessionId) {
    const data = localStorage.getItem(`payment_${sessionId}`);
    return data ? JSON.parse(data) : null;
}

// Clear old payment sessions (older than 24 hours)
function cleanupOldSessions() {
    const cutoff = Date.now() - (24 * 60 * 60 * 1000); // 24 hours ago

    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key.startsWith('payment_')) {
            try {
                const data = JSON.parse(localStorage.getItem(key));
                if (new Date(data.createdAt).getTime() < cutoff) {
                    localStorage.removeItem(key);
                }
            } catch (e) {
                // Ignore invalid data
            }
        }
    }
}

// Initialize payment system
function initPaymentSystem() {
    // Cleanup old sessions
    cleanupOldSessions();

    // Initialize payment buttons
    document.addEventListener('click', function (e) {
        const paymentBtn = e.target.closest('[data-payment-action]');
        if (paymentBtn) {
            e.preventDefault();
            const action = paymentBtn.getAttribute('data-payment-action');
            const amount = parseFloat(paymentBtn.getAttribute('data-amount') || '0');
            const itemName = paymentBtn.getAttribute('data-item-name') || '';
            const paymentType = paymentBtn.getAttribute('data-payment-type') || '';
            const customData = JSON.parse(paymentBtn.getAttribute('data-custom') || '{}');

            handlePayment(action, amount, itemName, paymentType, customData);
        }
    });
}

// Handle payment actions
function handlePayment(action, amount, itemName, paymentType, customData) {
    switch (action) {
        case 'donate':
            processDonation(amount, itemName, customData);
            break;
        case 'join':
            processMembership(amount, itemName, customData);
            break;
        case 'register-event':
            processEventRegistration(amount, itemName, customData);
            break;
        case 'vendor-application':
            processVendorApplication(amount, itemName, customData);
            break;
        case 'register-class':
            processClassRegistration(amount, itemName, customData);
            break;
        case 'register-camp':
            processCampRegistration(amount, itemName, customData);
            break;
        default:
            console.error('Unknown payment action:', action);
    }
}

// Process donation
function processDonation(amount, description, customData) {
    if (!validateAmount(amount)) {
        alert('Please enter a valid donation amount.');
        return;
    }

    const paymentData = {
        amount: amount,
        itemName: `Donation: ${description}`,
        itemNumber: 'DON' + Date.now().toString().slice(-6),
        paymentType: 'donation',
        customData: {
            ...customData,
            donorName: customData.donorName || 'Anonymous',
            email: customData.email || ''
        }
    };

    // Store session and redirect to PayPal
    const sessionId = storePaymentSession(paymentData);
    const paypalURL = generatePayPalURL({
        ...paymentData,
        customData: { ...paymentData.customData, sessionId }
    });

    window.location.href = paypalURL;
}

// Process membership
function processMembership(amount, membershipType, customData) {
    const paymentData = {
        amount: amount,
        itemName: `Membership: ${membershipType}`,
        itemNumber: 'MEM' + Date.now().toString().slice(-6),
        paymentType: 'membership',
        customData: {
            ...customData,
            membershipType: membershipType,
            duration: '1 year',
            benefits: getMembershipBenefits(membershipType)
        }
    };

    const sessionId = storePaymentSession(paymentData);
    const paypalURL = generatePayPalURL({
        ...paymentData,
        customData: { ...paymentData.customData, sessionId }
    });

    window.location.href = paypalURL;
}

// Process event registration
function processEventRegistration(amount, eventName, customData) {
    const paymentData = {
        amount: amount,
        itemName: `Event Registration: ${eventName}`,
        itemNumber: 'EVT' + Date.now().toString().slice(-6),
        paymentType: 'event',
        customData: {
            ...customData,
            eventName: eventName,
            eventDate: customData.eventDate || '',
            ticketType: customData.ticketType || 'General Admission'
        }
    };

    const sessionId = storePaymentSession(paymentData);
    const paypalURL = generatePayPalURL({
        ...paymentData,
        customData: { ...paymentData.customData, sessionId }
    });

    window.location.href = paypalURL;
}

// Process vendor application
function processVendorApplication(amount, boothType, customData) {
    const paymentData = {
        amount: amount,
        itemName: `Vendor Application: ${boothType}`,
        itemNumber: 'VEN' + Date.now().toString().slice(-6),
        paymentType: 'vendor',
        customData: {
            ...customData,
            applicationId: customData.applicationId || 'APP-' + Date.now().toString().slice(-6),
            festivalName: 'Aurora Arts Festival 2026',
            boothSize: boothType
        }
    };

    const sessionId = storePaymentSession(paymentData);
    const paypalURL = generatePayPalURL({
        ...paymentData,
        customData: { ...paymentData.customData, sessionId }
    });

    window.location.href = paypalURL;
}

// Process class registration
function processClassRegistration(amount, className, customData) {
    const paymentData = {
        amount: amount,
        itemName: `Class Registration: ${className}`,
        itemNumber: 'CLS' + Date.now().toString().slice(-6),
        paymentType: 'class',
        customData: {
            ...customData,
            className: className,
            instructor: customData.instructor || '',
            schedule: customData.schedule || ''
        }
    };

    const sessionId = storePaymentSession(paymentData);
    const paypalURL = generatePayPalURL({
        ...paymentData,
        customData: { ...paymentData.customData, sessionId }
    });

    window.location.href = paypalURL;
}

// Process camp registration
function processCampRegistration(amount, campName, customData) {
    const paymentData = {
        amount: amount,
        itemName: `Camp Registration: ${campName}`,
        itemNumber: 'CMP' + Date.now().toString().slice(-6),
        paymentType: 'camp',
        customData: {
            ...customData,
            campName: campName,
            participantAge: customData.participantAge || '',
            campDates: customData.campDates || ''
        }
    };

    const sessionId = storePaymentSession(paymentData);
    const paypalURL = generatePayPalURL({
        ...paymentData,
        customData: { ...paymentData.customData, sessionId }
    });

    window.location.href = paypalURL;
}

// Get membership benefits for description
function getMembershipBenefits(type) {
    const benefits = {
        'Individual': [
            'Free admission to all exhibitions',
            '10% discount on classes and workshops',
            'Invitations to members-only events',
            '10% discount in gallery shop'
        ],
        'Family': [
            'Benefits for 2 adults & 3 children',
            '15% discount on classes and workshops',
            '4 guest passes per year',
            'Free admission to Family Art Days'
        ],
        'Patron': [
            'All Family benefits',
            '20% discount on classes and workshops',
            'Unlimited guest passes',
            'Invitation to annual Patrons\' Dinner'
        ]
    };

    return benefits[type] || [];
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        PAYMENT_CONFIG,
        generatePayPalURL,
        validateAmount,
        formatCurrency,
        storePaymentSession,
        getPaymentSession,
        initPaymentSystem
    };
}