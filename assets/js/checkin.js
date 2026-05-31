/**
 * checkin.js — Staff check-in page logic
 * Handles clock updates, form submission, check-in/check-out, and UI updates
 */

(function() {
  // ========== CLOCK UPDATE ==========
  function updateClock() {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const clockElement = document.getElementById('clock');
    if (clockElement) {
      clockElement.textContent = `${hours}:${minutes}`;
    }

    const dateElement = document.getElementById('clock-date');
    if (dateElement) {
      const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
      dateElement.textContent = now.toLocaleDateString('en-US', options);
    }
  }

  // Update clock immediately and then every second
  updateClock();
  setInterval(updateClock, 1000);

  // ========== POPULATE STAFF DROPDOWN ==========
  function populateStaffDropdown() {
    const select = document.getElementById('staff-select');
    if (!select) return;

    const staff = DB.getStaff();
    select.innerHTML = '<option value="">-- Select Staff --</option>';

    staff.forEach(s => {
      const option = document.createElement('option');
      option.value = s.id;
      option.textContent = s.name;
      select.appendChild(option);
    });
  }

  // ========== UPDATE UI BASED ON SELECTED STAFF ==========
  function updateButtonState() {
    const staffSelect = document.getElementById('staff-select');
    const staffId = staffSelect?.value;
    const btnCheckin = document.getElementById('btn-checkin');
    const btnCheckout = document.getElementById('btn-checkout');

    if (!staffId) {
      btnCheckin?.style.display('none');
      btnCheckout?.style.display('none');
      return;
    }

    const hasCheckedIn = DB.hasCheckedInToday(staffId);

    if (hasCheckedIn) {
      btnCheckin.style.display = 'none';
      btnCheckout.style.display = 'block';
    } else {
      btnCheckin.style.display = 'block';
      btnCheckout.style.display = 'none';
    }
  }

  // ========== CHECK-IN BUTTON ==========
  document.getElementById('btn-checkin')?.addEventListener('click', async function() {
    const staffSelect = document.getElementById('staff-select');
    const pinInput = document.getElementById('pin-input');
    const staffId = staffSelect?.value;
    const pin = pinInput?.value || '';

    if (!staffId) {
      showError('Please select a staff member.');
      return;
    }

    // Clear error
    clearError();

    try {
      const record = DB.checkIn(staffId);
      const staff = DB.getStaff().find(s => s.id === staffId);

      // Show confirmation
      showConfirmation(`✓ Checked in, ${staff.name.split(' ')[0]}. ${record.checkIn}`, false);

      // Reset form
      staffSelect.value = '';
      if (pinInput) pinInput.value = '';
      updateButtonState();

      // Refresh UI after 2 seconds
      setTimeout(() => {
        updateButtonState();
      }, 2000);
    } catch (error) {
      showError(error.message);
    }
  });

  // ========== CHECK-OUT BUTTON ==========
  document.getElementById('btn-checkout')?.addEventListener('click', async function() {
    const staffSelect = document.getElementById('staff-select');
    const staffId = staffSelect?.value;

    if (!staffId) {
      showError('Please select a staff member.');
      return;
    }

    clearError();

    try {
      const record = DB.checkOut(staffId);
      const staff = DB.getStaff().find(s => s.id === staffId);

      // Show confirmation
      showConfirmation(`✓ Checked out, ${staff.name.split(' ')[0]}. ${record.checkOut}`, true);

      // Reset form
      staffSelect.value = '';
      updateButtonState();

      // Refresh UI after 2 seconds
      setTimeout(() => {
        updateButtonState();
      }, 2000);
    } catch (error) {
      showError(error.message);
    }
  });

  // ========== STAFF SELECT CHANGE ==========
  document.getElementById('staff-select')?.addEventListener('change', updateButtonState);

  // ========== CONFIRMATION CARD ==========
  function showConfirmation(message, isCheckout = false) {
    // Remove existing confirmation if any
    const existing = document.querySelector('.confirmation-card');
    if (existing) existing.remove();

    const card = document.createElement('div');
    card.className = `confirmation-card ${isCheckout ? 'out' : ''}`;
    card.textContent = message;

    document.body.appendChild(card);

    // Remove after 3 seconds
    setTimeout(() => {
      card.remove();
    }, 3000);
  }

  // ========== ERROR MESSAGE ==========
  function showError(message) {
    const errorContainer = document.getElementById('error-container');
    if (!errorContainer) return;

    errorContainer.innerHTML = `
      <div class="error-message">
        ${message}
      </div>
    `;
  }

  function clearError() {
    const errorContainer = document.getElementById('error-container');
    if (errorContainer) {
      errorContainer.innerHTML = '';
    }
  }

  // ========== UPDATE COMPANY NAME ==========
  function updateCompanyName() {
    const settings = DB.getSettings();
    const companyElement = document.querySelector('.company-name');
    if (companyElement) {
      companyElement.textContent = settings.companyName || 'Attendance System';
    }
  }

  // ========== THEME HANDLING ==========
  function applyTheme(theme) {
    const body = document.body;
    body.className = theme === 'light' ? 'theme-light' : '';
    const toggle = document.getElementById('theme-toggle');
    if (toggle) {
      toggle.textContent = theme === 'light' ? 'Dark Mode' : 'Light Mode';
    }
  }

  function setTheme(theme) {
    DB.updateSettings({ theme });
    applyTheme(theme);
  }

  function toggleTheme() {
    const current = DB.getSettings().theme || 'dark';
    setTheme(current === 'dark' ? 'light' : 'dark');
  }

  // ========== INIT ==========
  function init() {
    populateStaffDropdown();
    updateButtonState();
    updateCompanyName();
    applyTheme(DB.getSettings().theme || 'dark');
    document.getElementById('theme-toggle')?.addEventListener('click', toggleTheme);

    // Listen for storage changes (e.g., from other tabs)
    window.addEventListener('storage', () => {
      populateStaffDropdown();
      updateButtonState();
      updateCompanyName();
      applyTheme(DB.getSettings().theme || 'dark');
    });
  }

  // Run on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
