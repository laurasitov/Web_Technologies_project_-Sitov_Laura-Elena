// Lumière Beauty Main JavaScript

// DOM Content Loaded Event
document.addEventListener('DOMContentLoaded', function() {
    console.log('Lumière Beauty website loaded successfully!');
    
    // Initialize page-specific functionality
    initializeNavigation();
    // Only attempt to fetch testimonials when served over HTTP/HTTPS
    if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
        loadTestimonials();
    } else {
        console.info('Skipping testimonials fetch on non-HTTP protocol (', window.location.protocol, ').');
    }
    initializeContactForm();
    initializeBookingForm();
    initializePricingExpand();
    
    // Initialize gallery carousel if on gallery page
    if (window.location.pathname.includes('gallery.html')) {
        initializeCarousel();
    }
});

// Navigation functionality
function initializeNavigation() {
    const navLinks = document.querySelectorAll('.nav-links a');
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    
    // Set active navigation link
    navLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (href === currentPage || (currentPage === '' && href === 'index.html')) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
}

// Load testimonials from JSON file using jQuery
function loadTestimonials() {
    const testimonialsContainer = document.getElementById('testimonials-container');
    
    if (!testimonialsContainer) return;
    
    // Show loading message
    testimonialsContainer.innerHTML = '<div class="testimonials-loading">Loading testimonials...</div>';
    
    // Try jQuery $.getJSON if available, otherwise fall back to fetch
    function handleLoadedTestimonials(testimonials) {
        if (testimonials && Array.isArray(testimonials) && testimonials.length > 0) {
            renderTestimonialCards(testimonials);
        } else {
            showTestimonialsMessage('No testimonials available at the moment.', 'info');
        }
    }

    function handleLoadError(err) {
        console.error('Error loading testimonials:', err);
        showTestimonialsMessage('Unable to load testimonials. Try running a local server or refreshing the page.', 'error');
    }

    if (typeof $ !== 'undefined' && typeof $.getJSON === 'function') {
        $.getJSON('data/testimonials.json')
            .done(function(testimonials) {
                handleLoadedTestimonials(testimonials);
            })
            .fail(function(jqXHR, textStatus, errorThrown) {
                // Try fetch as a fallback if jQuery request fails
                console.warn('jQuery getJSON failed, falling back to fetch:', textStatus, errorThrown);
                fetch('data/testimonials.json')
                    .then(response => {
                        if (!response.ok) throw new Error(response.status + ' ' + response.statusText);
                        return response.json();
                    })
                    .then(handleLoadedTestimonials)
                    .catch(handleLoadError);
            });
    } else {
        // No jQuery available — use fetch
        fetch('data/testimonials.json')
            .then(response => {
                if (!response.ok) throw new Error(response.status + ' ' + response.statusText);
                return response.json();
            })
            .then(handleLoadedTestimonials)
            .catch(handleLoadError);
    }
}

// Render testimonial cards using improved HTML structure
function renderTestimonialCards(testimonials) {
    const testimonialsContainer = document.getElementById('testimonials-container');
    
    // Filter only approved testimonials and create card HTML
    const approvedTestimonials = testimonials.filter(testimonial => testimonial.approved);
    
    const testimonialsHTML = approvedTestimonials.map(testimonial => `
        <div class="testimonial-card">
            <div class="testimonial-content">
                <div class="testimonial-quote">"${escapeHtml(testimonial.text)}"</div>
                <div class="testimonial-rating">
                    ${generateStarRating(testimonial.rating)}
                </div>
            </div>
            <div class="testimonial-footer">
                <div class="testimonial-author">
                    <strong class="author-name">${escapeHtml(testimonial.name)}</strong>
                    <span class="author-service">${escapeHtml(testimonial.service)}</span>
                </div>
                <div class="testimonial-date">${formatTestimonialDate(testimonial.date)}</div>
            </div>
        </div>
    `).join('');
    
    // Update container content — prefer jQuery fade if available, fallback to direct DOM update
    if (typeof $ !== 'undefined' && typeof $(testimonialsContainer).fadeOut === 'function') {
        $(testimonialsContainer).fadeOut(200, function() {
            $(this).html(`<div class="testimonials-grid">${testimonialsHTML}</div>`).fadeIn(400);
        });
    } else {
        testimonialsContainer.innerHTML = `<div class="testimonials-grid">${testimonialsHTML}</div>`;
    }
}

