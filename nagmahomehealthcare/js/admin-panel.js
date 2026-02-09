// ===================================
// NAGMA ADMIN PANEL - JAVASCRIPT (ROOT VERSION)
// ===================================

// Default admin credentials
const DEFAULT_USERNAME = 'admin';
const DEFAULT_PASSWORD = 'admin123';

// Initialize admin password if not set
if (!localStorage.getItem('adminPassword')) {
    localStorage.setItem('adminPassword', btoa(DEFAULT_PASSWORD)); // Simple encoding
}

// ===================================
// LOGIN FUNCTIONALITY
// ===================================

if (window.location.pathname.includes('login-admin.html')) {
    const loginForm = document.getElementById('loginForm');
    const errorMessage = document.getElementById('errorMessage');

    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;

        const storedPassword = atob(localStorage.getItem('adminPassword'));

        if (username === DEFAULT_USERNAME && password === storedPassword) {
            // Set session
            localStorage.setItem('adminSession', JSON.stringify({
                loggedIn: true,
                loginTime: new Date().toISOString()
            }));

            // Redirect to dashboard (now in root)
            window.location.href = 'dashboard-admin.html';
        } else {
            errorMessage.textContent = 'Invalid username or password';
            errorMessage.classList.add('show');

            setTimeout(() => {
                errorMessage.classList.remove('show');
            }, 3000);
        }
    });
}

// ===================================
// DASHBOARD FUNCTIONALITY
// ===================================

