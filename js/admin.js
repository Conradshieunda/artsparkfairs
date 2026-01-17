/**
 * Artspark Admin Dashboard - Complete with Vendor Details
 * Updated to use /api/contact endpoint
 */

const API_BASE = 'https://artspark-api.onrender.com';
let currentType = 'vendors';
let currentVendors = [];

// Check authentication
document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
        window.location.href = 'login.html';
        return;
    }

    // Initialize dashboard
    updateStats();
    fetchData();

    // Add event listener for Escape key
    document.addEventListener('keydown', handleKeyDown);
});

// Handle keyboard shortcuts
function handleKeyDown(event) {
    if (event.key === 'Escape') {
        closeModal();
    }
    if (event.key === 'r' && event.ctrlKey) {
        event.preventDefault();
        refreshData();
    }
}

// Switch tabs
window.switchTab = async function (type, element) {
    currentType = type;

    // Update active tab
    document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
    element.classList.add('active');

    // Update page title
    const pageTitle = document.getElementById('pageTitle');
    if (pageTitle) {
        const titles = {
            'messages': 'Messages',
            'vendors': 'Vendor Applications',
            'scholarships': 'Scholarship Applications'
        };
        pageTitle.textContent = titles[type] || type.charAt(0).toUpperCase() + type.slice(1);
    }

    await fetchData();
};

// Fetch data for current tab
async function fetchData() {
    const container = document.getElementById('tableContent');
    if (!container) return;

    container.innerHTML = `
        <div class="loading-state">
            <i class="fas fa-spinner fa-spin"></i>
            <p>Loading ${currentType}...</p>
        </div>
    `;

    try {
        let endpoint;
        switch (currentType) {
            case 'vendors':
                endpoint = '/api/vendor';
                break;
            case 'messages':
                endpoint = '/api/contact';  // Updated to use /api/contact
                break;
            case 'scholarships':
                endpoint = '/api/scholarship';
                break;
            default:
                throw new Error('Invalid data type');
        }

        const response = await fetch(`${API_BASE}${endpoint}`);

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const result = await response.json();

        if (result.success && result.data) {
            // Store vendors for filtering
            if (currentType === 'vendors') {
                currentVendors = result.data;
            }

            renderTable(result.data);
            updateStatsCount(result.data.length);
        } else {
            renderTable([]);
            updateStatsCount(0);
        }
    } catch (error) {
        console.error('Fetch error:', error);
        container.innerHTML = `
            <div class="error-state">
                <i class="fas fa-exclamation-triangle"></i>
                <p>Failed to load data</p>
                <p style="font-size: 0.9em; margin-top: 5px;">${error.message}</p>
                <button onclick="loadFallbackData()" style="
                    margin-top: 15px;
                    padding: 8px 16px;
                    background: #9a2b6e;
                    color: white;
                    border: none;
                    border-radius: 6px;
                    cursor: pointer;
                ">
                    <i class="fas fa-download"></i> Load Fallback Data
                </button>
            </div>
        `;
        updateStatsCount(0);
    }
}

// Load fallback data from localStorage
window.loadFallbackData = function () {
    try {
        let savedData;
        let typeName;

        switch (currentType) {
            case 'vendors':
                savedData = JSON.parse(localStorage.getItem('artspark_vendors') || '[]');
                typeName = 'vendors';
                break;
            case 'messages':
                savedData = JSON.parse(localStorage.getItem('artspark_contact_messages') || '[]');
                typeName = 'messages';
                break;
            case 'scholarships':
                savedData = JSON.parse(localStorage.getItem('artspark_scholarships') || '[]');
                typeName = 'scholarships';
                break;
        }

        if (savedData && savedData.length > 0) {
            if (currentType === 'vendors') {
                currentVendors = savedData;
            }

            renderTable(savedData);
            updateStatsCount(savedData.length);
            showAlert(`Loaded ${savedData.length} ${typeName} from local storage`, 'success');
        } else {
            showAlert('No fallback data available', 'warning');
        }
    } catch (e) {
        showAlert('Failed to load fallback data', 'error');
    }
};

