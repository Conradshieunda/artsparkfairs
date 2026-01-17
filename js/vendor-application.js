/**
 * Artspark Fairs - Vendor Application Handler (No Payments)
 * Simple form submission only
 */

// Backend API URL
const API_BASE_URL = 'https://artspark-api.onrender.com';

// Event data with booth pricing - UPDATED TO MATCH events.html
const EVENT_DATA = {
    'scottsdale-arts-craft-market-2026': {
        name: '2026 Scottsdale Arts & Craft Market',
        boothPrices: {
            '10x10': 200,
            '10x20': 350,
            '20x20': 500
        },
        deadline: 'January 31, 2026'
    },
    'mesa-spring-craft-show-2026': {
        name: '2026 Mesa Spring Craft Show',
        boothPrices: {
            '10x10': 200,
            '10x20': 350,
            '20x20': 500
        },
        deadline: 'February 15, 2026'
    },
    'gold-canyon-spring-art-show-2026': {
        name: '2026 Gold Canyon Spring Art Show',
        boothPrices: {
            '10x10': 200,
            '10x20': 350,
            '20x20': 500
        },
        deadline: 'March 15, 2026'
    },
    'tucson-back-to-school-market-2026': {
        name: '2026 Tucson Back To School Craft and Vendor Market',
        boothPrices: {
            '10x10': 200,
            '10x20': 350,
            '20x20': 500
        },
        deadline: 'June 15, 2026'
    }
};

let uploadedFiles = [];

// Initialize on page load
document.addEventListener('DOMContentLoaded', function () {
    console.log('Vendor application handler initialized');

    // Initialize event selection
    initEventSelection();

    // Initialize booth selection
    initBoothSelection();

    // Initialize file upload
    initFileUpload();

    // Initialize submit button
    initSubmitButton();
});

// Event selection
function initEventSelection() {
    const eventSelect = document.getElementById('eventName');
    if (!eventSelect) return;

    eventSelect.addEventListener('change', function () {
        const selectedEvent = this.value;

        if (selectedEvent && EVENT_DATA[selectedEvent]) {
            const eventData = EVENT_DATA[selectedEvent];

            // Update hero section
            updateHeroSection(eventData.name);

            // Update deadline info
            updateDeadlineInfo(eventData.deadline);

            // Update booth prices
            updateBoothPrices(eventData.boothPrices);

            // Reset booth selection
            resetBoothSelection();
        } else {
            // Reset everything if no event selected
            resetEventSelection();
        }
    });
}

function updateHeroSection(eventName) {
    const heroTitle = document.getElementById('hero-title');
    const heroTagline = document.getElementById('hero-tagline');

    if (heroTitle) heroTitle.textContent = `Vendor Application - ${eventName}`;
    if (heroTagline) heroTagline.textContent = eventName;
}

function updateDeadlineInfo(deadline) {
    const deadlineInfo = document.getElementById('deadline-info');
    if (deadlineInfo) {
        deadlineInfo.innerHTML = `<strong>Application Deadline:</strong> ${deadline}`;
    }
}

function updateBoothPrices(boothPrices) {
    const boothOptions = document.querySelectorAll('.booth-option');

    boothOptions.forEach(option => {
        const size = option.getAttribute('data-size');
        const price = boothPrices[size] || 0;

        // Update price display
        const priceElement = option.querySelector('.booth-price');
        if (priceElement) {
            priceElement.textContent = `$${price}`;
        }

        // Update data attribute
        option.setAttribute('data-price', price);
    });
}

function resetEventSelection() {
    // Reset hero section
    const heroTitle = document.getElementById('hero-title');
    const heroTagline = document.getElementById('hero-tagline');
    if (heroTitle) heroTitle.textContent = 'Vendor Application';
    if (heroTagline) heroTagline.textContent = 'Artspark Fairs Events';

    // Reset deadline
    const deadlineInfo = document.getElementById('deadline-info');
    if (deadlineInfo) {
        deadlineInfo.innerHTML = `<strong>Application Deadline:</strong> Please select an event to see deadline`;
    }

    // Reset to default booth prices
    resetToDefaultBoothPrices();
}

function resetToDefaultBoothPrices() {
    const defaultPrices = {
        '10x10': 200,
        '10x20': 350,
        '20x20': 500
    };

    updateBoothPrices(defaultPrices);
}

// Booth selection
function initBoothSelection() {
    const boothOptions = document.querySelectorAll('.booth-option');
    const boothSizeInput = document.getElementById('boothSize');
    const boothPriceInput = document.getElementById('boothPrice');

    boothOptions.forEach(option => {
        option.addEventListener('click', function () {
            // Remove selected class from all options
            boothOptions.forEach(opt => opt.classList.remove('selected'));

            // Add selected class to clicked option
            this.classList.add('selected');

            // Get booth details
            const size = this.getAttribute('data-size');
            const price = this.getAttribute('data-price');

            // Update hidden inputs
            boothSizeInput.value = size;
            boothPriceInput.value = price;

            // Update price summary
            updatePriceSummary();
        });
    });
}

function resetBoothSelection() {
    const boothOptions = document.querySelectorAll('.booth-option');
    const boothSizeInput = document.getElementById('boothSize');
    const boothPriceInput = document.getElementById('boothPrice');

    boothOptions.forEach(opt => opt.classList.remove('selected'));
    boothSizeInput.value = '';
    boothPriceInput.value = '';

    updatePriceSummary();
}