// Show testimonials message (loading, error, or info)
function showTestimonialsMessage(message, type = 'info') {
    const testimonialsContainer = document.getElementById('testimonials-container');
    const messageClass = type === 'error' ? 'testimonials-error' : 'testimonials-info';
    
    // Update content — prefer jQuery fade if available, fallback to direct DOM update
    if (typeof $ !== 'undefined' && typeof $(testimonialsContainer).fadeOut === 'function') {
        $(testimonialsContainer).fadeOut(200, function() {
            $(this).html(`<div class="${messageClass}">${message}</div>`).fadeIn(400);
        });
    } else {
        testimonialsContainer.innerHTML = `<div class="${messageClass}">${message}</div>`;
    }
}

// Generate star rating HTML
function generateStarRating(rating) {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;
    const emptyStars = 5 - Math.ceil(rating);
    
    let starsHTML = '';
    
    // Full stars
    for (let i = 0; i < fullStars; i++) {
        starsHTML += '<span class="star star-full">★</span>';
    }
    
    // Half star
    if (hasHalfStar) {
        starsHTML += '<span class="star star-half">☆</span>';
    }
    
    // Empty stars
    for (let i = 0; i < emptyStars; i++) {
        starsHTML += '<span class="star star-empty">☆</span>';
    }
    
    return `<div class="rating-stars">${starsHTML}</div>`;
}

// Format testimonial date
function formatTestimonialDate(dateString) {
    try {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric' 
        });
    } catch (error) {
        return '';
    }
}

// Escape HTML to prevent XSS attacks
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Contact form functionality
function initializeContactForm() {
    const contactForm = document.getElementById('contact-form');
    
    if (!contactForm) return;
    
    contactForm.addEventListener('submit', handleContactFormSubmission);
}

// Handle contact form submission
function handleContactFormSubmission(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const formObject = Object.fromEntries(formData);
    
    // Validate form data
    if (validateContactForm(formObject)) {
        // Simulate form submission
        submitContactForm(formObject);
    }
}

// Validate contact form
function validateContactForm(data) {
    const errors = [];
    
    if (!data.name || data.name.trim().length < 2) {
        errors.push('Name must be at least 2 characters long');
    }
    
    if (!data.email || !isValidEmail(data.email)) {
        errors.push('Please enter a valid email address');
    }
    
    if (!data.message || data.message.trim().length < 10) {
        errors.push('Message must be at least 10 characters long');
    }
    
    if (errors.length > 0) {
        showFormErrors(errors);
        return false;
    }
    
    return true;
}

