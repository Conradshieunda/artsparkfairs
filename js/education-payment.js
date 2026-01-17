// js/education-payment.js
// Class and camp registration payment functionality

document.addEventListener('DOMContentLoaded', function () {
    initClassRegistrations();
    initCampRegistrations();
});

function initClassRegistrations() {
    // Class registration buttons
    document.querySelectorAll('.register-class-btn').forEach(btn => {
        btn.addEventListener('click', function () {
            const className = this.getAttribute('data-class-name');
            const classId = this.getAttribute('data-class-id');
            const price = parseFloat(this.getAttribute('data-price'));
            const memberPrice = parseFloat(this.getAttribute('data-member-price'));
            const instructor = this.getAttribute('data-instructor');
            const schedule = this.getAttribute('data-schedule');

            openClassRegistrationModal({
                className: className,
                classId: classId,
                price: price,
                memberPrice: memberPrice,
                instructor: instructor,
                schedule: schedule
            });
        });
    });

    // Camp registration buttons
    document.querySelectorAll('.camp-actions .btn-small').forEach(btn => {
        if (btn.textContent.includes('Register')) {
            btn.addEventListener('click', function (e) {
                e.preventDefault();
                const campCard = this.closest('.camp-card');
                const campName = campCard.querySelector('h3').textContent;
                const campAge = campCard.querySelector('.camp-age').textContent;
                const campPrice = campCard.querySelector('.camp-price').textContent.match(/\$(\d+)/)?.[1];

                openCampRegistrationModal({
                    campName: campName,
                    ageRange: campAge,
                    price: campPrice ? parseInt(campPrice) : 0
                });
            });
        }
    });
}

function openClassRegistrationModal(classInfo) {
    // Create registration form HTML
    const modalHTML = `
        <div class="modal" id="classRegistrationModal">
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Register for Class</h3>
                    <button class="modal-close">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="class-info-summary">
                        <h4>${classInfo.className}</h4>
                        <p><strong>Instructor:</strong> ${classInfo.instructor}</p>
                        <p><strong>Schedule:</strong> ${classInfo.schedule}</p>
                        <p><strong>Price:</strong> $${classInfo.price} (Members: $${classInfo.memberPrice})</p>
                    </div>
                    
                    <div class="registration-form">
                        <h4>Participant Information</h4>
                        <div class="form-group">
                            <input type="text" id="participantName" placeholder="Full Name" required>
                        </div>
                        <div class="form-group">
                            <input type="email" id="participantEmail" placeholder="Email Address" required>
                        </div>
                        <div class="form-group">
                            <input type="tel" id="participantPhone" placeholder="Phone Number" required>
                        </div>
                        
                        <div class="form-group">
                            <label>
                                <input type="checkbox" id="isMember">
                                I am an Artspark Fairs member
                            </label>
                        </div>
                        
                        <div class="form-group">
                            <label for="participantExperience">Art Experience Level</label>
                            <select id="participantExperience">
                                <option value="beginner">Beginner</option>
                                <option value="intermediate">Intermediate</option>
                                <option value="advanced">Advanced</option>
                            </select>
                        </div>
                        
                        <div class="form-group">
                            <label for="specialRequests">Special Requests or Accommodations</label>
                            <textarea id="specialRequests" rows="3" placeholder="Any allergies, accessibility needs, or special requests"></textarea>
                        </div>
                        
                        <div class="payment-summary">
                            <h4>Payment Summary</h4>
                            <div class="summary-item">
                                <span>Class Fee:</span>
                                <span id="classFee">$${classInfo.price.toFixed(2)}</span>
                            </div>
                            <div class="summary-item">
                                <span>Materials Fee:</span>
                                <span>$35.00</span>
                            </div>
                            <div class="summary-item summary-total">
                                <span>Total:</span>
                                <span id="classTotal">$${(classInfo.price + 35).toFixed(2)}</span>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-secondary" id="cancelClassRegistration">Cancel</button>
                    <button class="btn" id="processClassRegistration">
                        <i class="fas fa-shopping-cart"></i> Register & Pay
                    </button>
                </div>
            </div>
        </div>
        <div class="modal-overlay"></div>
    `;

    // Add modal to page
    if (!document.getElementById('classRegistrationModal')) {
        document.body.insertAdjacentHTML('beforeend', modalHTML);
    }

    // Show modal
    const modal = document.getElementById('classRegistrationModal');
    const overlay = document.querySelector('.modal-overlay');
    modal.style.display = 'block';
    overlay.style.display = 'block';

    // Initialize modal
    initClassModal(classInfo);
}

function initClassModal(classInfo) {
    const modal = document.getElementById('classRegistrationModal');
    const overlay = document.querySelector('.modal-overlay');
    const closeBtn = modal.querySelector('.modal-close');
    const cancelBtn = modal.querySelector('#cancelClassRegistration');
    const processBtn = modal.querySelector('#processClassRegistration');
    const memberCheckbox = modal.querySelector('#isMember');

    // Close modal
    const closeModal = () => {
        modal.style.display = 'none';
        overlay.style.display = 'none';
    };

    closeBtn.onclick = cancelBtn.onclick = closeModal;
    overlay.onclick = closeModal;

    // Update price when member checkbox changes
    memberCheckbox.addEventListener('change', function () {
        const price = this.checked ? classInfo.memberPrice : classInfo.price;
        const total = price + 35;

        modal.querySelector('#classFee').textContent = `$${price.toFixed(2)}`;
        modal.querySelector('#classTotal').textContent = `$${total.toFixed(2)}`;
    });

    // Process registration
    processBtn.addEventListener('click', function () {
        const participantName = modal.querySelector('#participantName').value.trim();
        const participantEmail = modal.querySelector('#participantEmail').value.trim();
        const participantPhone = modal.querySelector('#participantPhone').value.trim();
        const isMember = memberCheckbox.checked;
        const experience = modal.querySelector('#participantExperience').value;
        const specialRequests = modal.querySelector('#specialRequests').value.trim();

        // Validation
        if (!participantName || !participantEmail || !participantPhone) {
            alert('Please fill in all required fields.');
            return;
        }

        const price = isMember ? classInfo.memberPrice : classInfo.price;
        const total = price + 35;

        // Store registration data
        const registrationData = {
            classInfo: classInfo,
            participant: {
                name: participantName,
                email: participantEmail,
                phone: participantPhone,
                isMember: isMember,
                experience: experience,
                specialRequests: specialRequests
            },
            total: total
        };

        sessionStorage.setItem('pendingClassRegistration', JSON.stringify(registrationData));

        // Process payment
        processClassRegistration(total, classInfo.className, {
            classId: classInfo.classId,
            participantName: participantName,
            isMember: isMember,
            total: total
        });

        closeModal();
    });
}

function openCampRegistrationModal(campInfo) {
    // Similar to class registration but for camps
    // Implementation would be similar to openClassRegistrationModal
    console.log('Camp registration for:', campInfo);
}

function processClassRegistration(amount, className, customData) {
    if (typeof window.processClassRegistration === 'function') {
        window.processClassRegistration(amount, className, customData);
    } else {
        const paypalURL = `https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&business=YOUR_PAYPAL_EMAIL&item_name=Class Registration: ${encodeURIComponent(className)}&amount=${amount}&currency_code=USD`;
        window.location.href = paypalURL;
    }
}