// Render table with data
function renderTable(data) {
    const container = document.getElementById('tableContent');
    if (!container) return;

    if (!data || data.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-inbox"></i>
                <p>No ${currentType} found</p>
                ${currentType === 'vendors' ?
                '<p style="font-size: 0.9em;">Vendor applications will appear here once submitted.</p>' :
                currentType === 'messages' ?
                    '<p style="font-size: 0.9em;">Contact messages will appear here once submitted.</p>' :
                    '<p style="font-size: 0.9em;">Scholarship applications will appear here once submitted.</p>'}
            </div>
        `;
        return;
    }

    let html = '<table><thead><tr>';

    if (currentType === 'messages') {
        html += `
            <th>Name</th>
            <th>Email</th>
            <th>Subject</th>
            <th>Message Preview</th>
            <th>Date</th>
            <th>Status</th>
            <th>Actions</th>
        `;
    } else if (currentType === 'vendors') {
        html += `
            <th>Business Name</th>
            <th>Type</th>
            <th>Products & Categories</th>
            <th>Price Range</th>
            <th>Contact Info</th>
            <th>Event & Booth</th>
            <th>Status</th>
            <th>Details</th>
            <th>Actions</th>
        `;
    } else if (currentType === 'scholarships') {
        html += `
            <th>Name</th>
            <th>Email</th>
            <th>Program</th>
            <th>Message Preview</th>
            <th>Date</th>
            <th>Status</th>
            <th>Actions</th>
        `;
    }

    html += '</tr></thead><tbody>';

    data.forEach((item, index) => {
        html += '<tr>';

        if (currentType === 'messages') {
            const status = item.status || 'unread';
            const statusClass = getMessageStatusClass(status);

            html += `
                <td>${item.name || '-'}</td>
                <td><a href="mailto:${item.email}">${item.email}</a></td>
                <td>${item.subject || 'General Inquiry'}</td>
                <td style="max-width: 200px;">${truncateText(item.message || '-', 80)}</td>
                <td>${item.displayDate || formatDate(item.timestamp)}</td>
                <td><span class="status-badge ${statusClass}">${status}</span></td>
            `;
        } else if (currentType === 'vendors') {
            const status = item.status || 'pending';
            const statusClass = getStatusClass(status);

            // Get vendor type icon
            const typeIcon = getVendorTypeIcon(item.vendorType);
            const typeLabel = item.displayType || item.vendorTypeFormatted || formatVendorType(item.vendorType);

            // Format categories
            const categories = item.displayCategories || item.categories || [];
            const categoryBadges = categories.slice(0, 3).map(cat =>
                `<span class="category-badge">${cat}</span>`
            ).join('');

            // Show more indicator if there are more than 3 categories
            const moreCategories = categories.length > 3 ?
                `<span class="category-more">+${categories.length - 3} more</span>` : '';

            // Product description preview
            const productDesc = item.productDescription || '';
            const productPreview = truncateText(productDesc, 80);

            html += `
                <td>
                    <div class="business-name">
                        <strong>${item.businessName || '-'}</strong>
                        ${item.website ? `
                            <br><small><a href="${ensureHttp(item.website)}" target="_blank" title="${item.website}">
                                <i class="fas fa-link"></i> Website
                            </a></small>
                        ` : ''}
                    </div>
                </td>
                <td>
                    <div class="vendor-type">
                        <i class="fas ${typeIcon}"></i>
                        <span>${typeLabel}</span>
                    </div>
                </td>
                <td>
                    <div class="product-info">
                        <div class="categories">
                            ${categoryBadges || '<span class="no-categories">No categories</span>'}
                            ${moreCategories}
                        </div>
                        <div class="product-description">
                            ${productPreview || '<span class="no-description">No description</span>'}
                        </div>
                    </div>
                </td>
                <td class="price-range">
                    ${item.priceRange ? `<span class="price-tag">${item.priceRange}</span>` :
                    '<span class="no-price">Not specified</span>'}
                </td>
                <td class="contact-info">
                    <div><strong>${item.contactPerson || '-'}</strong></div>
                    <div><a href="mailto:${item.email}">${item.email}</a></div>
                    <div><a href="tel:${item.phone}">${item.phone || '-'}</a></div>
                </td>
                <td class="event-info">
                    <div class="event-name">${item.eventName || '-'}</div>
                    <div class="booth-info">
                        <span class="booth-size">${item.boothSize || '-'}</span>
                        <span class="booth-price">$${item.boothPrice || '0'}</span>
                    </div>
                </td>
                <td><span class="status-badge ${statusClass}">${status}</span></td>
                <td>
                    <button class="btn-action btn-view" onclick="showVendorDetails('${item.id || item._id}', ${index})" title="View Details">
                        <i class="fas fa-eye"></i> View
                    </button>
                </td>
            `;
        } else if (currentType === 'scholarships') {
            const status = item.status || 'pending';
            const statusClass = getStatusClass(status);

            html += `
                <td>${item.name || '-'}</td>
                <td><a href="mailto:${item.email}">${item.email}</a></td>
                <td>${item.program || '-'}</td>
                <td style="max-width: 200px;">${truncateText(item.message || '-', 80)}</td>
                <td>${item.displayDate || formatDate(item.timestamp)}</td>
                <td><span class="status-badge ${statusClass}">${status}</span></td>
            `;
        }

        // Action buttons
        html += `
            <td>
                <div class="action-buttons">
                    ${currentType === 'vendors' ? `
                        ${item.status !== 'approved' ? `
                        <button class="btn-action btn-approve" onclick="updateStatus('${item.id || item._id}', 'approved')" title="Approve">
                            <i class="fas fa-check"></i>
                        </button>
                        ` : ''}
                        ${item.status !== 'rejected' ? `
                        <button class="btn-action btn-reject" onclick="updateStatus('${item.id || item._id}', 'rejected')" title="Reject">
                            <i class="fas fa-times"></i>
                        </button>
                        ` : ''}
                    ` : ''}
                    
                    ${currentType === 'messages' ? `
                        <button class="btn-action btn-view" onclick="viewMessage('${item.id || item._id}', ${index})" title="View">
                            <i class="fas fa-eye"></i>
                        </button>
                        ${item.status === 'unread' ? `
                        <button class="btn-action btn-approve" onclick="markMessageAsRead('${item.id || item._id}')" title="Mark as Read">
                            <i class="fas fa-envelope-open"></i>
                        </button>
                        ` : ''}
                    ` : ''}
                    
                    ${currentType === 'scholarships' ? `
                        ${item.status !== 'approved' ? `
                        <button class="btn-action btn-approve" onclick="updateScholarshipStatus('${item.id || item._id}', 'approved')" title="Approve">
                            <i class="fas fa-check"></i>
                        </button>
                        ` : ''}
                        ${item.status !== 'rejected' ? `
                        <button class="btn-action btn-reject" onclick="updateScholarshipStatus('${item.id || item._id}', 'rejected')" title="Reject">
                            <i class="fas fa-times"></i>
                        </button>
                        ` : ''}
                    ` : ''}
                    
                    <button class="btn-action btn-delete" onclick="deleteEntry('${item.id || item._id}')" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>`;
    });

    html += '</tbody></table>';
    container.innerHTML = html;
}

// Helper functions
function truncateText(text, maxLength) {
    if (!text) return '';
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
}

function formatDate(dateString) {
    if (!dateString) return '-';
    try {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    } catch (e) {
        return dateString;
    }
}

function getStatusClass(status) {
    switch ((status || '').toLowerCase()) {
        case 'approved': return 'status-approved';
        case 'rejected': return 'status-rejected';
        case 'read': return 'status-approved';
        case 'responded': return 'status-approved';
        default: return 'status-pending';
    }
}

function getMessageStatusClass(status) {
    switch ((status || '').toLowerCase()) {
        case 'read': return 'status-approved';
        case 'responded': return 'status-approved';
        case 'archived': return 'status-rejected';
        default: return 'status-pending';
    }
}

function formatVendorType(type) {
    const typeMap = {
        'artist': 'Artist',
        'craftsman': 'Craftsman',
        'food': 'Food Vendor',
        'nonprofit': 'Non-Profit',
        'commercial': 'Commercial',
        'other': 'Other'
    };
    return typeMap[type] || type || 'Unknown';
}

function getVendorTypeIcon(type) {
    const iconMap = {
        'artist': 'fa-palette',
        'craftsman': 'fa-hammer',
        'food': 'fa-utensils',
        'nonprofit': 'fa-hand-holding-heart',
        'commercial': 'fa-store',
        'other': 'fa-question-circle'
    };
    return iconMap[type] || 'fa-user';
}

function ensureHttp(url) {
    if (!url) return '#';
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
        return 'https://' + url;
    }
    return url;
}

// Show vendor details modal
window.showVendorDetails = async function (vendorId, index = -1) {
    try {
        let vendor;

        // Try to get vendor from current list first
        if (index >= 0 && currentVendors[index]) {
            vendor = currentVendors[index];
        } else {
            // Fetch from server
            const response = await fetch(`${API_BASE}/api/vendor/${vendorId}`);
            if (!response.ok) throw new Error('Failed to fetch vendor details');

            const result = await response.json();
            if (!result.success || !result.data) throw new Error('No vendor data');

            vendor = result.data;
        }

        // Create modal
        createVendorModal(vendor);

    } catch (error) {
        console.error('Error showing vendor details:', error);
        showAlert('Failed to load vendor details: ' + error.message, 'error');
    }
};

// View message details
window.viewMessage = async function (messageId, index = -1) {
    try {
        const response = await fetch(`${API_BASE}/api/contact/${messageId}`);
        if (!response.ok) throw new Error('Failed to fetch message');

        const result = await response.json();
        if (!result.success || !result.data) throw new Error('No message data');

        createMessageModal(result.data);

        // Mark as read if unread
        if (result.data.status === 'unread') {
            markMessageAsRead(messageId);
        }

    } catch (error) {
        console.error('Error viewing message:', error);
        showAlert('Failed to load message: ' + error.message, 'error');
    }
};

// Mark message as read
async function markMessageAsRead(messageId) {
    try {
        const response = await fetch(`${API_BASE}/api/contact/${messageId}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                status: 'read',
                read: true,
                updatedAt: new Date().toISOString()
            })
        });

        if (response.ok) {
            showAlert('Message marked as read', 'success');
            fetchData(); // Refresh the table
        }
    } catch (error) {
        console.error('Error marking message as read:', error);
    }
}