// Email validation
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Show form errors
function showFormErrors(errors) {
    const errorHTML = errors.map(error => `<p>${error}</p>`).join('');
    
    // Remove existing error messages
    const existingErrors = document.querySelector('.form-errors');
    if (existingErrors) {
        existingErrors.remove();
    }
    
    // Create and show new error messages
    const errorDiv = document.createElement('div');
    errorDiv.className = 'form-errors error-message';
    errorDiv.innerHTML = errorHTML;
    
    const form = document.getElementById('contact-form');
    form.insertBefore(errorDiv, form.firstChild);
    
    // Scroll to errors
    errorDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

// Submit contact form (simulation)
async function submitContactForm(data) {
    try {
        // Show loading state
        const submitButton = document.querySelector('#contact-form button[type="submit"]');
        const originalText = submitButton.textContent;
        submitButton.textContent = 'Sending...';
        submitButton.disabled = true;
        
        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        // Show success message
        showSuccessMessage('Thank you for your message! We will contact you soon.');
        
        // Reset form
        document.getElementById('contact-form').reset();
        
        // Reset button
        submitButton.textContent = originalText;
        submitButton.disabled = false;
        
        console.log('Contact form submitted:', data);
    } catch (error) {
        console.error('Error submitting form:', error);
        showFormErrors(['There was an error sending your message. Please try again.']);
        
        // Reset button
        const submitButton = document.querySelector('#contact-form button[type="submit"]');
        submitButton.textContent = 'Send Message';
        submitButton.disabled = false;
    }
}

// Show success message
function showSuccessMessage(message) {
    // Remove existing messages
    const existingMessages = document.querySelectorAll('.success-message, .form-errors');
    existingMessages.forEach(msg => msg.remove());
    
    // Use dedicated message container if available
    const messageContainer = document.getElementById('contact-form-message');
    if (messageContainer) {
        messageContainer.textContent = message;
        messageContainer.className = 'validation-message success';
        messageContainer.style.display = 'block';
        messageContainer.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
    }
    
    // Fallback: Create success message if container not found
    const successDiv = document.createElement('div');
    successDiv.className = 'success-message';
    successDiv.style.cssText = `
        background-color: #d4edda;
        color: #155724;
        padding: 1rem;
        border-radius: 5px;
        margin-bottom: 1rem;
        text-align: center;
    `;
    successDiv.textContent = message;
    
    const form = document.getElementById('contact-form');
    form.insertBefore(successDiv, form.firstChild);
    
    // Remove success message after 5 seconds
    setTimeout(() => {
        if (successDiv.parentNode) {
            successDiv.remove();
        }
    }, 5000);
}

// Initialize booking form functionality
function initializeBookingForm() {
    const bookingForm = document.getElementById('booking-form');
    
    if (!bookingForm) return;
    
    // Add vanilla JavaScript event listener for form submission
    bookingForm.addEventListener('submit', handleBookingFormSubmission);
    
    // Add real-time validation for appointment date using vanilla JS
    const appointmentDateField = document.getElementById('appointmentDate');
    if (appointmentDateField) {
        appointmentDateField.addEventListener('change', validateAppointmentDate);
    }
}

// Handle booking form submission
function handleBookingFormSubmission(event) {
    event.preventDefault();
    
    const form = event.target;
    const clientName = document.getElementById('clientName').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const email = document.getElementById('bookingEmail').value.trim();
    const serviceType = document.getElementById('serviceType').value;
    const appointmentDate = document.getElementById('appointmentDate').value;
    const notes = document.getElementById('notes').value.trim();
    
    // Clear previous messages
    const msgBox = document.getElementById('booking-validation-message');
    msgBox.style.display = 'none';
    
    // Simple validation
    if (!clientName || clientName.length < 2) {
        showFieldError('clientName', 'Name required (2+ chars)');
        return;
    }
    
    if (!phone || phone.length < 10) {
        showFieldError('phone', 'Valid phone required');
        return;
    }
    
    if (!email || !email.includes('@')) {
        showFieldError('bookingEmail', 'Valid email required');
        return;
    }
    
    if (!serviceType) {
        showFieldError('serviceType', 'Select a service');
        return;
    }
    
    if (!appointmentDate) {
        showFieldError('appointmentDate', 'Select a date');
        return;
    }
    
    const bookingData = {
        clientName: clientName,
        phone: phone,
        email: email,
        serviceType: serviceType,
        appointmentDate: appointmentDate,
        notes: notes
    };
    
    // Save to localStorage
    try {
        const existingRecords = loadBookingsFromStorage();
        const newBooking = {
            id: generateBookingId(),
            clientName: bookingData.clientName,
            phone: bookingData.phone,
            email: bookingData.email,
            serviceType: bookingData.serviceType,
            appointmentDate: bookingData.appointmentDate,
            createdAt: new Date().toISOString(),
            status: 'pending',
            price: getServicePrice(bookingData.serviceType) || 0.00,
            notes: bookingData.notes
        };
        
        const updatedRecords = [...existingRecords, newBooking];
        localStorage.setItem('projectRecords', JSON.stringify(updatedRecords));
        
        console.log('Booking saved:', newBooking);
        
        // Show success
        msgBox.innerHTML = '<div style="background: #d4edda; color: #155724; padding: 12px; border-radius: 4px; border: 1px solid #c3e6cb;">✓ Booking submitted! We will contact you within 24 hours.</div>';
        msgBox.style.display = 'block';
        
        // Reset form
        form.reset();
        
        setTimeout(() => {
            msgBox.style.display = 'none';
        }, 5000);
        
    } catch (error) {
        console.error('Error saving booking:', error);
        msgBox.innerHTML = '<div style="background: #f8d7da; color: #721c24; padding: 12px; border-radius: 4px; border: 1px solid #f5c6cb;">✗ Error: Could not save booking. Please try again.</div>';
        msgBox.style.display = 'block';
    }
}

// Validate booking form
function validateBookingForm(data) {
    let isValid = true;
    
    // Validate required fields not empty
    if (!data.clientName || data.clientName.trim().length < 2) {
        showFieldError('clientName', 'Full name must be at least 2 characters long');
        isValid = false;
    }
    
    if (!data.phone || data.phone.trim() === '') {
        showFieldError('phone', 'Phone number is required');
        isValid = false;
    } else if (!isValidPhone(data.phone)) {
        showFieldError('phone', 'Please enter a valid phone number (e.g., (555) 123-4567)');
        isValid = false;
    }
    
    if (!data.email || data.email.trim() === '') {
        showFieldError('bookingEmail', 'Email address is required');
        isValid = false;
    } else if (!isValidEmail(data.email)) {
        showFieldError('bookingEmail', 'Please enter a valid email address');
        isValid = false;
    }
    
    if (!data.serviceType || data.serviceType === '') {
        showFieldError('serviceType', 'Please select a service type');
        isValid = false;
    }
    
    if (!data.appointmentDate || data.appointmentDate === '') {
        showFieldError('appointmentDate', 'Please select an appointment date');
        isValid = false;
    } else if (!isValidAppointmentDate(data.appointmentDate)) {
        showFieldError('appointmentDate', 'Appointment date cannot be in the past');
        isValid = false;
    }
    
    return isValid;
}

// Validate phone number pattern
function isValidPhone(phone) {
    // Simple phone pattern: accepts (123) 456-7890, 123-456-7890, 123.456.7890, or 1234567890
    const phoneRegex = /^[\+]?[(]?[\d\s\-\.\(\)]{10,}$/;
    return phoneRegex.test(phone.replace(/\s/g, ''));
}

// Validate appointment date is not in the past
function isValidAppointmentDate(dateString) {
    const selectedDate = new Date(dateString);
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Set to start of day for comparison
    
    return selectedDate >= today;
}

// Real-time appointment date validation
function validateAppointmentDate() {
    const dateValue = this.value;
    if (dateValue && !isValidAppointmentDate(dateValue)) {
        showFieldError('appointmentDate', 'Appointment date cannot be in the past');
    } else {
        clearFieldError('appointmentDate');
    }
}

// Show field-specific error message using jQuery
function showFieldError(fieldId, message) {
    // Use jQuery to find and update error span
    if (typeof $ !== 'undefined') {
        $('#' + fieldId + '-error').text(message).addClass('error-visible');
        $('#' + fieldId).addClass('field-invalid');
    } else {
        // Fallback to vanilla JS if jQuery not available
        const errorSpan = document.getElementById(fieldId + '-error');
        const field = document.getElementById(fieldId);
        if (errorSpan) {
            errorSpan.textContent = message;
            errorSpan.classList.add('error-visible');
        }
        if (field) {
            field.classList.add('field-invalid');
        }
    }
}

// Clear field-specific error message using jQuery
function clearFieldError(fieldId) {
    if (typeof $ !== 'undefined') {
        $('#' + fieldId + '-error').text('').removeClass('error-visible');
        $('#' + fieldId).removeClass('field-invalid');
    } else {
        // Fallback to vanilla JS
        const errorSpan = document.getElementById(fieldId + '-error');
        const field = document.getElementById(fieldId);
        if (errorSpan) {
            errorSpan.textContent = '';
            errorSpan.classList.remove('error-visible');
        }
        if (field) {
            field.classList.remove('field-invalid');
        }
    }
}

// Clear all booking validation messages using jQuery
function clearBookingValidationMessages() {
    const fields = ['clientName', 'phone', 'bookingEmail', 'serviceType', 'appointmentDate', 'notes'];
    
    fields.forEach(fieldId => {
        clearFieldError(fieldId);
    });
    
    // Hide main validation message using jQuery
    if (typeof $ !== 'undefined') {
        $('#booking-validation-message').hide().removeClass('success error');
    } else {
        const validationMessage = document.getElementById('booking-validation-message');
        if (validationMessage) {
            validationMessage.style.display = 'none';
            validationMessage.classList.remove('success', 'error');
        }
    }
}

// Show booking success message using jQuery
function showBookingSuccessMessage() {
    const message = 'Your booking has been successfully submitted! We will contact you within 24 hours to confirm your appointment.';
    
    const validationMessage = document.getElementById('booking-validation-message');
    if (validationMessage) {
        validationMessage.textContent = message;
        validationMessage.className = 'validation-message success';
        validationMessage.style.display = 'block';
        validationMessage.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
}

// Smooth scrolling for internal links - centers target section in viewport
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'center'
            });
        }
    });
});

