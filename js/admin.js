// Lumière Beauty Admin JavaScript

// Admin credentials (in a real application, this would be handled server-side)
const ADMIN_CREDENTIALS = {
    username: 'admin',
    password: '1234'
};

// DOM Content Loaded Event
document.addEventListener('DOMContentLoaded', function() {
    console.log('Admin panel loaded');
    
    // Check if user is on login page or dashboard
    const currentPage = window.location.pathname.split('/').pop();
    
    if (currentPage === 'admin-login.html') {
        initializeLoginForm();
    } else if (currentPage === 'admin-dashboard.html') {
        checkAuthenticationStatus();
        initializeDashboard();
    }
});

// Initialize login form with Bootstrap validation
function initializeLoginForm() {
    const loginForm = document.getElementById('admin-login-form');
    
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
        
        // Add real-time validation
        const usernameField = document.getElementById('admin-username');
        const passwordField = document.getElementById('admin-password');
        
        if (usernameField) {
            usernameField.addEventListener('input', validateField);
            usernameField.addEventListener('blur', validateField);
        }
        
        if (passwordField) {
            passwordField.addEventListener('input', validateField);
            passwordField.addEventListener('blur', validateField);
        }
    }
    
    // Clear any existing session
    localStorage.removeItem('adminLoggedIn');
}

// Validate individual form field
function validateField(event) {
    const field = event.target;
    const value = field.value.trim();
    
    if (value === '') {
        field.classList.add('is-invalid');
        field.classList.remove('is-valid');
    } else {
        field.classList.remove('is-invalid');
        field.classList.add('is-valid');
    }
}

// Handle login form submission with Bootstrap validation
function handleLogin(event) {
    event.preventDefault();
    
    const username = document.getElementById('admin-username').value.trim();
    const password = document.getElementById('admin-password').value.trim();
    
    // Validate fields
    if (!username || !password) {
        showBootstrapAlert('Please enter both username and password.', 'danger');
        return;
    }
    
    // Check credentials
    if (username === 'admin' && password === '1234') {
        // Save login info
        localStorage.setItem('adminLoggedIn', 'true');
        localStorage.setItem('adminLoginTime', Date.now().toString());
        
        // Redirect to dashboard
        console.log('Login successful');
        location.href = 'admin-dashboard.html';
    } else {
        showBootstrapAlert('Invalid credentials. Try admin / 1234', 'danger');
        document.getElementById('admin-password').value = '';
    }
}