if (window.location.pathname.includes('dashboard-admin.html')) {
    // Check if logged in
    const session = JSON.parse(localStorage.getItem('adminSession') || '{}');
    if (!session.loggedIn) {
        window.location.href = 'login-admin.html';
    }

    // Initialize dashboard
    document.addEventListener('DOMContentLoaded', () => {
        loadDashboardStats();
        loadRecentActivity();
        loadBookings();
        loadApplications();
        loadContacts();
        setupNavigation();
        setupForms();
    });

    // Navigation
    function setupNavigation() {
        const navItems = document.querySelectorAll('.nav-item');
        const sections = document.querySelectorAll('.content-section');

        navItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();

                const sectionId = item.dataset.section;

                // Update active nav
                navItems.forEach(nav => nav.classList.remove('active'));
                item.classList.add('active');

                // Update active section
                sections.forEach(section => section.classList.remove('active'));
                document.getElementById(`section-${sectionId}`).classList.add('active');

                // Update page title
                const titles = {
                    'dashboard': 'Dashboard',
                    'bookings': 'Bookings Management',
                    'applications': 'Job Applications',
                    'contacts': 'Contact Messages',
                    'content': 'Edit Website Content',
                    'settings': 'Settings'
                };
                document.getElementById('pageTitle').textContent = titles[sectionId];
            });
        });
    }

    // Logout
    document.getElementById('logoutBtn').addEventListener('click', () => {
        if (confirm('Are you sure you want to logout?')) {
            localStorage.removeItem('adminSession');
            window.location.href = 'login-admin.html';
        }
    });

    // ===================================
    // DASHBOARD STATS
    // ===================================

    function loadDashboardStats() {
        const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
        const applications = JSON.parse(localStorage.getItem('applications') || '[]');
        const contacts = JSON.parse(localStorage.getItem('contacts') || '[]');

        const today = new Date().toISOString().split('T')[0];
        const todayCount = [...bookings, ...applications, ...contacts].filter(item => {
            return item.timestamp && item.timestamp.startsWith(today);
        }).length;

        document.getElementById('totalBookings').textContent = bookings.length;
        document.getElementById('totalApplications').textContent = applications.length;
        document.getElementById('totalContacts').textContent = contacts.length;
        document.getElementById('totalToday').textContent = todayCount;
    }

    // ===================================
    // RECENT ACTIVITY
    // ===================================

    function loadRecentActivity() {
        const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
        const applications = JSON.parse(localStorage.getItem('applications') || '[]');
        const contacts = JSON.parse(localStorage.getItem('contacts') || '[]');

        const allActivity = [
            ...bookings.map(b => ({ ...b, type: 'booking' })),
            ...applications.map(a => ({ ...a, type: 'application' })),
            ...contacts.map(c => ({ ...c, type: 'contact' }))
        ].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)).slice(0, 5);

        const activityList = document.getElementById('recentActivityList');

        if (allActivity.length === 0) {
            activityList.innerHTML = '<p style="color: #6B7280; text-align: center;">No recent activity</p>';
            return;
        }

        activityList.innerHTML = allActivity.map(item => {
            const typeLabels = {
                'booking': '📋 New Booking',
                'application': '👥 New Application',
                'contact': '💬 New Message'
            };

            return `
        <div class="activity-item">
          <div class="activity-time">${formatDate(item.timestamp)}</div>
          <div class="activity-text">
            <strong>${typeLabels[item.type]}</strong> from ${item.name || item.applicantName || item.contactName}
          </div>
        </div>
      `;
        }).join('');
    }

    // ===================================
    // BOOKINGS MANAGEMENT
    // ===================================

    function loadBookings() {
        const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
        const tbody = document.getElementById('bookingsTableBody');

        if (bookings.length === 0) {
            tbody.innerHTML = '<tr><td colspan="8" class="no-data">No bookings yet</td></tr>';
            return;
        }

        tbody.innerHTML = bookings.map((booking, index) => `
      <tr>
        <td>${formatDate(booking.timestamp)}</td>
        <td>${booking.name}</td>
        <td><a href="tel:${booking.phone}">${booking.phone}</a></td>
        <td><a href="mailto:${booking.email}">${booking.email}</a></td>
        <td>${booking.service}</td>
        <td>${booking.city}</td>
        <td>${booking.startDate}</td>
        <td>
          <button class="action-btn btn-view" onclick="viewBooking(${index})">View</button>
          <button class="action-btn btn-delete" onclick="deleteBooking(${index})">Delete</button>
        </td>
      </tr>
    `).join('');
    }

    window.viewBooking = function (index) {
        const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
        const booking = bookings[index];

        alert(`
Booking Details:
━━━━━━━━━━━━━━━━━━━━━━
Name: ${booking.name}
Phone: ${booking.phone}
Email: ${booking.email}
City: ${booking.city}
Service: ${booking.service}
Duration: ${booking.duration}
Start Date: ${booking.startDate}
Message: ${booking.message || 'N/A'}
Submitted: ${formatDate(booking.timestamp)}
    `);
    };

    window.deleteBooking = function (index) {
        if (confirm('Are you sure you want to delete this booking?')) {
            const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
            bookings.splice(index, 1);
            localStorage.setItem('bookings', JSON.stringify(bookings));
            loadBookings();
            loadDashboardStats();
            loadRecentActivity();
            showToast('Booking deleted successfully', 'success');
        }
    };

    // ===================================
    // APPLICATIONS MANAGEMENT
    // ===================================

    function loadApplications() {
        const applications = JSON.parse(localStorage.getItem('applications') || '[]');
        const tbody = document.getElementById('applicationsTableBody');

        if (applications.length === 0) {
            tbody.innerHTML = '<tr><td colspan="8" class="no-data">No applications yet</td></tr>';
            return;
        }

        tbody.innerHTML = applications.map((app, index) => `
      <tr>
        <td>${formatDate(app.timestamp)}</td>
        <td>${app.name}</td>
        <td><a href="tel:${app.phone}">${app.phone}</a></td>
        <td><a href="mailto:${app.email}">${app.email}</a></td>
        <td>${app.role}</td>
        <td>${app.experience}</td>
        <td>${app.city}</td>
        <td>
          <button class="action-btn btn-view" onclick="viewApplication(${index})">View</button>
          <button class="action-btn btn-delete" onclick="deleteApplication(${index})">Delete</button>
        </td>
      </tr>
    `).join('');
    }

    window.viewApplication = function (index) {
        const applications = JSON.parse(localStorage.getItem('applications') || '[]');
        const app = applications[index];

        alert(`
Application Details:
━━━━━━━━━━━━━━━━━━━━━━
Name: ${app.name}
Phone: ${app.phone}
Email: ${app.email}
City: ${app.city}
Role: ${app.role}
Experience: ${app.experience}
Availability: ${app.availability}
Additional Info: ${app.additionalInfo || 'N/A'}
Submitted: ${formatDate(app.timestamp)}
    `);
    };

    window.deleteApplication = function (index) {
        if (confirm('Are you sure you want to delete this application?')) {
            const applications = JSON.parse(localStorage.getItem('applications') || '[]');
            applications.splice(index, 1);
            localStorage.setItem('applications', JSON.stringify(applications));
            loadApplications();
            loadDashboardStats();
            loadRecentActivity();
            showToast('Application deleted successfully', 'success');
        }
    };

    // ===================================
    // CONTACTS MANAGEMENT
    // ===================================

    function loadContacts() {
        const contacts = JSON.parse(localStorage.getItem('contacts') || '[]');
        const tbody = document.getElementById('contactsTableBody');

        if (contacts.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" class="no-data">No messages yet</td></tr>';
            return;
        }

        tbody.innerHTML = contacts.map((contact, index) => `
      <tr>
        <td>${formatDate(contact.timestamp)}</td>
        <td>${contact.name}</td>
        <td><a href="tel:${contact.phone}">${contact.phone}</a></td>
        <td><a href="mailto:${contact.email}">${contact.email}</a></td>
        <td>${contact.subject}</td>
        <td>${contact.message.substring(0, 50)}${contact.message.length > 50 ? '...' : ''}</td>
        <td>
          <button class="action-btn btn-view" onclick="viewContact(${index})">View</button>
          <button class="action-btn btn-delete" onclick="deleteContact(${index})">Delete</button>
        </td>
      </tr>
    `).join('');
    }

    window.viewContact = function (index) {
        const contacts = JSON.parse(localStorage.getItem('contacts') || '[]');
        const contact = contacts[index];

        alert(`
Contact Message:
━━━━━━━━━━━━━━━━━━━━━━
Name: ${contact.name}
Phone: ${contact.phone}
Email: ${contact.email}
Subject: ${contact.subject}
Message: ${contact.message}
Submitted: ${formatDate(contact.timestamp)}
    `);
    };

    window.deleteContact = function (index) {
        if (confirm('Are you sure you want to delete this message?')) {
            const contacts = JSON.parse(localStorage.getItem('contacts') || '[]');
            contacts.splice(index, 1);
            localStorage.setItem('contacts', JSON.stringify(contacts));
            loadContacts();
            loadDashboardStats();
            loadRecentActivity();
            showToast('Message deleted successfully', 'success');
        }
    };

    // ===================================
    // FORMS SETUP
    // ===================================

    function setupForms() {
        // Contact Info Form
        const ciForm = document.getElementById('contactInfoForm');
        if (ciForm) {
            ciForm.addEventListener('submit', (e) => {
                e.preventDefault();
                showToast('Contact information updated successfully!', 'success');
            });
        }

        // City Form
        const cForm = document.getElementById('cityForm');
        if (cForm) {
            cForm.addEventListener('submit', (e) => {
                e.preventDefault();
                showToast('City information updated successfully!', 'success');
            });
        }

        // About Form
        const aForm = document.getElementById('aboutForm');
        if (aForm) {
            aForm.addEventListener('submit', (e) => {
                e.preventDefault();
                showToast('About content updated successfully!', 'success');
            });
        }

        // Password Form
        const pForm = document.getElementById('passwordForm');
        if (pForm) {
            pForm.addEventListener('submit', (e) => {
                e.preventDefault();

                const currentPassword = document.getElementById('currentPassword').value;
                const newPassword = document.getElementById('newPassword').value;
                const confirmPassword = document.getElementById('confirmPassword').value;

                const storedPassword = atob(localStorage.getItem('adminPassword'));

                if (currentPassword !== storedPassword) {
                    showToast('Current password is incorrect', 'error');
                    return;
                }

                if (newPassword !== confirmPassword) {
                    showToast('New passwords do not match', 'error');
                    return;
                }

                if (newPassword.length < 6) {
                    showToast('Password must be at least 6 characters', 'error');
                    return;
                }

                localStorage.setItem('adminPassword', btoa(newPassword));
                pForm.reset();
                showToast('Password updated successfully!', 'success');
            });
        }
    }

    // ===================================
    // DATA EXPORT/CLEAR
    // ===================================

    window.exportData = function (type) {
        const data = JSON.parse(localStorage.getItem(type) || '[]');

        if (data.length === 0) {
            showToast(`No ${type} data to export`, 'error');
            return;
        }

        const csv = convertToCSV(data);
        downloadCSV(csv, `${type}_${new Date().toISOString().split('T')[0]}.csv`);
        showToast(`${type} data exported successfully!`, 'success');
    };

    window.clearAllData = function (type) {
        if (confirm(`Are you sure you want to delete all ${type}? This cannot be undone.`)) {
            localStorage.setItem(type, '[]');

            if (type === 'bookings') loadBookings();
            if (type === 'applications') loadApplications();
            if (type === 'contacts') loadContacts();

            loadDashboardStats();
            loadRecentActivity();
            showToast(`All ${type} cleared successfully`, 'success');
        }
    };

    window.exportAllData = function () {
        const allData = {
            bookings: JSON.parse(localStorage.getItem('bookings') || '[]'),
            applications: JSON.parse(localStorage.getItem('applications') || '[]'),
            contacts: JSON.parse(localStorage.getItem('contacts') || '[]')
        };

        const dataStr = JSON.stringify(allData, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `nagma_data_${new Date().toISOString().split('T')[0]}.json`;
        link.click();

        showToast('All data exported successfully!', 'success');
    };

    window.clearAllWebsiteData = function () {
        if (confirm('⚠️ WARNING: This will delete ALL bookings, applications, and messages. This cannot be undone. Are you absolutely sure?')) {
            if (confirm('Last confirmation: Delete everything?')) {
                localStorage.setItem('bookings', '[]');
                localStorage.setItem('applications', '[]');
                localStorage.setItem('contacts', '[]');

                loadBookings();
                loadApplications();
                loadContacts();
                loadDashboardStats();
                loadRecentActivity();

                showToast('All website data cleared', 'success');
            }
        }
    };

    // ===================================
    // UTILITY FUNCTIONS
    // ===================================

    function formatDate(timestamp) {
        if (!timestamp) return 'N/A';
        const date = new Date(timestamp);
        return date.toLocaleString('en-IN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    function showToast(message, type = 'success') {
        const toast = document.getElementById('toast');
        toast.textContent = message;
        toast.className = `toast ${type} show`;

        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }

    function convertToCSV(data) {
        if (data.length === 0) return '';

        const headers = Object.keys(data[0]);
        const csvRows = [headers.join(',')];

        data.forEach(row => {
            const values = headers.map(header => {
                const value = row[header] || '';
                return `"${value.toString().replace(/"/g, '""')}"`;
            });
            csvRows.push(values.join(','));
        });

        return csvRows.join('\n');
    }

    function downloadCSV(csv, filename) {
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        link.click();
    }
}

console.log('Admin panel (Root Version) loaded successfully');