// Update vendor status
async function updateStatus(id, status) {
    if (!confirm(`Are you sure you want to mark this vendor application as ${status}?`)) return;

    try {
        const response = await fetch(`${API_BASE}/api/vendor/${id}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ status: status })
        });

        if (response.ok) {
            const result = await response.json();
            if (result.success) {
                showAlert(`Application marked as ${status}`, 'success');
                closeModal();
                await fetchData();
                await updateStats();
            } else {
                throw new Error(result.error || 'Update failed');
            }
        } else {
            throw new Error('HTTP error');
        }
    } catch (error) {
        console.error('Status update error:', error);
        showAlert(`Failed to update status: ${error.message}`, 'error');
    }
}

// Update scholarship status
async function updateScholarshipStatus(id, status) {
    if (!confirm(`Are you sure you want to mark this scholarship application as ${status}?`)) return;

    try {
        const response = await fetch(`${API_BASE}/api/scholarship/${id}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ status: status })
        });

        if (response.ok) {
            const result = await response.json();
            if (result.success) {
                showAlert(`Scholarship application marked as ${status}`, 'success');
                await fetchData();
                await updateStats();
            }
        }
    } catch (error) {
        console.error('Scholarship status update error:', error);
        showAlert(`Failed to update scholarship status: ${error.message}`, 'error');
    }
}