// Show Bootstrap alert message
function showBootstrapAlert(message, type = 'danger') {
    const alertContainer = document.getElementById('login-alert');
    
    // Create Bootstrap alert HTML
    const alertHTML = `
        <div class="alert alert-${type} alert-dismissible fade show" role="alert">
            <strong>${type === 'success' ? 'Success!' : 'Error!'}</strong> ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
        </div>
    `;
    
    // Show the alert
    alertContainer.innerHTML = alertHTML;
    alertContainer.style.display = 'block';
    
    // Auto-hide success alerts after 3 seconds
    if (type === 'success') {
        setTimeout(() => {
            const alert = alertContainer.querySelector('.alert');
            if (alert) {
                // Use Bootstrap's alert close functionality
                const bsAlert = new bootstrap.Alert(alert);
                bsAlert.close();
            }
        }, 3000);
    }
    
    // Scroll alert into view
    alertContainer.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

// Check authentication status for dashboard
function checkAuthenticationStatus() {
    const isLoggedIn = localStorage.getItem('adminLoggedIn');
    const loginTime = localStorage.getItem('adminLoginTime');
    
    // Check if logged in and session hasn't expired (24 hours)
    if (!isLoggedIn || !loginTime || (Date.now() - parseInt(loginTime)) > 24 * 60 * 60 * 1000) {
        // Redirect to login page
        localStorage.removeItem('adminLoggedIn');
        localStorage.removeItem('adminLoginTime');
        window.location.href = 'admin-login.html';
        return false;
    }
    
    return true;
}

// ===== APPOINTMENT RECORDS MANAGEMENT =====

// Load appointment records from localStorage
function loadRecords() {
    try {
        const recordsJson = localStorage.getItem('projectRecords');
        if (recordsJson) {
            const records = JSON.parse(recordsJson);
            // Ensure we return an array
            return Array.isArray(records) ? records : [];
        } else {
            // Return default sample records if none exist
            const defaultRecords = getDefaultRecords();
            saveRecords(defaultRecords);
            return defaultRecords;
        }
    } catch (error) {
        console.error('Error loading records from localStorage:', error);
        // Return empty array if there's an error parsing
        return [];
    }
}

// Save appointment records to localStorage
function saveRecords(records) {
    try {
        if (!Array.isArray(records)) {
            console.error('saveRecords: Expected an array, received:', typeof records);
            return false;
        }
        
        const recordsJson = JSON.stringify(records);
        localStorage.setItem('projectRecords', recordsJson);
        console.log(`Saved ${records.length} records to localStorage`);
        return true;
    } catch (error) {
        console.error('Error saving records to localStorage:', error);
        return false;
    }
}

// Generate unique ID for new records
function generateId() {
    // Use timestamp + random number for uniqueness
    const timestamp = Date.now().toString(36);
    const randomPart = Math.random().toString(36).substring(2, 9);
    return `apt_${timestamp}_${randomPart}`;
}

// Check if a date string represents a future date
function isFutureDate(dateString) {
    try {
        if (!dateString || dateString.trim() === '') {
            return false;
        }
        
        const inputDate = new Date(dateString);
        const today = new Date();
        
        // Set today to start of day for fair comparison
        today.setHours(0, 0, 0, 0);
        
        // Check if the input date is valid
        if (isNaN(inputDate.getTime())) {
            return false;
        }
        
        return inputDate >= today;
    } catch (error) {
        console.error('Error checking future date:', error);
        return false;
    }
}

// Get default sample records for initial setup
function getDefaultRecords() {
    return [
        {
            id: generateId(),
            clientName: 'Sarah Johnson',
            phone: '(555) 123-4567',
            email: 'sarah.johnson@email.com',
            serviceType: 'haircut-styling',
            appointmentDate: '2025-12-28',
            createdAt: '2024-12-20T10:30:00Z',
            status: 'confirmed',
            price: 75.00,
            notes: 'First-time client, requested layers and highlights'
        },
        {
            id: generateId(),
            clientName: 'Emma Wilson',
            phone: '(555) 234-5678',
            email: 'emma.wilson@email.com',
            serviceType: 'facial-treatment',
            appointmentDate: '2025-12-28',
            createdAt: '2024-12-22T14:15:00Z',
            status: 'pending',
            price: 85.00,
            notes: 'Sensitive skin, prefer organic products'
        },
        {
            id: generateId(),
            clientName: 'Maria Garcia',
            phone: '(555) 345-6789',
            email: 'maria.garcia@email.com',
            serviceType: 'bridal-makeup',
            appointmentDate: '2025-12-29',
            createdAt: '2024-12-15T09:00:00Z',
            status: 'confirmed',
            price: 150.00,
            notes: 'Wedding on Dec 30th, trial run requested'
        },
        {
            id: generateId(),
            clientName: 'Jessica Lee',
            phone: '(555) 456-7890',
            email: 'jessica.lee@email.com',
            serviceType: 'hair-color',
            appointmentDate: '2025-12-29',
            createdAt: '2024-12-18T16:45:00Z',
            status: 'completed',
            price: 120.00,
            notes: 'Balayage highlights, very happy with results'
        },
        {
            id: generateId(),
            clientName: 'Amanda Chen',
            phone: '(555) 567-8901',
            email: 'amanda.chen@email.com',
            serviceType: 'anti-aging',
            appointmentDate: '2025-12-30',
            createdAt: '2024-12-25T11:20:00Z',
            status: 'cancelled',
            price: 110.00,
            notes: 'Cancelled due to illness, will reschedule'
        }
    ];
}

// Create new appointment record with all required fields
function createAppointmentRecord(data) {
    return {
        id: generateId(),
        clientName: data.clientName || '',
        phone: data.phone || '',
        email: data.email || '',
        serviceType: data.serviceType || '',
        appointmentDate: data.appointmentDate || '',
        createdAt: new Date().toISOString(),
        status: data.status || 'pending',
        price: parseFloat(data.price) || 0.00,
        notes: data.notes || ''
    };
}

// Update existing appointment record
function updateAppointmentRecord(recordId, updatedData) {
    const records = loadRecords();
    const recordIndex = records.findIndex(record => record.id === recordId);
    
    if (recordIndex === -1) {
        console.error('Record not found:', recordId);
        return false;
    }
    
    // Update the record while preserving id and createdAt
    records[recordIndex] = {
        ...records[recordIndex],
        ...updatedData,
        id: recordId, // Preserve original ID
        createdAt: records[recordIndex].createdAt // Preserve creation date
    };
    
    return saveRecords(records);
}

// Delete appointment record
function deleteAppointmentRecord(recordId) {
    const records = loadRecords();
    const filteredRecords = records.filter(record => record.id !== recordId);
    
    if (filteredRecords.length === records.length) {
        console.error('Record not found for deletion:', recordId);
        return false;
    }
    
    return saveRecords(filteredRecords);
}

// Find appointment record by ID
function findRecordById(recordId) {
    const records = loadRecords();
    return records.find(record => record.id === recordId) || null;
}

// Filter records by status
function filterRecordsByStatus(status) {
    const records = loadRecords();
    if (!status || status === '') {
        return records;
    }
    return records.filter(record => record.status === status);
}

// Search records by client name, email, or phone
function searchRecords(searchTerm) {
    const records = loadRecords();
    if (!searchTerm || searchTerm.trim() === '') {
        return records;
    }
    
    const term = searchTerm.toLowerCase();
    return records.filter(record => 
        record.clientName.toLowerCase().includes(term) ||
        record.email.toLowerCase().includes(term) ||
        record.phone.toLowerCase().includes(term) ||
        record.serviceType.toLowerCase().includes(term)
    );
}

// ===== CRUD OPERATIONS WITH BOOTSTRAP UI =====

// Global variable to track if we're editing an existing record
let currentEditingId = null;

// Render appointments table with all records
function renderAppointmentsTable() {
    const records = loadRecords();
    const tableBody = $('#appointmentsTableBody');
    
    if (records.length === 0) {
        tableBody.html(`
            <tr>
                <td colspan="7" class="text-center text-muted py-4">
                    <i class="bi bi-calendar-x fs-2 d-block mb-2"></i>
                    No appointments found. <a href="#" class="text-decoration-none" data-bs-toggle="modal" data-bs-target="#appointmentModal">Add your first appointment</a>
                </td>
            </tr>
        `);
        return;
    }
    
    // Sort records by appointment date (newest first)
    records.sort((a, b) => new Date(b.appointmentDate) - new Date(a.appointmentDate));
    
    const tableHTML = records.map(record => {
        const statusClass = getStatusBadgeClass(record.status);
        const formattedDate = formatDisplayDate(record.appointmentDate);
        const formattedPrice = formatCurrency(record.price);
        const serviceDisplayName = getServiceDisplayName(record.serviceType);
        
        return `
            <tr data-record-id="${record.id}" data-email="${escapeHtml(record.email)}" data-status="${record.status}">
                <td>${formattedDate}</td>
                <td>${escapeHtml(record.clientName)}</td>
                <td>${escapeHtml(record.phone)}</td>
                <td>${serviceDisplayName}</td>
                <td><span class="badge ${statusClass}">${capitalizeFirst(record.status)}</span></td>
                <td>${formattedPrice}</td>
                <td>
                    <div class="btn-group btn-group-sm" role="group">
                        <button class="btn btn-outline-primary edit-record-btn" 
                                data-record-id="${record.id}" 
                                data-bs-toggle="modal" 
                                data-bs-target="#appointmentModal"
                                title="Edit Appointment">
                            <i class="bi bi-pencil"></i>
                        </button>
                        <button class="btn btn-outline-danger delete-record-btn" 
                                data-record-id="${record.id}"
                                title="Delete Appointment">
                            <i class="bi bi-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
    
    tableBody.html(tableHTML);
    
    // Update statistics after rendering table
    computeAndRenderStats();
}

// Get Bootstrap badge class for appointment status
function getStatusBadgeClass(status) {
    const statusClasses = {
        'confirmed': 'bg-success',
        'pending': 'bg-warning text-dark',
        'completed': 'bg-secondary',
        'cancelled': 'bg-danger'
    };
    return statusClasses[status] || 'bg-secondary';
}

// Get human-readable service display name
function getServiceDisplayName(serviceType) {
    const serviceNames = {
        'haircut-styling': 'Haircut & Styling',
        'hair-color': 'Hair Coloring',
        'facial-treatment': 'Facial Treatment',
        'anti-aging': 'Anti-Aging Treatment',
        'bridal-makeup': 'Bridal Makeup',
        'event-makeup': 'Event Makeup',
        'eyebrow-services': 'Eyebrow Services'
    };
    return serviceNames[serviceType] || serviceType;
}

// Format date for display
function formatDisplayDate(dateString) {
    try {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric', 
            year: 'numeric' 
        });
    } catch (error) {
        return dateString;
    }
}

// Capitalize first letter
function capitalizeFirst(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text || '';
    return div.innerHTML;
}

// Format currency
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount || 0);
}

// Initialize CRUD event handlers
function initializeCRUDHandlers() {
    // Add new appointment button
    $('.btn[data-bs-target="#appointmentModal"]').on('click', function() {
        if (!$(this).hasClass('edit-record-btn')) {
            openAddAppointmentModal();
        }
    });
    
    // Edit appointment buttons (using event delegation)
    $(document).on('click', '.edit-record-btn', function() {
        const recordId = $(this).data('record-id');
        openEditAppointmentModal(recordId);
    });
    
    // Delete appointment buttons (using event delegation)
    $(document).on('click', '.delete-record-btn', function() {
        const recordId = $(this).data('record-id');
        confirmDeleteRecord(recordId);
    });
    
    // Save appointment button
    $('#saveAppointmentBtn').on('click', function() {
        saveAppointmentRecord();
    });
    
    // Search and filter handlers - Live search with jQuery events
    $('#searchInput').on('keyup', handleLiveSearch);
    $('#statusFilter').on('change', handleLiveFilter);
    $('#clearFilters').on('click', clearFilters);
    
    // Export CSV handler
    $('#exportCsvBtn').on('click', function() {
        exportRecordsToCSV();
    });
    
    // Import CSV handlers
    $('#importCsvBtn').on('click', function() {
        showImportCSVModal();
    });
    
    $('#csvFileInput').on('change', function() {
        handleFileImport(this);
    });
    
    // Modal reset handler
    $('#appointmentModal').on('hidden.bs.modal', function() {
        resetAppointmentModal();
    });
}

// Open modal for adding new appointment
function openAddAppointmentModal() {
    currentEditingId = null;
    $('#modalTitle').text('Add New Appointment');
    $('#saveAppointmentBtn').html('<i class="bi bi-save me-1"></i>Save Appointment');
    
    // Clear form
    $('#appointmentForm')[0].reset();
    $('#appointmentForm').removeClass('was-validated');
    $('.is-invalid').removeClass('is-invalid');
    $('.is-valid').removeClass('is-valid');
    
    // Set default values
    $('#appointmentStatus').val('pending');
    
    // Set minimum date to today
    const today = new Date().toISOString().split('T')[0];
    $('#appointmentDate').attr('min', today);
}

// Open modal for editing existing appointment
function openEditAppointmentModal(recordId) {
    const record = findRecordById(recordId);
    if (!record) {
        alert('Appointment not found!');
        return;
    }
    
    currentEditingId = recordId;
    $('#modalTitle').text('Edit Appointment');
    $('#saveAppointmentBtn').html('<i class="bi bi-save me-1"></i>Update Appointment');
    
    // Populate form with existing data (at least 5 fields as requested)
    $('#clientName').val(record.clientName);
    $('#clientPhone').val(record.phone);
    $('#clientEmail').val(record.email);
    $('#appointmentDate').val(record.appointmentDate);
    $('#serviceType').val(record.serviceType);
    $('#appointmentStatus').val(record.status);
    $('#appointmentNotes').val(record.notes);
    
    // For editing, allow past dates
    $('#appointmentDate').removeAttr('min');
    
    // Clear validation classes
    $('#appointmentForm').removeClass('was-validated');
    $('.is-invalid').removeClass('is-invalid');
    $('.is-valid').removeClass('is-valid');
}

// Save appointment record (create or update)
function saveAppointmentRecord() {
    const form = document.getElementById('appointmentForm');
    const formData = new FormData(form);
    const appointmentData = Object.fromEntries(formData);
    
    // Validate form with 3+ validation rules
    if (!validateAppointmentForm(appointmentData)) {
        form.classList.add('was-validated');
        return;
    }
    
    try {
        if (currentEditingId) {
            // Update existing record
            const success = updateAppointmentRecord(currentEditingId, {
                clientName: appointmentData.clientName.trim(),
                phone: appointmentData.clientPhone.trim(),
                email: appointmentData.clientEmail.trim(),
                appointmentDate: appointmentData.appointmentDate,
                serviceType: appointmentData.serviceType,
                status: appointmentData.appointmentStatus,
                notes: appointmentData.appointmentNotes.trim(),
                price: getServicePrice(appointmentData.serviceType)
            });
            
            if (success) {
                showSuccessMessage('Appointment updated successfully!');
                $('#appointmentModal').modal('hide');
                renderAppointmentsTable();
            } else {
                showErrorMessage('Failed to update appointment. Please try again.');
            }
        } else {
            // Create new record
            const newRecord = createAppointmentRecord({
                clientName: appointmentData.clientName.trim(),
                phone: appointmentData.clientPhone.trim(),
                email: appointmentData.clientEmail.trim(),
                appointmentDate: appointmentData.appointmentDate,
                serviceType: appointmentData.serviceType,
                status: appointmentData.appointmentStatus,
                notes: appointmentData.appointmentNotes.trim(),
                price: getServicePrice(appointmentData.serviceType)
            });
            
            const records = loadRecords();
            records.push(newRecord);
            
            if (saveRecords(records)) {
                showSuccessMessage('New appointment created successfully!');
                $('#appointmentModal').modal('hide');
                renderAppointmentsTable();
            } else {
                showErrorMessage('Failed to create appointment. Please try again.');
            }
        }
    } catch (error) {
        console.error('Error saving appointment:', error);
        showErrorMessage('An error occurred while saving the appointment.');
    }
}

// Validate appointment form with 3+ validation rules
function validateAppointmentForm(data) {
    let isValid = true;
    
    // Rule 1: Client name must be at least 2 characters
    const clientNameField = $('#clientName');
    if (!data.clientName || data.clientName.trim().length < 2) {
        clientNameField.addClass('is-invalid');
        isValid = false;
    } else {
        clientNameField.removeClass('is-invalid').addClass('is-valid');
    }
    
    // Rule 2: Email must be valid format
    const emailField = $('#clientEmail');
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!data.clientEmail || !emailPattern.test(data.clientEmail)) {
        emailField.addClass('is-invalid');
        isValid = false;
    } else {
        emailField.removeClass('is-invalid').addClass('is-valid');
    }
    
    // Rule 3: Phone must be valid format (at least 10 digits)
    const phoneField = $('#clientPhone');
    const phoneDigits = data.clientPhone.replace(/\D/g, '');
    if (!data.clientPhone || phoneDigits.length < 10) {
        phoneField.addClass('is-invalid');
        isValid = false;
    } else {
        phoneField.removeClass('is-invalid').addClass('is-valid');
    }
    
    // Rule 4: Appointment date cannot be in the past (only for new appointments)
    const dateField = $('#appointmentDate');
    if (!currentEditingId && (!data.appointmentDate || !isFutureDate(data.appointmentDate))) {
        dateField.addClass('is-invalid');
        isValid = false;
    } else if (data.appointmentDate) {
        dateField.removeClass('is-invalid').addClass('is-valid');
    }
    
    // Rule 5: Service type must be selected
    const serviceField = $('#serviceType');
    if (!data.serviceType || data.serviceType === '') {
        serviceField.addClass('is-invalid');
        isValid = false;
    } else {
        serviceField.removeClass('is-invalid').addClass('is-valid');
    }
    
    return isValid;
}

// Get service price based on service type
function getServicePrice(serviceType) {
    const servicePrices = {
        'haircut-styling': 75.00,
        'hair-color': 120.00,
        'facial-treatment': 85.00,
        'anti-aging': 110.00,
        'bridal-makeup': 150.00,
        'event-makeup': 80.00,
        'eyebrow-services': 35.00
    };
    return servicePrices[serviceType] || 0.00;
}

// Confirm and delete appointment record
function confirmDeleteRecord(recordId) {
    const record = findRecordById(recordId);
    if (!record) {
        showErrorMessage('Appointment not found!');
        return;
    }
    
    // Bootstrap confirmation modal would be better, but using confirm for simplicity
    const confirmMessage = `Are you sure you want to delete the appointment for ${record.clientName} on ${formatDisplayDate(record.appointmentDate)}?\n\nThis action cannot be undone.`;
    
    if (confirm(confirmMessage)) {
        if (deleteAppointmentRecord(recordId)) {
            showSuccessMessage('Appointment deleted successfully!');
            renderAppointmentsTable();
        } else {
            showErrorMessage('Failed to delete appointment. Please try again.');
        }
    }
}

// Live search handler using jQuery .on('keyup')
function handleLiveSearch() {
    const searchTerm = $('#searchInput').val().trim().toLowerCase();
    const statusFilter = $('#statusFilter').val();
    
    // Show/hide table rows using .toggle()
    $('#appointmentsTableBody tr').each(function() {
        const $row = $(this);
        const rowId = $row.data('record-id');
        
        // Skip empty state rows
        if (!rowId) {
            return;
        }
        
        // Get row text content for search
        const clientName = $row.find('td').eq(1).text().toLowerCase(); // Client name column
        const email = $row.data('email') || ''; // We'll need to store email in data attribute
        const phone = $row.find('td').eq(2).text().toLowerCase(); // Phone column
        const status = $row.find('.badge').text().toLowerCase(); // Status from badge
        
        // Check search match (clientName, email, phone)
        const searchMatch = searchTerm === '' || 
                           clientName.includes(searchTerm) || 
                           email.toLowerCase().includes(searchTerm) ||
                           phone.includes(searchTerm);
        
        // Check status filter match
        const statusMatch = statusFilter === '' || status === statusFilter.toLowerCase();
        
        // Toggle row visibility
        $row.toggle(searchMatch && statusMatch);
    });
    
    // Update statistics with visible records
    updateLiveStats();
    
    // Show/hide empty state message
    const visibleRows = $('#appointmentsTableBody tr:visible').length;
    const emptyRow = $('#appointmentsTableBody tr[data-record-id=""]');
    
    if (visibleRows === 0 || (visibleRows === 1 && emptyRow.is(':visible'))) {
        // Remove existing empty message and add new one
        emptyRow.remove();
        $('#appointmentsTableBody').append(`
            <tr>
                <td colspan="7" class="text-center text-muted py-4">
                    <i class="bi bi-search fs-2 d-block mb-2"></i>
                    No appointments match your search criteria.
                </td>
            </tr>
        `);
    } else {
        // Remove empty message if we have visible rows
        $('#appointmentsTableBody tr:not([data-record-id])').remove();
    }
}

// Live status filter handler using jQuery .on('change')
function handleLiveFilter() {
    const searchTerm = $('#searchInput').val().trim().toLowerCase();
    const statusFilter = $('#statusFilter').val();
    
    // Show/hide table rows using .toggle()
    $('#appointmentsTableBody tr').each(function() {
        const $row = $(this);
        const rowId = $row.data('record-id');
        
        // Skip empty state rows
        if (!rowId) {
            return;
        }
        
        // Get row content for filtering
        const clientName = $row.find('td').eq(1).text().toLowerCase();
        const email = $row.data('email') || '';
        const phone = $row.find('td').eq(2).text().toLowerCase();
        const status = $row.find('.badge').text().toLowerCase();
        
        // Check search match
        const searchMatch = searchTerm === '' || 
                           clientName.includes(searchTerm) || 
                           email.toLowerCase().includes(searchTerm) ||
                           phone.includes(searchTerm);
        
        // Check status filter match
        const statusMatch = statusFilter === '' || status === statusFilter.toLowerCase();
        
        // Toggle row visibility
        $row.toggle(searchMatch && statusMatch);
    });
    
    // Update statistics with filtered results
    updateLiveStats();
    
    // Handle empty state
    const visibleRows = $('#appointmentsTableBody tr:visible').length;
    const emptyRow = $('#appointmentsTableBody tr[data-record-id=""]');
    
    if (visibleRows === 0 || (visibleRows === 1 && emptyRow.is(':visible'))) {
        emptyRow.remove();
        $('#appointmentsTableBody').append(`
            <tr>
                <td colspan="7" class="text-center text-muted py-4">
                    <i class="bi bi-funnel fs-2 d-block mb-2"></i>
                    No appointments match your filter criteria.
                </td>
            </tr>
        `);
    } else {
        $('#appointmentsTableBody tr:not([data-record-id])').remove();
    }
}

// Render filtered table results (keeping for backwards compatibility)
function renderFilteredTable(records) {
    // This function is now replaced by live search/filter
    // But keeping it for any remaining references
    renderAppointmentsTable();
}

// Clear search and filter
function clearFilters() {
    $('#searchInput').val('');
    $('#statusFilter').val('');
    
    // Show all rows
    $('#appointmentsTableBody tr[data-record-id]').show();
    
    // Remove any empty state messages
    $('#appointmentsTableBody tr:not([data-record-id])').remove();
    
    // Update stats to show all records
    updateLiveStats();
}

// Update live statistics based on currently visible rows
function updateLiveStats() {
    computeAndRenderStats();
}

// Compute 3 required stats and render them dynamically
function computeAndRenderStats() {
    const allRecords = loadRecords();
    
    // Get visible records (for live filtering) or all records (for initial load)
    const visibleRows = $('#appointmentsTableBody tr[data-record-id]:visible');
    let visibleRecords = [];
    
    if (visibleRows.length > 0) {
        // Extract records from visible rows
        visibleRows.each(function() {
            const recordId = $(this).data('record-id');
            const record = allRecords.find(r => r.id === recordId);
            if (record) {
                visibleRecords.push(record);
            }
        });
    } else {
        // Use all records if no filtering is active
        visibleRecords = allRecords;
    }
    
    // Stat 1: Total records
    const totalRecords = visibleRecords.length;
    
    // Stat 2: Counts by status
    const statusCounts = {
        pending: 0,
        confirmed: 0,
        completed: 0,
        cancelled: 0
    };
    
    visibleRecords.forEach(record => {
        if (statusCounts.hasOwnProperty(record.status)) {
            statusCounts[record.status]++;
        }
    });
    
    // Stat 3: Upcoming appointments (appointmentDate after today)
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Start of today
    
    const upcomingAppointments = visibleRecords.filter(record => {
        const appointmentDate = new Date(record.appointmentDate);
        return appointmentDate >= today;
    }).length;
    
    // Render stats dynamically using jQuery
    renderDynamicStats(totalRecords, statusCounts, upcomingAppointments);
    
    // Also update the main dashboard stats
    updateMainDashboardStats(allRecords);
}

// Render the computed stats dynamically
function renderDynamicStats(totalRecords, statusCounts, upcomingAppointments) {
    // Update main stat cards with live data
    $('.stat-card').eq(0).find('.stat-number').text(upcomingAppointments);
    $('.stat-card').eq(0).find('.card-text').text('Upcoming Appointments');
    
    $('.stat-card').eq(1).find('.stat-number').text(statusCounts.pending);
    $('.stat-card').eq(1).find('.card-text').text('Pending Appointments');
    
    $('.stat-card').eq(2).find('.stat-number').text(totalRecords);
    $('.stat-card').eq(2).find('.card-text').text('Total Records');
    
    // Log detailed stats for debugging
    console.log('Live Stats Updated:', {
        total: totalRecords,
        statusCounts: statusCounts,
        upcoming: upcomingAppointments
    });
}

// Reset appointment modal
function resetAppointmentModal() {
    currentEditingId = null;
    $('#appointmentForm')[0].reset();
    $('#appointmentForm').removeClass('was-validated');
    $('.is-invalid').removeClass('is-invalid');
    $('.is-valid').removeClass('is-valid');
}

// Update dashboard statistics using jQuery (main dashboard stats, not live filtering)
function updateMainDashboardStats(records) {
    const today = new Date().toISOString().split('T')[0];
    
    // Count today's appointments
    const todayAppointments = records.filter(record => record.appointmentDate === today).length;
    
    // Calculate monthly revenue (current month)
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    const monthlyRevenue = records
        .filter(record => {
            const recordDate = new Date(record.createdAt);
            return recordDate.getMonth() === currentMonth && 
                   recordDate.getFullYear() === currentYear &&
                   record.status === 'completed';
        })
        .reduce((total, record) => total + (record.price || 0), 0);
    
    // Count pending appointments as "unread messages"
    const pendingCount = records.filter(record => record.status === 'pending').length;
    
    // Only update if not currently showing live filtered stats
    const currentFirstCardText = $('.stat-card').eq(0).find('.card-text').text();
    if (currentFirstCardText.includes('Today') || currentFirstCardText === '') {
        $('.stat-card').eq(0).find('.stat-number').text(todayAppointments);
        $('.stat-card').eq(0).find('.card-text').text('Today\'s Appointments');
        
        $('.stat-card').eq(1).find('.stat-number').text(pendingCount);
        $('.stat-card').eq(1).find('.card-text').text('Unread Messages');
        
        $('.stat-card').eq(2).find('.stat-number').text(formatCurrency(monthlyRevenue));
        $('.stat-card').eq(2).find('.card-text').text('Monthly Revenue');
    }
}

// Legacy function for backward compatibility
function updateDashboardStats() {
    const records = loadRecords();
    updateMainDashboardStats(records);
}

// ===== CSV EXPORT FUNCTIONALITY =====

// Export current records to CSV format
function exportRecordsToCSV() {
    try {
        const records = loadRecords();
        
        if (records.length === 0) {
            showBootstrapAlert('No records to export.', 'warning', 'exportAlert');
            return;
        }
        
        // Generate CSV content with header row matching record fields
        const csvContent = generateCSVContent(records);
        
        // Create and trigger downloadable CSV file
        downloadCSVFile(csvContent, `beauty-salon-appointments-${getCurrentDateString()}.csv`);
        
        // Show CSV content in textarea modal
        showCSVInTextarea(csvContent);
        
        // Show Bootstrap success alert with record count
        showBootstrapAlert(`Exported ${records.length} records successfully!`, 'success', 'exportAlert');
        
        console.log(`CSV Export: ${records.length} records exported`);
        
    } catch (error) {
        console.error('Error exporting CSV:', error);
        showBootstrapAlert('Failed to export CSV. Please try again.', 'danger', 'exportAlert');
    }
}

// Generate CSV content with proper escaping and formatting
function generateCSVContent(records) {
    // Define CSV header row matching record fields
    const headers = [
        'id',
        'clientName', 
        'phone',
        'email',
        'serviceType',
        'appointmentDate',
        'createdAt',
        'status',
        'price',
        'notes'
    ];
    
    // Create header row
    const headerRow = headers.map(header => escapeCSVField(header)).join(',');
    
    // Create data rows
    const dataRows = records.map(record => {
        return headers.map(header => {
            let value = record[header] || '';
            
            // Format specific fields
            if (header === 'price') {
                value = parseFloat(value || 0).toFixed(2);
            } else if (header === 'createdAt' || header === 'appointmentDate') {
                value = value ? new Date(value).toISOString() : '';
            }
            
            return escapeCSVField(String(value));
        }).join(',');
    });
    
    // Combine header and data rows
    return [headerRow, ...dataRows].join('\n');
}

// Escape CSV field values (handle commas, quotes, newlines)
function escapeCSVField(field) {
    // Convert to string and handle null/undefined
    const str = String(field || '');
    
    // If field contains comma, quote, or newline, wrap in quotes and escape quotes
    if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
        return '"' + str.replace(/"/g, '""') + '"';
    }
    
    return str;
}

// Create and trigger download of CSV file
function downloadCSVFile(csvContent, filename) {
    // Create blob with CSV content
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    
    // Create download link
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    
    // Trigger download
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Cleanup
    URL.revokeObjectURL(url);
}

// Show CSV content in a textarea modal
function showCSVInTextarea(csvContent) {
    // Create or update CSV display modal
    let csvModal = $('#csvDisplayModal');
    
    if (csvModal.length === 0) {
        // Create modal if it doesn't exist
        const modalHTML = `
            <div class="modal fade" id="csvDisplayModal" tabindex="-1">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">
                                <i class="bi bi-file-earmark-text me-2"></i>
                                Exported CSV Content
                            </h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <div class="mb-3">
                                <label for="csvContentTextarea" class="form-label">CSV Data:</label>
                                <textarea class="form-control" id="csvContentTextarea" 
                                         rows="12" readonly style="font-family: monospace; font-size: 0.875rem;"></textarea>
                            </div>
                            <div class="d-flex justify-content-between align-items-center">
                                <small class="text-muted">
                                    <i class="bi bi-info-circle me-1"></i>
                                    Copy the above text or use the downloaded file.
                                </small>
                                <button type="button" class="btn btn-outline-primary btn-sm" id="copyCSVBtn">
                                    <i class="bi bi-clipboard me-1"></i>Copy to Clipboard
                                </button>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        // Add modal to page
        $('body').append(modalHTML);
        
        // Add copy functionality
        $('#copyCSVBtn').on('click', function() {
            const textarea = document.getElementById('csvContentTextarea');
            textarea.select();
            textarea.setSelectionRange(0, 99999); // For mobile devices
            
            try {
                document.execCommand('copy');
                $(this).html('<i class="bi bi-check me-1"></i>Copied!');
                setTimeout(() => {
                    $(this).html('<i class="bi bi-clipboard me-1"></i>Copy to Clipboard');
                }, 2000);
            } catch (err) {
                console.error('Failed to copy CSV content:', err);
            }
        });
        
        csvModal = $('#csvDisplayModal');
    }
    
    // Update textarea content
    $('#csvContentTextarea').val(csvContent);
    
    // Show modal
    csvModal.modal('show');
}

// Get current date string for filename
function getCurrentDateString() {
    const now = new Date();
    return now.getFullYear() + 
           '-' + String(now.getMonth() + 1).padStart(2, '0') + 
           '-' + String(now.getDate()).padStart(2, '0') + 
           '_' + String(now.getHours()).padStart(2, '0') + 
           '-' + String(now.getMinutes()).padStart(2, '0');
}

// Enhanced Bootstrap alert with custom container
function showBootstrapAlert(message, type = 'success', containerId = 'alertContainer') {
    // Create or find alert container
    let alertContainer = $(`#${containerId}`);
    
    if (alertContainer.length === 0) {
        // Create alert container if it doesn't exist
        const containerHTML = `<div id="${containerId}" class="mb-3"></div>`;
        $('.container-fluid').first().prepend(containerHTML);
        alertContainer = $(`#${containerId}`);
    }
    
    // Create Bootstrap alert HTML
    const alertHTML = `
        <div class="alert alert-${type} alert-dismissible fade show" role="alert">
            <strong>${type === 'success' ? 'Success!' : type === 'warning' ? 'Warning!' : 'Error!'}</strong> ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
        </div>
    `;
    
    // Clear existing alerts and show new one
    alertContainer.html(alertHTML);
    
    // Auto-hide success alerts after 5 seconds
    if (type === 'success') {
        setTimeout(() => {
            alertContainer.find('.alert').alert('close');
        }, 5000);
    }
    
    // Scroll to alert
    alertContainer[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
}

// ===== CSV IMPORT FUNCTIONALITY =====

// Show import CSV modal with textarea and file input options
function showImportCSVModal() {
    // Create or show CSV import modal
    let importModal = $('#csvImportModal');
    
    if (importModal.length === 0) {
        // Create modal if it doesn't exist
        const modalHTML = `
            <div class="modal fade" id="csvImportModal" tabindex="-1">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">
                                <i class="bi bi-upload me-2"></i>
                                Import CSV Data
                            </h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <div class="row g-3">
                                <div class="col-12">
                                    <h6>Option 1: Upload CSV File</h6>
                                    <div class="input-group">
                                        <input type="file" class="form-control" id="csvFileInputModal" accept=".csv">
                                        <button class="btn btn-outline-secondary" type="button" id="uploadCsvFileBtn">
                                            <i class="bi bi-upload"></i> Load File
                                        </button>
                                    </div>
                                    <small class="form-text text-muted">Select a CSV file from your computer.</small>
                                </div>
                                <div class="col-12">
                                    <div class="text-center my-2">
                                        <span class="badge bg-secondary">OR</span>
                                    </div>
                                </div>
                                <div class="col-12">
                                    <h6>Option 2: Paste CSV Data</h6>
                                    <label for="csvImportTextarea" class="form-label">CSV Content:</label>
                                    <textarea class="form-control" id="csvImportTextarea" 
                                             rows="10" style="font-family: monospace; font-size: 0.875rem;"
                                             placeholder="Paste your CSV data here...&#10;&#10;Example:&#10;id,clientName,phone,email,serviceType,appointmentDate,createdAt,status,price,notes&#10;1,John Doe,(555)123-4567,john@email.com,haircut-styling,2025-12-30,2025-12-28T10:00:00Z,confirmed,75.00,Regular client"></textarea>
                                    <small class="form-text text-muted">
                                        Expected columns: id, clientName, phone, email, serviceType, appointmentDate, createdAt, status, price, notes
                                    </small>
                                </div>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                            <button type="button" class="btn btn-success" id="processImportBtn">
                                <i class="bi bi-check-circle me-1"></i>Import Records
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        // Add modal to page
        $('body').append(modalHTML);
        
        // Add event handlers
        $('#uploadCsvFileBtn').on('click', function() {
            const fileInput = document.getElementById('csvFileInputModal');
            handleModalFileImport(fileInput);
        });
        
        $('#processImportBtn').on('click', function() {
            const csvContent = $('#csvImportTextarea').val().trim();
            if (csvContent) {
                processCSVImport(csvContent);
            } else {
                showBootstrapAlert('Please provide CSV data to import.', 'warning', 'importAlert');
            }
        });
        
        importModal = $('#csvImportModal');
    }
    
    // Clear previous content
    $('#csvImportTextarea').val('');
    $('#csvFileInputModal').val('');
    
    // Show modal
    importModal.modal('show');
}

// Handle file import from modal file input
function handleModalFileImport(fileInput) {
    const file = fileInput.files[0];
    
    if (!file) {
        showBootstrapAlert('Please select a CSV file.', 'warning', 'importAlert');
        return;
    }
    
    if (!file.name.toLowerCase().endsWith('.csv')) {
        showBootstrapAlert('Please select a valid CSV file.', 'warning', 'importAlert');
        return;
    }
    
    const reader = new FileReader();
    
    reader.onload = function(e) {
        const csvContent = e.target.result;
        $('#csvImportTextarea').val(csvContent);
    };
    
    reader.onerror = function() {
        showBootstrapAlert('Error reading file. Please try again.', 'danger', 'importAlert');
    };
    
    reader.readAsText(file);
}

// Handle file import from dashboard file input (for legacy support)
function handleFileImport(fileInput) {
    const file = fileInput.files[0];
    
    if (!file) return;
    
    if (!file.name.toLowerCase().endsWith('.csv')) {
        showBootstrapAlert('Please select a valid CSV file.', 'warning', 'importAlert');
        return;
    }
    
    const reader = new FileReader();
    
    reader.onload = function(e) {
        const csvContent = e.target.result;
        processCSVImport(csvContent);
    };
    
    reader.onerror = function() {
        showBootstrapAlert('Error reading file. Please try again.', 'danger', 'importAlert');
    };
    
    reader.readAsText(file);
}

// Process CSV import with validation and error handling
function processCSVImport(csvContent) {
    try {
        if (!csvContent || csvContent.trim() === '') {
            showBootstrapAlert('CSV content is empty. Please provide valid CSV data.', 'warning', 'importAlert');
            return;
        }
        
        // Parse CSV content
        const { validRecords, invalidCount, errors } = parseAndValidateCSV(csvContent);
        
        if (validRecords.length === 0 && invalidCount > 0) {
            showBootstrapAlert(`No valid records found. Skipped ${invalidCount} invalid rows. Please check your CSV format.`, 'warning', 'importAlert');
            return;
        }
        
        if (validRecords.length === 0) {
            showBootstrapAlert('No records found in CSV. Please check your CSV content.', 'warning', 'importAlert');
            return;
        }
        
        // Get existing records and append new ones (do NOT replace)
        const existingRecords = loadRecords();
        const updatedRecords = [...existingRecords, ...validRecords];
        
        // Save updated records to localStorage
        if (saveRecords(updatedRecords)) {
            // Close import modal
            $('#csvImportModal').modal('hide');
            
            // Refresh table and stats
            renderAppointmentsTable();
            
            // Show clear summary alert
            const successMessage = `Imported ${validRecords.length} records${invalidCount > 0 ? `, skipped ${invalidCount} invalid rows` : ''}. Appended to existing bookings.`;
            showBootstrapAlert(successMessage, 'success', 'importAlert');
            
            console.log('CSV Import Summary:', {
                imported: validRecords.length,
                skipped: invalidCount,
                totalRecords: updatedRecords.length
            });
            
        } else {
            showBootstrapAlert('Failed to save imported records. Please try again.', 'danger', 'importAlert');
        }
        
    } catch (error) {
        console.error('CSV Import Error:', error);
        showBootstrapAlert('Failed to process CSV data. Please check the format and try again.', 'danger', 'importAlert');
    }
}

// Parse and validate CSV content
function parseAndValidateCSV(csvContent) {
    const lines = csvContent.split('\n').filter(line => line.trim() !== '');
    
    if (lines.length < 2) {
        throw new Error('CSV must contain at least a header row and one data row');
    }
    
    // Parse header row
    const headerRow = lines[0];
    const headers = parseCSVRow(headerRow);
    
    // Expected columns
    const expectedFields = ['id', 'clientName', 'phone', 'email', 'serviceType', 'appointmentDate', 'createdAt', 'status', 'price', 'notes'];
    
    // Create column mapping (case-insensitive)
    const columnMapping = {};
    expectedFields.forEach(field => {
        const headerIndex = headers.findIndex(header => 
            header.toLowerCase().trim() === field.toLowerCase()
        );
        if (headerIndex !== -1) {
            columnMapping[field] = headerIndex;
        }
    });
    
    const validRecords = [];
    const errors = [];
    let invalidCount = 0;
    
    // Process data rows
    for (let i = 1; i < lines.length; i++) {
        try {
            const row = parseCSVRow(lines[i]);
            const record = validateAndCreateRecord(row, columnMapping, i + 1);
            
            if (record) {
                validRecords.push(record);
            } else {
                invalidCount++;
            }
        } catch (error) {
            invalidCount++;
            errors.push(`Row ${i + 1}: ${error.message}`);
        }
    }
    
    return {
        validRecords,
        invalidCount,
        errors
    };
}

// Parse a CSV row handling quoted fields and commas
function parseCSVRow(row) {
    const fields = [];
    let current = '';
    let inQuotes = false;
    
    for (let i = 0; i < row.length; i++) {
        const char = row[i];
        const nextChar = row[i + 1];
        
        if (char === '"') {
            if (inQuotes && nextChar === '"') {
                // Escaped quote
                current += '"';
                i++; // Skip next quote
            } else {
                // Start or end quote
                inQuotes = !inQuotes;
            }
        } else if (char === ',' && !inQuotes) {
            // Field separator
            fields.push(current.trim());
            current = '';
        } else {
            current += char;
        }
    }
    
    // Add last field
    fields.push(current.trim());
    
    return fields;
}

// Validate and create appointment record from CSV row
function validateAndCreateRecord(row, columnMapping, rowNumber) {
    // Extract values using column mapping
    const getValue = (field) => {
        const index = columnMapping[field];
        return index !== undefined ? (row[index] || '').trim() : '';
    };
    
    // Get field values
    const clientName = getValue('clientName');
    const phone = getValue('phone');
    const email = getValue('email');
    const serviceType = getValue('serviceType');
    const appointmentDate = getValue('appointmentDate');
    const status = getValue('status') || 'pending';
    const price = getValue('price');
    const notes = getValue('notes') || '';
    
    // Validation rules (matching form validation)
    const errors = [];
    
    // Required field validation
    if (!clientName || clientName.length < 2) {
        errors.push('Client name must be at least 2 characters');
    }
    
    if (!email || !isValidEmail(email)) {
        errors.push('Valid email address required');
    }
    
    if (!phone || phone.replace(/\D/g, '').length < 10) {
        errors.push('Valid phone number required (at least 10 digits)');
    }
    
    if (!appointmentDate || !isValidDate(appointmentDate)) {
        errors.push('Valid appointment date required (YYYY-MM-DD format)');
    }
    
    if (!serviceType || !isValidServiceType(serviceType)) {
        errors.push('Valid service type required');
    }
    
    if (!['pending', 'confirmed', 'completed', 'cancelled'].includes(status.toLowerCase())) {
        errors.push('Status must be: pending, confirmed, completed, or cancelled');
    }
    
    // If validation fails, return null
    if (errors.length > 0) {
        console.warn(`Row ${rowNumber} validation errors:`, errors);
        return null;
    }
    
    // Create valid record
    const record = {
        id: getValue('id') || generateId(), // Use provided ID or generate new one
        clientName: clientName,
        phone: phone,
        email: email,
        serviceType: serviceType.toLowerCase().replace(/\s+/g, '-'),
        appointmentDate: appointmentDate,
        createdAt: getValue('createdAt') || new Date().toISOString(),
        status: status.toLowerCase(),
        price: parseFloat(price) || getServicePrice(serviceType),
        notes: notes
    };
    
    return record;
}

// Validate email format
function isValidEmail(email) {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailPattern.test(email);
}

// Validate date format
function isValidDate(dateString) {
    try {
        const date = new Date(dateString);
        return !isNaN(date.getTime()) && dateString.match(/^\d{4}-\d{2}-\d{2}$/);
    } catch (error) {
        return false;
    }
}

// Validate service type
function isValidServiceType(serviceType) {
    const validServices = [
        'haircut-styling', 'haircut & styling', 'haircut',
        'hair-color', 'hair coloring', 'hair color',
        'facial-treatment', 'facial treatment', 'facial',
        'anti-aging', 'anti-aging treatment',
        'bridal-makeup', 'bridal makeup',
        'event-makeup', 'event makeup',
        'eyebrow-services', 'eyebrow services', 'eyebrow'
    ];
    
    return validServices.some(service => 
        service.toLowerCase() === serviceType.toLowerCase().trim()
    );
}

// Show success message
function showSuccessMessage(message) {
    // You could implement a toast notification here
    console.log('Success:', message);
    // For now, just use a simple alert
    alert(message);
}

// Show error message
function showErrorMessage(message) {
    console.error('Error:', message);
    alert(message);
}

// Debounce function for search input
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Initialize dashboard functionality
function initializeDashboard() {
    initializeLogoutButton();
    initializeActionButtons();
    initializeCRUDHandlers();
    loadDashboardData();
    
    // Load and render appointment records
    renderAppointmentsTable();
    
    // Initialize search and filter functionality
    initializeSearchAndFilters();
    
    console.log('Dashboard initialized successfully');
}

// Initialize logout functionality
function initializeLogoutButton() {
    const logoutLink = document.getElementById('logout-link');
    
    if (logoutLink) {
        logoutLink.addEventListener('click', handleLogout);
    }
}

// Handle logout
function handleLogout(event) {
    event.preventDefault();
    
    // Clear authentication data
    localStorage.removeItem('adminLoggedIn');
    localStorage.removeItem('adminLoginTime');
    
    // Show logout message
    alert('You have been logged out successfully.');
    
    // Redirect to login page
    window.location.href = 'admin-login.html';
}

// Initialize action buttons
function initializeActionButtons() {
    const actionButtons = document.querySelectorAll('.action-btn');
    
    actionButtons.forEach(button => {
        button.addEventListener('click', handleActionButtonClick);
    });
}

// Handle action button clicks
function handleActionButtonClick(event) {
    const buttonId = event.target.id;
    
    switch(buttonId) {
        case 'manage-appointments':
            handleAppointmentsAction();
            break;
        case 'view-messages':
            handleMessagesAction();
            break;
        case 'update-gallery':
            handleGalleryAction();
            break;
        case 'manage-testimonials':
            handleTestimonialsAction();
            break;
        case 'view-analytics':
            handleAnalyticsAction();
            break;
        default:
            console.log('Unknown action:', buttonId);
    }
}

// Handle appointments management
function handleAppointmentsAction() {
    alert('Appointments management feature will be implemented here.\n\nFeatures to include:\n- View scheduled appointments\n- Add new appointments\n- Edit existing appointments\n- Cancel appointments\n- Send reminders');
}

// Handle messages viewing
function handleMessagesAction() {
    alert('Messages viewing feature will be implemented here.\n\nFeatures to include:\n- View contact form submissions\n- Reply to messages\n- Mark messages as read\n- Delete messages\n- Export messages');
}

// Handle gallery updates
function handleGalleryAction() {
    alert('Gallery management feature will be implemented here.\n\nFeatures to include:\n- Upload new images\n- Organize images by category\n- Edit image descriptions\n- Delete images\n- Set featured images');
}

// Handle testimonials management
function handleTestimonialsAction() {
    alert('Testimonials management feature will be implemented here.\n\nFeatures to include:\n- View submitted testimonials\n- Approve/reject testimonials\n- Edit testimonial content\n- Feature testimonials\n- Delete testimonials');
}

// Handle analytics viewing
function handleAnalyticsAction() {
    alert('Analytics dashboard will be implemented here.\n\nFeatures to include:\n- Website visitor statistics\n- Popular services\n- Revenue reports\n- Customer demographics\n- Booking trends');
}

// Load dashboard data (simulation)
async function loadDashboardData() {
    try {
        // Simulate loading data
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Update dashboard widgets with mock data
        updateDashboardWidgets();
        
        console.log('Dashboard data loaded successfully');
    } catch (error) {
        console.error('Error loading dashboard data:', error);
    }
}

// Update dashboard widgets with fresh data
function updateDashboardWidgets() {
    // This function would typically fetch real data from an API
    // For now, we'll use the static data already in the HTML
    
    // You could update the numbers here dynamically:
    // document.querySelector('.widget:nth-child(1) .widget-number').textContent = '15';
    // document.querySelector('.widget:nth-child(2) .widget-number').textContent = '3';
    // document.querySelector('.widget:nth-child(3) .widget-number').textContent = '$5,120';
    
    console.log('Dashboard widgets updated');
}

// Utility function to format currency
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}

// Utility function to format date
function formatDate(date) {
    return new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    }).format(new Date(date));
}

// Initialize search and filter functionality
function initializeSearchAndFilters() {
    const searchInput = document.getElementById('searchInput');
    const statusFilter = document.getElementById('statusFilter');
    const clearFiltersBtn = document.getElementById('clearFilters');
    
    if (searchInput) {
        searchInput.addEventListener('keyup', filterAppointments);
    }
    
    if (statusFilter) {
        statusFilter.addEventListener('change', filterAppointments);
    }
    
    if (clearFiltersBtn) {
        clearFiltersBtn.addEventListener('click', function(e) {
            e.preventDefault();
            if (searchInput) searchInput.value = '';
            if (statusFilter) statusFilter.value = '';
            filterAppointments();
        });
    }
}

// Filter appointments based on search and status
function filterAppointments() {
    const searchInput = document.getElementById('searchInput');
    const statusFilter = document.getElementById('statusFilter');
    const tableBody = document.getElementById('appointmentsTableBody');
    const rows = tableBody.querySelectorAll('tbody tr');
    
    const searchTerm = searchInput ? searchInput.value.toLowerCase() : '';
    const selectedStatus = statusFilter ? statusFilter.value : '';
    
    let visibleCount = 0;
    
    rows.forEach(row => {
        const clientName = row.querySelector('td:nth-child(2)') ? row.querySelector('td:nth-child(2)').textContent.toLowerCase() : '';
        const phone = row.querySelector('td:nth-child(3)') ? row.querySelector('td:nth-child(3)').textContent.toLowerCase() : '';
        const service = row.querySelector('td:nth-child(4)') ? row.querySelector('td:nth-child(4)').textContent.toLowerCase() : '';
        const status = row.getAttribute('data-status') || '';
        
        // Check if row matches search criteria
        const matchesSearch = searchTerm === '' || 
                             clientName.includes(searchTerm) || 
                             phone.includes(searchTerm) || 
                             service.includes(searchTerm);
        
        // Check if row matches status filter
        const matchesStatus = selectedStatus === '' || status === selectedStatus;
        
        // Show or hide row
        if (matchesSearch && matchesStatus) {
            row.style.display = '';
            visibleCount++;
        } else {
            row.style.display = 'none';
        }
    });
    
    // Show "no results" message if no appointments match
    if (visibleCount === 0 && rows.length > 0) {
        const noResultsRow = `
            <tr>
                <td colspan="7" class="text-center text-muted py-4">
                    <i class="bi bi-search fs-2 d-block mb-2"></i>
                    No appointments match your filters.
                </td>
            </tr>
        `;
        tableBody.innerHTML = noResultsRow;
    }
}

// Add CSS for shake animation
const style = document.createElement('style');
style.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-5px); }
        75% { transform: translateX(5px); }
    }
`;
document.head.appendChild(style);