// Utility functions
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

// Gallery Carousel Functionality
function initializeCarousel() {
    const track = document.querySelector('.carousel-track');
    const slides = document.querySelectorAll('.carousel-slide');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    
    if (!track || !slides.length || !prevBtn || !nextBtn) {
        return; // Exit if carousel elements don't exist
    }
    
    const totalSlides = slides.length;
    let currentSlide = 1; // Start at 1 because we'll clone slides
    let autoPlayTimer = null;
    let isAnimating = false;
    
    // Clone first and last slides for seamless looping
    const firstSlideClone = slides[0].cloneNode(true);
    const lastSlideClone = slides[totalSlides - 1].cloneNode(true);
    
    // Add clones to track
    track.appendChild(firstSlideClone);
    track.insertBefore(lastSlideClone, slides[0]);
    
    // Set initial position (skip the cloned last slide at the beginning)
    track.style.transform = `translateX(-100%)`;
    
    // Function to update carousel position
    function updateCarousel(animate = true) {
        if (animate) {
            track.style.transition = 'transform 0.5s cubic-bezier(0.25, 0.1, 0.25, 1)';
        } else {
            track.style.transition = 'none';
        }
        
        const translateX = -currentSlide * 100;
        track.style.transform = `translateX(${translateX}%)`;
    }
    
    // Handle seamless loop transition
    function handleTransitionEnd() {
        // If we're at the cloned first slide (end), jump to real first slide
        if (currentSlide === totalSlides + 1) {
            currentSlide = 1;
            updateCarousel(false);
        }
        // If we're at the cloned last slide (beginning), jump to real last slide
        if (currentSlide === 0) {
            currentSlide = totalSlides;
            updateCarousel(false);
        }
        isAnimating = false;
    }
    
    track.addEventListener('transitionend', handleTransitionEnd);
    
    // Reset auto-play timer
    function resetAutoPlay() {
        if (autoPlayTimer) {
            clearInterval(autoPlayTimer);
        }
        autoPlayTimer = setInterval(nextSlide, 5000);
    }
    
    // Next slide function
    function nextSlide() {
        if (isAnimating) return;
        isAnimating = true;
        currentSlide++;
        updateCarousel(true);
    }
    
    // Previous slide function
    function prevSlide() {
        if (isAnimating) return;
        isAnimating = true;
        currentSlide--;
        updateCarousel(true);
    }
    
    // Event listeners for navigation buttons
    nextBtn.addEventListener('click', function() {
        nextSlide();
        resetAutoPlay();
    });
    
    prevBtn.addEventListener('click', function() {
        prevSlide();
        resetAutoPlay();
    });
    
    // Start auto-advance carousel every 5 seconds
    resetAutoPlay();
    
    // Touch/swipe support for mobile
    let startX = 0;
    let endX = 0;
    
    track.addEventListener('touchstart', function(e) {
        startX = e.touches[0].clientX;
    }, { passive: true });
    
    track.addEventListener('touchend', function(e) {
        endX = e.changedTouches[0].clientX;
        const difference = startX - endX;
        
        if (Math.abs(difference) > 50) { // Minimum swipe distance
            if (difference > 0) {
                nextSlide();
            } else {
                prevSlide();
            }
            resetAutoPlay();
        }
    }, { passive: true });
    
    // Keyboard navigation
    document.addEventListener('keydown', function(e) {
        if (e.key === 'ArrowLeft') {
            prevSlide();
            resetAutoPlay();
        } else if (e.key === 'ArrowRight') {
            nextSlide();
            resetAutoPlay();
        }
    });
}