// File upload
function initFileUpload() {
    const imageUpload = document.getElementById('imageUpload');
    const imageInput = document.getElementById('imageInput');
    const imageList = document.getElementById('imageList');

    if (!imageUpload || !imageInput) return;

    // Click on upload area triggers file input
    imageUpload.addEventListener('click', () => {
        imageInput.click();
    });

    // Handle file selection
    imageInput.addEventListener('change', function (e) {
        const files = Array.from(e.target.files);
        handleFileUpload(files);
    });

    // Drag and drop support
    imageUpload.addEventListener('dragover', (e) => {
        e.preventDefault();
        imageUpload.style.borderColor = 'var(--primary-color)';
        imageUpload.style.backgroundColor = 'rgba(154, 43, 110, 0.05)';
    });

    imageUpload.addEventListener('dragleave', () => {
        imageUpload.style.borderColor = '';
        imageUpload.style.backgroundColor = '';
    });

    imageUpload.addEventListener('drop', (e) => {
        e.preventDefault();
        imageUpload.style.borderColor = '';
        imageUpload.style.backgroundColor = '';

        const files = Array.from(e.dataTransfer.files);
        handleFileUpload(files);
    });
}

function handleFileUpload(files) {
    const imageList = document.getElementById('imageList');

    files.forEach(file => {
        // Check file size (5MB limit)
        if (file.size > 5 * 1024 * 1024) {
            showAlert(`File "${file.name}" is too large (max 5MB)`, 'error');
            return;
        }

        // Check file type
        if (!file.type.match('image.*')) {
            showAlert(`File "${file.name}" is not an image`, 'error');
            return;
        }

        // Add to uploaded files array
        uploadedFiles.push(file);

        // Create file list item
        const fileItem = document.createElement('div');
        fileItem.className = 'file-item';
        fileItem.innerHTML = `
            <span>${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)</span>
            <button class="remove-file" data-filename="${file.name}">
                <i class="fas fa-times"></i>
            </button>
        `;

        imageList.appendChild(fileItem);

        // Add remove functionality
        fileItem.querySelector('.remove-file').addEventListener('click', function () {
            const fileName = this.getAttribute('data-filename');
            uploadedFiles = uploadedFiles.filter(f => f.name !== fileName);
            fileItem.remove();
        });
    });
}

// Price summary
function updatePriceSummary() {
    // Calculate additional items total
    let addonsTotal = 0;
    const addonPrices = {
        'tables': 15,
        'chairs': 8,
        'tent': 35
    };

    document.querySelectorAll('input[name="needs[]"]:checked').forEach(checkbox => {
        const value = checkbox.value;
        if (addonPrices[value]) {
            addonsTotal += addonPrices[value];
        }
    });

    // Update summary display
    const summaryBooth = document.getElementById('summaryBooth');
    const summaryAddons = document.getElementById('summaryAddons');
    const summaryTotal = document.getElementById('summaryTotal');

    const boothPrice = parseInt(document.getElementById('boothPrice').value) || 0;

    if (summaryBooth) summaryBooth.textContent = `$${boothPrice}`;
    if (summaryAddons) summaryAddons.textContent = `$${addonsTotal}`;
    if (summaryTotal) {
        const total = boothPrice + addonsTotal;
        summaryTotal.textContent = `$${total}`;
    }
}

// Submit button
function initSubmitButton() {
    const submitBtn = document.getElementById('submitApplicationBtn');
    const form = document.getElementById('vendorForm');
    const termsCheckbox = document.getElementById('termsAgreement');

    if (!submitBtn || !form) return;

    submitBtn.addEventListener('click', async function () {
        // Validate form
        if (!validateVendorForm()) {
            return;
        }

        // Check terms agreement
        if (!termsCheckbox || !termsCheckbox.checked) {
            showAlert('You must agree to the terms and conditions', 'error');
            termsCheckbox.focus();
            return;
        }

        // Show loading
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Submitting...';

        try {
            // Prepare form data
            const formData = new FormData(form);

            // Add uploaded files to form data
            uploadedFiles.forEach(file => {
                formData.append('artworkImages', file);
            });

            // Submit to backend
            const response = await fetch(`${API_BASE_URL}/api/vendor`, {
                method: 'POST',
                body: formData
            });

            if (response.ok) {
                const result = await response.json();
                showAlert('Application submitted successfully! We will review your application and contact you soon.', 'success');

                // Reset form
                form.reset();
                uploadedFiles = [];
                document.getElementById('imageList').innerHTML = '';
                resetBoothSelection();

                // Scroll to top
                window.scrollTo({ top: 0, behavior: 'smooth' });

            } else {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.message || `Server error: ${response.status}`);
            }
        } catch (error) {
            console.error("Submission Error:", error);
            showAlert('Error submitting application. Please try again or contact us.', 'error');

        } finally {
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Submit Application';
        }
    });
}

function validateVendorForm() {
    // Check event selection
    const eventSelect = document.getElementById('eventName');
    if (!eventSelect || !eventSelect.value) {
        showAlert('Please select an event.', 'error');
        eventSelect.focus();
        return false;
    }

    // Check booth selection
    const boothSizeInput = document.getElementById('boothSize');
    if (!boothSizeInput || !boothSizeInput.value) {
        showAlert('Please select a booth size.', 'error');
        return false;
    }

    // Check uploaded files
    if (uploadedFiles.length < 3) {
        showAlert('Please upload at least 3 images of your products.', 'error');
        return false;
    }

    // Check file sizes
    for (let file of uploadedFiles) {
        if (file.size > 5 * 1024 * 1024) {
            showAlert(`File "${file.name}" is too large (max 5MB).`, 'error');
            return false;
        }
    }

    return true;
}

// Alert function
function showAlert(message, type = 'info') {
    // Simple alert for now
    alert(message);
}

// Listen for changes to additional needs checkboxes
document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('input[name="needs[]"]').forEach(checkbox => {
        checkbox.addEventListener('change', updatePriceSummary);
    });
});