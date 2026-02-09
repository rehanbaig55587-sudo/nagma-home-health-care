// ===================================
// NAGMA HOME HEALTH CARE - MAIN JAVASCRIPT
// ===================================

// Mobile Menu Toggle
const mobileMenuToggle = document.querySelector('.mobile-menu-toggle');
const navMenu = document.querySelector('.nav-menu');

if (mobileMenuToggle) {
  mobileMenuToggle.addEventListener('click', () => {
    navMenu.classList.toggle('active');
  });
}

// Close mobile menu when clicking outside
document.addEventListener('click', (e) => {
  if (navMenu && navMenu.classList.contains('active')) {
    if (!e.target.closest('.nav') && !e.target.closest('.mobile-menu-toggle')) {
      navMenu.classList.toggle('active');
    }
  }
});

// Header scroll effect
const header = document.querySelector('.header');
window.addEventListener('scroll', () => {
  if (window.scrollY > 50) {
    header.classList.add('scrolled');
  } else {
    header.classList.remove('scrolled');
  }
});

// Active navigation link
const currentPage = window.location.pathname.split('/').pop() || 'index.html';
const navLinks = document.querySelectorAll('.nav-link');

navLinks.forEach(link => {
  const href = link.getAttribute('href');
  if (href === currentPage || (currentPage === '' && href === 'index.html')) {
    link.classList.add('active');
  }
});

// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      target.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  });
});

// Form Validation
function validateForm(formId) {
  const form = document.getElementById(formId);
  if (!form) {
    console.log('Form not found:', formId);
    return false;
  }

  let isValid = true;
  const inputs = form.querySelectorAll('input[required], select[required], textarea[required]');
  console.log('Validating', inputs.length, 'required fields');

  inputs.forEach(input => {
    const formGroup = input.closest('.form-group');
    if (!formGroup) {
      console.warn('No form-group found for input:', input.id);
      return;
    }

    const errorElement = formGroup.querySelector('.form-error');

    // Clear previous errors
    formGroup.classList.remove('error');
    if (errorElement) {
      errorElement.style.display = 'none';
    }

    // Get value based on input type
    let value = input.value;
    if (input.tagName === 'SELECT') {
      value = input.value;
    }

    // Validate
    if (!value || value.trim() === '') {
      formGroup.classList.add('error');
      if (errorElement) {
        errorElement.style.display = 'block';
        errorElement.textContent = 'This field is required';
      }
      console.log('Validation failed for:', input.id || input.name, '- empty value');
      isValid = false;
    } else if (input.type === 'email' && !isValidEmail(value)) {
      formGroup.classList.add('error');
      if (errorElement) {
        errorElement.style.display = 'block';
        errorElement.textContent = 'Please enter a valid email address';
      }
      console.log('Validation failed for:', input.id, '- invalid email');
      isValid = false;
    } else if (input.type === 'tel' && !isValidPhone(value)) {
      formGroup.classList.add('error');
      if (errorElement) {
        errorElement.style.display = 'block';
        errorElement.textContent = 'Please enter a valid 10-digit phone number';
      }
      console.log('Validation failed for:', input.id, '- invalid phone');
      isValid = false;
    } else {
      console.log('Validation passed for:', input.id || input.name);
    }
  });

  console.log('Overall validation result:', isValid);
  return isValid;
}

function isValidEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

function isValidPhone(phone) {
  const re = /^[6-9]\d{9}$/;
  return re.test(phone.replace(/\s/g, ''));
}

// Booking Form Submission
const bookingForm = document.getElementById('bookingForm');
if (bookingForm) {
  console.log('Booking form found, attaching event listener');

  bookingForm.addEventListener('submit', function (e) {
    e.preventDefault();
    console.log('Booking form submitted');

    if (validateForm('bookingForm')) {
      console.log('Form validation passed');

      // Collect form data
      const formData = {
        name: document.getElementById('name').value,
        phone: document.getElementById('phone').value,
        email: document.getElementById('email').value,
        city: document.getElementById('city').value,
        service: document.getElementById('service').value,
        duration: document.getElementById('duration').value,
        startDate: document.getElementById('startDate').value,
        message: document.getElementById('message') ? document.getElementById('message').value : '',
        timestamp: new Date().toISOString()
      };

      console.log('Form data collected:', formData);

      // Save to localStorage
      try {
        const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
        bookings.push(formData);
        localStorage.setItem('bookings', JSON.stringify(bookings));
        console.log('Data saved to localStorage');
      } catch (error) {
        console.error('Error saving to localStorage:', error);
        alert('Error saving booking. Please try again.');
        return;
      }

      // Show success message
      showSuccessMessage('Thank you! Our team will contact you within 24 hours.');
      alert('Booking Submitted Successfully! We will contact you shortly.');

      // Reset form
      bookingForm.reset();
      console.log('Form reset complete');
    } else {
      console.log('Form validation failed');
      alert('Please fill in all required fields correctly.');
    }
  });
} else {
  console.log('Booking form NOT found');
}