// Initialize pricing expand/collapse button
function initializePricingExpand() {
    const expandBtn = document.getElementById('expandServicesBtn');
    if (!expandBtn) return; // Exit if button not found
    
    let isExpanded = false;
    
    expandBtn.addEventListener('click', function() {
        const hiddenRows = document.querySelectorAll('.hidden-row');
        
        if (!isExpanded) {
            // Show hidden rows
            hiddenRows.forEach(row => {
                row.classList.add('visible');
            });
            expandBtn.textContent = 'Show Less';
            isExpanded = true;
        } else {
            // Hide hidden rows
            hiddenRows.forEach(row => {
                row.classList.remove('visible');
            });
            expandBtn.textContent = 'Show More';
            isExpanded = false;
        }
    });
}

// ===== BOOKING SAVE TO LOCALSTORAGE =====

// Save booking to localStorage (same structure as admin appointments)
function saveBookingToLocalStorage(bookingData) {
    try {
        // Load existing bookings from localStorage
        const existingRecords = loadBookingsFromStorage();
        
        // Create appointment record with same structure as admin uses
        const newBooking = {
            id: generateBookingId(),
            clientName: bookingData.clientName || '',
            phone: bookingData.phone || '',
            email: bookingData.email || '',
            serviceType: bookingData.serviceType || '',
            appointmentDate: bookingData.appointmentDate || '',
            createdAt: new Date().toISOString(),
            status: 'pending', // All client bookings start as pending
            price: getServicePrice(bookingData.serviceType) || 0.00,
            notes: bookingData.notes || ''
        };
        
        // Add new booking to existing records
        const updatedRecords = [...existingRecords, newBooking];
        
        // Save to localStorage
        localStorage.setItem('projectRecords', JSON.stringify(updatedRecords));
        
        console.log('Booking saved to localStorage:', newBooking);
        console.log('Total bookings:', updatedRecords.length);
        
        return true;
    } catch (error) {
        console.error('Error saving booking to localStorage:', error);
        return false;
    }
}

// Load existing bookings from localStorage
function loadBookingsFromStorage() {
    try {
        const recordsJson = localStorage.getItem('projectRecords');
        if (recordsJson) {
            const records = JSON.parse(recordsJson);
            return Array.isArray(records) ? records : [];
        }
        return [];
    } catch (error) {
        console.error('Error loading bookings from localStorage:', error);
        return [];
    }
}

// Generate unique booking ID
function generateBookingId() {
    const timestamp = Date.now().toString(36);
    const randomPart = Math.random().toString(36).substring(2, 9);
    return `apt_${timestamp}_${randomPart}`;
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
        'eyebrow-services': 35.00,
        'hair-treatment': 60.00,
        'consultation': 40.00
    };
    return servicePrices[serviceType] || 0.00;
}