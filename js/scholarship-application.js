/**
 * Artspark Fairs - Live Application & Payment Logic
 */

// Backend API URL - Use Render URL for production
const API_BASE_URL = 'https://artspark-api.onrender.com';

// 1. Initialize PayPal Buttons
if (window.paypal) {
    paypal.Buttons({
        // This runs when the user clicks the PayPal button
        createOrder: function (data, actions) {
            // Ensure the form is valid before allowing payment
            const form = document.getElementById('scholarshipForm');
            if (!form.checkValidity()) {
                form.reportValidity();
                throw new Error("Form invalid");
            }

            // Get the price dynamically from your summary text
            // Make sure your HTML has an element with id="totalAmountText"
            const amount = document.getElementById('totalAmountText')?.innerText.replace('$', '') || '25.00';

            return actions.order.create({
                purchase_units: [{
                    amount: {
                        currency_code: "USD",
                        value: amount
                    },
                    description: "Artspark Fairs - Scholarship Application Fee"
                }]
            });
        },

        // This runs after the user successfully pays
        onApprove: function (data, actions) {
            return actions.order.capture().then(function (details) {
                // Show a loading overlay
                showLoadingOverlay();
                // Send everything to your Node.js backend
                handleFinalSubmission(details);
            });
        },

        onError: function (err) {
            console.error('PayPal Error:', err);
            alert("The payment could not be processed. Please check your card or PayPal balance.");
        },

        onCancel: function (data) {
            console.log('Payment cancelled by user');
            // You can add custom logic here if needed
        }
    }).render('#paypal-button-container');
} else {
    console.error('PayPal SDK not loaded');
    // Fallback: Show an error message or alternative payment option
    const paypalContainer = document.getElementById('paypal-button-container');
    if (paypalContainer) {
        paypalContainer.innerHTML = `
            <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; text-align: center;">
                <i class="fas fa-exclamation-triangle" style="color: #e74c3c; font-size: 2rem; margin-bottom: 15px;"></i>
                <h3>Payment System Temporarily Unavailable</h3>
                <p>Please try again later or contact support for assistance.</p>
                <p style="font-size: 0.9em; color: #666;">Error: PayPal SDK failed to load</p>
            </div>
        `;
    }
}

// 2. The Final Submission Function
async function handleFinalSubmission(paymentDetails) {
    const form = document.getElementById('scholarshipForm');
    const formData = new FormData(form);

    // Attach the real PayPal metadata for your records
    formData.append('paypal_order_id', paymentDetails.id);
    formData.append('payer_email', paymentDetails.payer.email_address);
    formData.append('payer_name', `${paymentDetails.payer.name.given_name} ${paymentDetails.payer.name.surname}`);
    formData.append('payment_status', paymentDetails.status);
    formData.append('payment_time', paymentDetails.create_time);
    formData.append('application_type', 'scholarship');

    try {
        const response = await fetch(`${API_BASE_URL}/api/scholarship`, {
            method: 'POST',
            body: formData
        });

        if (response.ok) {
            const result = await response.json();
            console.log('Submission successful:', result);

            // Success! Send them to a thank you page
            window.location.href = `success.html?order_id=${paymentDetails.id}&type=scholarship&status=success`;
        } else {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.message || `Server error: ${response.status}`);
        }
    } catch (error) {
        console.error("Submission Error:", error);

        // Remove loading overlay
        const loader = document.querySelector('.loading-overlay');
        if (loader) loader.remove();

        // Show user-friendly error message
        alert(`Payment was successful, but there was an issue saving your application.\n\nPlease DO NOT pay again.\n\nContact support with Order ID: ${paymentDetails.id}`);

        // Log the error details for debugging
        console.log('Error details:', {
            orderId: paymentDetails.id,
            timestamp: new Date().toISOString(),
            error: error.message
        });
    }
}

// 3. Enhanced Loading Overlay Function
function showLoadingOverlay() {
    // Remove any existing overlay
    const existingLoader = document.querySelector('.loading-overlay');
    if (existingLoader) existingLoader.remove();

    const loader = document.createElement('div');
    loader.className = 'loading-overlay';
    loader.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(255, 255, 255, 0.95);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        z-index: 10000;
        font-family: 'Open Sans', sans-serif;
    `;

    loader.innerHTML = `
        <i class="fas fa-spinner fa-spin" style="font-size: 3rem; color: #9a2b6e; margin-bottom: 20px;"></i>
        <h2 style="color: #333; margin-bottom: 10px;">Processing Your Application</h2>
        <p style="color: #666; text-align: center; max-width: 500px; margin: 0 auto 20px;">
            Please wait while we verify your payment and save your application.<br>
            This may take a few moments...
        </p>
        <div style="width: 300px; height: 4px; background: #eee; border-radius: 2px; overflow: hidden;">
            <div class="loading-progress" style="width: 30%; height: 100%; background: #9a2b6e; transition: width 2s;"></div>
        </div>
    `;

    document.body.appendChild(loader);

    // Animate progress bar
    setTimeout(() => {
        const progressBar = loader.querySelector('.loading-progress');
        if (progressBar) {
            progressBar.style.width = '60%';
        }
    }, 500);

    setTimeout(() => {
        const progressBar = loader.querySelector('.loading-progress');
        if (progressBar) {
            progressBar.style.width = '90%';
        }
    }, 1500);
}

// 4. Form validation helper
function validateScholarshipForm() {
    const form = document.getElementById('scholarshipForm');
    if (!form) return false;

    // Check required fields
    const requiredFields = form.querySelectorAll('[required]');
    let isValid = true;

    requiredFields.forEach(field => {
        if (!field.value.trim()) {
            isValid = false;
            field.style.borderColor = '#e74c3c';

            // Add error message if not already present
            if (!field.nextElementSibling || !field.nextElementSibling.classList.contains('error-message')) {
                const errorMsg = document.createElement('div');
                errorMsg.className = 'error-message';
                errorMsg.style.cssText = 'color: #e74c3c; font-size: 0.85rem; margin-top: 5px;';
                errorMsg.textContent = 'This field is required';
                field.parentNode.insertBefore(errorMsg, field.nextSibling);
            }
        } else {
            field.style.borderColor = '';
            // Remove error message if present
            const errorMsg = field.nextElementSibling;
            if (errorMsg && errorMsg.classList.contains('error-message')) {
                errorMsg.remove();
            }
        }
    });

    return isValid;
}

// 5. Initialize form validation on input
document.addEventListener('DOMContentLoaded', function () {
    const form = document.getElementById('scholarshipForm');
    if (form) {
        // Add input validation feedback
        form.querySelectorAll('input, textarea, select').forEach(field => {
            field.addEventListener('blur', function () {
                if (this.hasAttribute('required') && !this.value.trim()) {
                    this.style.borderColor = '#e74c3c';
                } else {
                    this.style.borderColor = '';
                }
            });

            field.addEventListener('input', function () {
                this.style.borderColor = '';
                // Remove error message if present
                const errorMsg = this.nextElementSibling;
                if (errorMsg && errorMsg.classList.contains('error-message')) {
                    errorMsg.remove();
                }
            });
        });

        // Log initialization
        console.log('Scholarship application initialized');
        console.log('API Base URL:', API_BASE_URL);
    }
});