// Join Us Form Submission
const joinForm = document.getElementById('joinForm');
if (joinForm) {
  joinForm.addEventListener('submit', function (e) {
    e.preventDefault();

    if (validateForm('joinForm')) {
      // Collect form data
      const formData = {
        name: document.getElementById('applicantName').value,
        phone: document.getElementById('applicantPhone').value,
        email: document.getElementById('applicantEmail').value,
        city: document.getElementById('applicantCity').value,
        role: document.getElementById('role').value,
        experience: document.getElementById('experience').value,
        availability: document.getElementById('availability').value,
        additionalInfo: document.getElementById('additionalInfo').value,
        timestamp: new Date().toISOString()
      };

      // Save to localStorage
      const applications = JSON.parse(localStorage.getItem('applications') || '[]');
      applications.push(formData);
      localStorage.setItem('applications', JSON.stringify(applications));

      // Show success message
      showSuccessMessage('Application submitted successfully! We will review your profile and contact you soon.');

      // Reset form
      joinForm.reset();
    }
  });
}

// Contact Form Submission
const contactForm = document.getElementById('contactForm');
if (contactForm) {
  contactForm.addEventListener('submit', function (e) {
    e.preventDefault();

    if (validateForm('contactForm')) {
      // Collect form data
      const formData = {
        name: document.getElementById('contactName').value,
        phone: document.getElementById('contactPhone').value,
        email: document.getElementById('contactEmail').value,
        subject: document.getElementById('subject').value,
        message: document.getElementById('contactMessage').value,
        timestamp: new Date().toISOString()
      };

      // Save to localStorage
      const contacts = JSON.parse(localStorage.getItem('contacts') || '[]');
      contacts.push(formData);
      localStorage.setItem('contacts', JSON.stringify(contacts));

      // Show success message
      showSuccessMessage('Thank you for contacting us! We will get back to you within 24 hours.');

      // Reset form
      contactForm.reset();
    }
  });
}

// Success Message Display
function showSuccessMessage(message) {
  // Create success message element
  const successDiv = document.createElement('div');
  successDiv.style.cssText = `
    position: fixed;
    top: 100px;
    left: 50%;
    transform: translateX(-50%);
    background: linear-gradient(135deg, #10B981 0%, #34D399 100%);
    color: white;
    padding: 1.5rem 2rem;
    border-radius: 12px;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
    z-index: 10000;
    font-weight: 500;
    max-width: 90%;
    text-align: center;
    animation: slideDown 0.3s ease;
  `;
  successDiv.textContent = message;

  document.body.appendChild(successDiv);

  // Remove after 5 seconds
  setTimeout(() => {
    successDiv.style.animation = 'slideUp 0.3s ease';
    setTimeout(() => {
      document.body.removeChild(successDiv);
    }, 300);
  }, 5000);
}

// Add animation styles
const style = document.createElement('style');
style.textContent = `
  @keyframes slideDown {
    from {
      opacity: 0;
      transform: translate(-50%, -20px);
    }
    to {
      opacity: 1;
      transform: translate(-50%, 0);
    }
  }
  
  @keyframes slideUp {
    from {
      opacity: 1;
      transform: translate(-50%, 0);
    }
    to {
      opacity: 0;
      transform: translate(-50%, -20px);
    }
  }
`;
document.head.appendChild(style);

// Fade-in animation on scroll
const observerOptions = {
  threshold: 0.1,
  rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('fade-in');
      observer.unobserve(entry.target);
    }
  });
}, observerOptions);

// Observe all cards and sections
document.addEventListener('DOMContentLoaded', () => {
  const elements = document.querySelectorAll('.card, .section');
  elements.forEach(el => observer.observe(el));
});

// Set minimum date for booking form
const startDateInput = document.getElementById('startDate');
if (startDateInput) {
  const today = new Date().toISOString().split('T')[0];
  startDateInput.setAttribute('min', today);
}

console.log('Nagma Home Health Care - Website Loaded Successfully');