// Delete entry
async function deleteEntry(id) {
    if (!confirm('Are you sure you want to delete this entry?')) return;

    try {
        let endpoint;
        switch (currentType) {
            case 'vendors':
                endpoint = `/api/vendor/${id}`;
                break;
            case 'messages':
                endpoint = `/api/contact/${id}`;
                break;
            case 'scholarships':
                endpoint = `/api/scholarship/${id}`;
                break;
            default:
                throw new Error('Invalid type');
        }

        const response = await fetch(`${API_BASE}${endpoint}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            const result = await response.json();
            if (result.success) {
                showAlert('Entry deleted successfully', 'success');
                closeModal();
                await fetchData();
                await updateStats();
            } else {
                throw new Error(result.error || 'Delete failed');
            }
        } else {
            throw new Error('HTTP error');
        }
    } catch (error) {
        console.error('Delete error:', error);
        showAlert(`Failed to delete: ${error.message}`, 'error');

        // Try local fallback
        try {
            let key, filtered;
            switch (currentType) {
                case 'vendors':
                    key = 'artspark_vendors';
                    break;
                case 'messages':
                    key = 'artspark_contact_messages';
                    break;
                case 'scholarships':
                    key = 'artspark_scholarships';
                    break;
            }

            if (key) {
                const savedData = JSON.parse(localStorage.getItem(key) || '[]');
                filtered = savedData.filter(item => item.id !== id && item._id !== id);
                localStorage.setItem(key, JSON.stringify(filtered));

                if (savedData.length !== filtered.length) {
                    showAlert('Entry deleted from local storage', 'success');
                    await fetchData();
                }
            }
        } catch (e) {
            // Ignore
        }
    }
}

// Update stats count
function updateStatsCount(count) {
    const statsElement = document.getElementById('statsCount');
    if (statsElement) {
        statsElement.textContent = `${count} ${count === 1 ? 'Entry' : 'Entries'}`;
    }
}

// Update dashboard statistics
async function updateStats() {
    try {
        const response = await fetch(`${API_BASE}/api/admin/stats`);

        if (response.ok) {
            const result = await response.json();
            if (result.success && result.data) {
                document.getElementById('stat-total').textContent = result.data.total;
                document.getElementById('stat-revenue').textContent = `$${result.data.revenue}`;
                document.getElementById('stat-scholarships').textContent = result.data.scholarships;
                return;
            }
        }

        // Fallback calculation
        const [vendorsRes, scholarshipsRes, messagesRes] = await Promise.all([
            fetch(`${API_BASE}/api/vendor`).catch(() => ({ ok: false })),
            fetch(`${API_BASE}/api/scholarship`).catch(() => ({ ok: false })),
            fetch(`${API_BASE}/api/contact`).catch(() => ({ ok: false }))
        ]);

        let vendors = [];
        let scholarships = [];
        let messages = [];

        if (vendorsRes.ok) {
            const vendorsData = await vendorsRes.json();
            vendors = vendorsData.success ? vendorsData.data : [];
        }

        if (scholarshipsRes.ok) {
            const scholarshipsData = await scholarshipsRes.json();
            scholarships = scholarshipsData.success ? scholarshipsData.data : [];
        }

        if (messagesRes.ok) {
            const messagesData = await messagesRes.json();
            messages = messagesData.success ? messagesData.data : [];
        }

        // Calculate totals
        const total = vendors.length + scholarships.length + messages.length;
        const revenue = vendors.reduce((sum, vendor) => {
            if ((vendor.status || 'pending') === 'approved') {
                const price = parseFloat(vendor.boothPrice) || 0;
                return sum + price;
            }
            return sum;
        }, 0);

        document.getElementById('stat-total').textContent = total;
        document.getElementById('stat-revenue').textContent = `$${revenue}`;
        document.getElementById('stat-scholarships').textContent = scholarships.length;

    } catch (error) {
        console.error('Stats error:', error);
        document.getElementById('stat-total').textContent = '0';
        document.getElementById('stat-revenue').textContent = '$0';
        document.getElementById('stat-scholarships').textContent = '0';
    }
}

// Show alert
function showAlert(message, type = 'info') {
    // Close any existing alert first
    const existingAlert = document.querySelector('.alert-message');
    if (existingAlert) existingAlert.remove();

    const alert = document.createElement('div');
    alert.className = 'alert-message';
    alert.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 25px;
        background: ${type === 'success' ? '#27ae60' : type === 'warning' ? '#f39c12' : '#e74c3c'};
        color: white;
        border-radius: 8px;
        z-index: 10001;
        box-shadow: 0 4px 15px rgba(0,0,0,0.2);
        animation: slideIn 0.3s ease;
        display: flex;
        align-items: center;
        gap: 10px;
        max-width: 400px;
    `;

    const icon = type === 'success' ? 'fa-check-circle' :
        type === 'warning' ? 'fa-exclamation-triangle' : 'fa-times-circle';

    alert.innerHTML = `
        <i class="fas ${icon}"></i>
        <span>${message}</span>
    `;

    document.body.appendChild(alert);

    setTimeout(() => {
        alert.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => alert.remove(), 300);
    }, 4000);
}

// Add alert animations
if (!document.getElementById('alert-styles')) {
    const alertStyle = document.createElement('style');
    alertStyle.id = 'alert-styles';
    alertStyle.textContent = `
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideOut {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
    `;
    document.head.appendChild(alertStyle);
}

// Logout
window.logout = function () {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('adminToken');
        window.location.href = 'login.html';
    }
};

// Refresh data
window.refreshData = function () {
    fetchData();
    updateStats();
};

// ========== MODAL FUNCTIONS ==========
// These functions remain the same as in your original file
// (createVendorModal, createMessageModal, addModalStyles, closeModal)

// Make functions available globally
window.fetchData = fetchData;
window.updateStats = updateStats;
window.deleteEntry = deleteEntry;
window.updateStatus = updateStatus;
window.updateScholarshipStatus = updateScholarshipStatus;
window.markMessageAsRead = markMessageAsRead;
window.showVendorDetails = showVendorDetails;
window.viewMessage = viewMessage;
window.closeModal = closeModal;
window.loadFallbackData = loadFallbackData;