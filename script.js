// ==========================================
// DIGITAL MARKETING WORKSHOP - SCRIPT.JS
// ==========================================

document.addEventListener('DOMContentLoaded', () => {
    // ----------------------------------------------------
    // GOOGLE SHEETS WEB APP SCRIPT URL
    // Replace the URL below with your Google Apps Script Web App URL 
    // (Must start with https://script.google.com/macros/s/.../exec)
    // ----------------------------------------------------
    const GOOGLE_SHEET_WEBHOOK_URL = 'https://script.google.com/macros/s/AKfycbwWF9QPpBTR640gbFDtcp2AGZA1PDEQE45H1oeCnCzpVsK7lsGiwZx4eLj4gimsN1OD/exec'; 

    const WHATSAPP_GROUP_URL = 'https://chat.whatsapp.com/Buv2EoBIFhZDmAeKGGBivu';

    // Form elements
    const workshopForm = document.getElementById('workshopForm');
    const fullNameInput = document.getElementById('fullName');
    const mobileInput = document.getElementById('mobile');
    const emailInput = document.getElementById('email');
    const cityInput = document.getElementById('city');

    const nameError = document.getElementById('nameError');
    const mobileError = document.getElementById('mobileError');
    const emailError = document.getElementById('emailError');
    const cityError = document.getElementById('cityError');

    // Modal elements
    const whatsappModal = document.getElementById('whatsappModal');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const summaryName = document.getElementById('summaryName');
    const summaryMobile = document.getElementById('summaryMobile');
    const summaryCity = document.getElementById('summaryCity');
    const countdownEl = document.getElementById('countdown');

    let redirectTimer = null;

    // Helper: Clear error
    const clearError = (input, errorEl) => {
        input.closest('.form-group').classList.remove('error');
    };

    // Helper: Show error
    const showError = (input, errorEl, message) => {
        const group = input.closest('.form-group');
        group.classList.add('error');
        if (message) errorEl.textContent = message;
    };

    // Validation patterns
    const validateEmail = (email) => {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(String(email).toLowerCase());
    };

    const validateMobile = (mobile) => {
        const re = /^[0-9]{10}$/;
        return re.test(mobile);
    };

    // Real-time input cleaning for phone
    mobileInput.addEventListener('input', (e) => {
        e.target.value = e.target.value.replace(/[^0-9]/g, '');
        if (e.target.value.length === 10) {
            clearError(mobileInput, mobileError);
        }
    });

    // Form submit listener
    workshopForm.addEventListener('submit', (e) => {
        e.preventDefault();

        let isValid = true;

        // Name Check
        const nameVal = fullNameInput.value.trim();
        if (!nameVal || nameVal.length < 2) {
            showError(fullNameInput, nameError, 'Please enter your full name (at least 2 characters)');
            isValid = false;
        } else {
            clearError(fullNameInput, nameError);
        }

        // Mobile Check
        const mobileVal = mobileInput.value.trim();
        if (!validateMobile(mobileVal)) {
            showError(mobileInput, mobileError, 'Please enter a valid 10-digit mobile number');
            isValid = false;
        } else {
            clearError(mobileInput, mobileError);
        }

        // Email Check
        const emailVal = emailInput.value.trim();
        if (!emailVal || !validateEmail(emailVal)) {
            showError(emailInput, emailError, 'Please enter a valid email address');
            isValid = false;
        } else {
            clearError(emailInput, emailError);
        }

        // City Check
        const cityVal = cityInput.value.trim();
        if (!cityVal || cityVal.length < 2) {
            showError(cityInput, cityError, 'Please enter your city name');
            isValid = false;
        } else {
            clearError(cityInput, cityError);
        }

        // If valid, save data & trigger modal
        if (isValid) {
            const now = new Date();
            const formattedDate = now.toLocaleDateString('en-IN', {
                year: 'numeric', month: 'short', day: 'numeric',
                hour: '2-digit', minute: '2-digit', second: '2-digit'
            });

            const formData = {
                name: nameVal,
                mobile: '+91' + mobileVal,
                email: emailVal,
                city: cityVal,
                registeredAt: formattedDate
            };

            // 1. Save to LocalStorage (Always works offline & online)
            try {
                const existingRegistrations = JSON.parse(localStorage.getItem('workshop_registrations') || '[]');
                existingRegistrations.push(formData);
                localStorage.setItem('workshop_registrations', JSON.stringify(existingRegistrations));
                updateRegistrationCountDisplay();
            } catch (err) {
                console.error('LocalStorage error:', err);
            }

            // 2. Send to Google Sheets (If script URL is provided)
            if (GOOGLE_SHEET_WEBHOOK_URL && GOOGLE_SHEET_WEBHOOK_URL.trim() !== '') {
                const postParams = new URLSearchParams();
                postParams.append('name', nameVal);
                postParams.append('mobile', '+91' + mobileVal);
                postParams.append('email', emailVal);
                postParams.append('city', cityVal);
                postParams.append('date', formattedDate);

                fetch(GOOGLE_SHEET_WEBHOOK_URL, {
                    method: 'POST',
                    mode: 'no-cors',
                    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                    body: postParams
                }).catch(err => console.error('Google Sheet send error:', err));
            }

            // Populate Modal Preview
            summaryName.textContent = nameVal;
            summaryMobile.textContent = mobileVal;
            summaryCity.textContent = cityVal;

            // Open Modal & Start Redirect Timer
            openWhatsappModal();
        }
    });

    // ----------------------------------------------------
    // 2. WhatsApp Group Redirect Modal Logic
    // ----------------------------------------------------
    function openWhatsappModal() {
        whatsappModal.classList.add('active');
        document.body.style.overflow = 'hidden';

        // Start 5-second countdown timer for auto-redirect
        let secondsLeft = 5;
        countdownEl.textContent = secondsLeft;

        if (redirectTimer) clearInterval(redirectTimer);

        redirectTimer = setInterval(() => {
            secondsLeft--;
            countdownEl.textContent = secondsLeft;

            if (secondsLeft <= 0) {
                clearInterval(redirectTimer);
                // Redirect to WhatsApp Group
                window.location.href = WHATSAPP_GROUP_URL;
            }
        }, 1000);
    }

    function closeWhatsappModal() {
        whatsappModal.classList.remove('active');
        document.body.style.overflow = 'auto';
        if (redirectTimer) clearInterval(redirectTimer);
    }

    closeModalBtn.addEventListener('click', closeWhatsappModal);

    whatsappModal.addEventListener('click', (e) => {
        if (e.target === whatsappModal) {
            closeWhatsappModal();
        }
    });

    // ----------------------------------------------------
    // 3. FAQ Accordion Toggle
    // ----------------------------------------------------
    const faqItems = document.querySelectorAll('.faq-item');

    faqItems.forEach((item) => {
        const question = item.querySelector('.faq-question');
        question.addEventListener('click', () => {
            const isActive = item.classList.contains('active');
            faqItems.forEach((otherItem) => otherItem.classList.remove('active'));
            if (!isActive) {
                item.classList.add('active');
            }
        });
    });

    // ----------------------------------------------------
    // 4. Excel / CSV Export Feature (Local Download)
    // ----------------------------------------------------
    const exportBtn = document.getElementById('exportRegistrationsBtn');
    const adminCountEl = document.getElementById('adminCount');

    function updateRegistrationCountDisplay() {
        const registrations = JSON.parse(localStorage.getItem('workshop_registrations') || '[]');
        if (adminCountEl) {
            adminCountEl.textContent = registrations.length;
        }
    }

    updateRegistrationCountDisplay();

    if (exportBtn) {
        exportBtn.addEventListener('click', (e) => {
            e.preventDefault();
            exportToExcelCSV();
        });
    }

    function exportToExcelCSV() {
        const registrations = JSON.parse(localStorage.getItem('workshop_registrations') || '[]');

        if (registrations.length === 0) {
            alert('No registrations collected yet! Test by submitting the registration form first.');
            return;
        }

        // CSV Header
        let csvContent = '\uFEFF'; // UTF-8 BOM for Excel formatting
        csvContent += 'S.No,Full Name,Mobile Number,Email ID,City,Registration Date & Time\n';

        // CSV Rows
        registrations.forEach((row, index) => {
            const name = `"${(row.name || '').replace(/"/g, '""')}"`;
            const mobile = `"${(row.mobile || '').replace(/"/g, '""')}"`;
            const email = `"${(row.email || '').replace(/"/g, '""')}"`;
            const city = `"${(row.city || '').replace(/"/g, '""')}"`;
            const date = `"${(row.registeredAt || '').replace(/"/g, '""')}"`;

            csvContent += `${index + 1},${name},${mobile},${email},${city},${date}\n`;
        });

        // Download Blob
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', `Workshop_Registrations_${new Date().toISOString().slice(0,10)}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
});
