/**
 * dashboard.js — Admin dashboard rendering, filtering, search, and interactivity
 * Handles tab switching, table rendering, filtering, and settings management
 */

(function() {
  let currentPage = 1;
  const pageSize = 20;
  let currentTab = 'overview';
  let currentFilters = {
    dateRange: 'today'
  };

  // ========== TAB SWITCHING ==========
  function switchTab(tabName) {
    currentTab = tabName;
    currentPage = 1;

    // Update tab content visibility
    document.querySelectorAll('.tab-content').forEach(tab => {
      tab.classList.remove('active');
    });
    document.getElementById(`tab-${tabName}`)?.classList.add('active');

    // Update nav button state
    document.querySelectorAll('.nav-btn, .mobile-nav-btn').forEach(btn => {
      btn.classList.remove('active');
    });
    document.querySelectorAll(`[data-tab="${tabName}"]`).forEach(btn => {
      btn.classList.add('active');
    });

    // Render tab-specific content
    if (tabName === 'overview') {
      renderOverview();
    } else if (tabName === 'attendance') {
      renderAttendance();
    } else if (tabName === 'staff') {
      renderStaffTable();
    } else if (tabName === 'settings') {
      renderSettings();
    }
  }

  // ========== OVERVIEW TAB ==========
  function renderOverview() {
    const today = DB.getToday();
    const staff = DB.getStaff();
    const todayRecords = DB.getRecords({ date: today });

    // Calculate stats
    const present = todayRecords.filter(r => r.status === 'present').length;
    const late = todayRecords.filter(r => r.status === 'late').length;
    const absent = staff.length - todayRecords.length;

    // Update summary cards
    document.getElementById('total-staff').textContent = staff.length;
    document.getElementById('present-today').textContent = present;
    document.getElementById('late-today').textContent = late;
    document.getElementById('absent-today').textContent = absent;

    // Render 7-day trend
    renderSevenDayTrend();

    // Render today's list
    renderTodaysList(todayRecords);
  }

  function renderSevenDayTrend() {
    const today = new Date();
    const days = [];
    const presentCounts = [];

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });

      const records = DB.getRecords({ date: dateStr });
      const presentCount = records.filter(r => r.checkIn).length;

      days.push(dayName);
      presentCounts.push(presentCount);
    }

    const maxCount = Math.max(...presentCounts, 1);
    const chartHTML = days.map((day, idx) => {
      const percentage = (presentCounts[idx] / maxCount) * 100;
      return `
        <div class="bar-item">
          <div class="bar" style="height: ${percentage}%;" title="${presentCounts[idx]} present"></div>
          <div class="bar-label">${day}</div>
          <div class="bar-value">${presentCounts[idx]}</div>
        </div>
      `;
    }).join('');

    const chartContainer = document.getElementById('seven-day-chart');
    if (chartContainer) {
      chartContainer.innerHTML = chartHTML;
    }
  }

  function renderTodaysList(records) {
    const tbody = document.getElementById('todays-list-tbody');
    if (!tbody) return;

    tbody.innerHTML = '';

    records.forEach(record => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${record.name}</td>
        <td>${record.checkIn || '—'}</td>
        <td><span class="badge badge--${record.status}">${record.status}</span></td>
      `;
      tbody.appendChild(row);
    });

    if (records.length === 0) {
      tbody.innerHTML = '<tr><td colspan="3" style="text-align: center; color: var(--color-text-muted);">No records yet</td></tr>';
    }
  }

  // ========== ATTENDANCE TAB ==========
  function renderAttendance() {
    const dateRangeSelect = document.getElementById('date-range-filter');
    const startDateInput = document.getElementById('custom-start-date');
    const endDateInput = document.getElementById('custom-end-date');
    const searchInput = document.getElementById('search-filter');

    // Get filters
    const range = dateRangeSelect?.value || 'today';
    const search = searchInput?.value || '';

    let dateFrom, dateTo;
    const today = new Date();

    if (range === 'today') {
      dateFrom = dateTo = DB.getToday();
    } else if (range === 'week') {
      dateTo = DB.getToday();
      dateFrom = new Date(today);
      dateFrom.setDate(dateFrom.getDate() - 6);
      dateFrom = dateFrom.toISOString().split('T')[0];
    } else if (range === 'month') {
      dateTo = DB.getToday();
      dateFrom = new Date(today);
      dateFrom.setMonth(dateFrom.getMonth() - 1);
      dateFrom = dateFrom.toISOString().split('T')[0];
    } else if (range === 'custom') {
      dateFrom = startDateInput?.value || DB.getToday();
      dateTo = endDateInput?.value || DB.getToday();
    }

    let records = DB.getRecords({ dateFrom, dateTo });

    // Filter by search
    if (search) {
      records = records.filter(r => r.name.toLowerCase().includes(search.toLowerCase()));
    }

    // Sort by date desc, then by name
    records.sort((a, b) => {
      if (a.date !== b.date) return b.date.localeCompare(a.date);
      return a.name.localeCompare(b.name);
    });

    // Pagination
    const totalPages = Math.ceil(records.length / pageSize);
    const start = (currentPage - 1) * pageSize;
    const pageRecords = records.slice(start, start + pageSize);

    renderAttendanceTable(pageRecords);
    renderPagination(totalPages, 'attendance');
  }

  function renderAttendanceTable(records) {
    const tbody = document.getElementById('attendance-tbody');
    if (!tbody) return;

    tbody.innerHTML = '';

    records.forEach(record => {
      const hoursWorked = DB.getHoursWorked(record) || '—';
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${record.name}</td>
        <td>${record.date}</td>
        <td>${record.checkIn || '—'}</td>
        <td>${record.checkOut || '—'}</td>
        <td>${hoursWorked}</td>
        <td><span class="badge badge--${record.status || 'neutral'}">${record.status || 'absent'}</span></td>
      `;
      tbody.appendChild(row);
    });

    if (records.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: var(--color-text-muted);">No records</td></tr>';
    }
  }

  function renderPagination(totalPages, tab) {
    const paginationContainer = document.getElementById(`pagination-${tab}`);
    if (!paginationContainer || totalPages <= 1) {
      if (paginationContainer) paginationContainer.innerHTML = '';
      return;
    }

    let html = '';
    for (let i = 1; i <= Math.min(totalPages, 10); i++) {
      html += `
        <button class="${i === currentPage ? 'active' : ''}" onclick="window.switchPageAttendance(${i})">
          ${i}
        </button>
      `;
    }

    paginationContainer.innerHTML = html;
  }

  // ========== STAFF TAB ==========
  function renderStaffTable() {
    const staff = DB.getStaff();
    const tbody = document.getElementById('staff-tbody');
    if (!tbody) return;

    tbody.innerHTML = '';

    staff.forEach(s => {
      // Calculate attendance percentage
      const today = new Date();
      const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
      const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0);

      const monthStart_str = monthStart.toISOString().split('T')[0];
      const monthEnd_str = monthEnd.toISOString().split('T')[0];

      const monthRecords = DB.getRecords({
        staffId: s.id,
        dateFrom: monthStart_str,
        dateTo: monthEnd_str
      });

      const workingDays = getWorkingDaysInMonth(monthStart, monthEnd);
      const present = monthRecords.filter(r => r.checkIn).length;
      const percentage = workingDays > 0 ? Math.round((present / workingDays) * 100) : 0;

      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${s.name}</td>
        <td>${s.id}</td>
        <td>${s.department}</td>
        <td>${s.dateAdded || 'N/A'}</td>
        <td><span class="badge badge--present">${percentage}%</span></td>
        <td>
          <div class="staff-actions">
            <button class="btn-small btn-delete" onclick="window.deleteStaff('${s.id}')">Delete</button>
          </div>
        </td>
      `;
      tbody.appendChild(row);
    });
  }

  function getWorkingDaysInMonth(start, end) {
    let count = 0;
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const day = d.getDay();
      if (day !== 0 && day !== 6) count++;
    }
    return count;
  }

  // ========== ADD STAFF FORM ==========
  document.getElementById('btn-add-staff')?.addEventListener('click', function() {
    const form = document.getElementById('add-staff-form');
    form?.classList.toggle('hidden');
  });

  document.getElementById('btn-save-staff')?.addEventListener('click', function() {
    const nameInput = document.getElementById('staff-name');
    const idInput = document.getElementById('staff-id');
    const deptInput = document.getElementById('staff-department');

    const name = nameInput?.value.trim();
    const id = idInput?.value.trim();
    const dept = deptInput?.value.trim();

    if (!name) {
      alert('Please enter staff name');
      return;
    }

    DB.addStaff({
      id: id || undefined,
      name: name,
      department: dept || 'General'
    });

    nameInput.value = '';
    idInput.value = '';
    deptInput.value = '';
    document.getElementById('add-staff-form')?.classList.add('hidden');

    renderStaffTable();
  });

  // ========== DELETE STAFF ==========
  window.deleteStaff = function(staffId) {
    const confirmed = confirm('Are you sure you want to delete this staff member?');
    if (confirmed) {
      DB.removeStaff(staffId);
      renderStaffTable();
    }
  };

  // ========== SETTINGS TAB ==========
  function renderSettings() {
    const settings = DB.getSettings();

    const companyInput = document.getElementById('settings-company');
    const lateHourInput = document.getElementById('settings-late-hour');
    const lateMinInput = document.getElementById('settings-late-min');

    if (companyInput) companyInput.value = settings.companyName || '';

    if (lateHourInput && lateMinInput) {
      const [hour, min] = (settings.lateThreshold || '09:00').split(':');
      lateHourInput.value = hour;
      lateMinInput.value = min;
    }
  }

  document.getElementById('btn-save-settings')?.addEventListener('click', function() {
    const companyInput = document.getElementById('settings-company');
    const lateHourInput = document.getElementById('settings-late-hour');
    const lateMinInput = document.getElementById('settings-late-min');

    const company = companyInput?.value.trim() || 'Sunrise Academy';
    const lateThreshold = `${lateHourInput?.value}:${lateMinInput?.value}`;

    DB.updateSettings({
      companyName: company,
      lateThreshold: lateThreshold
    });

    // Update company name in header
    document.querySelector('.header-company').textContent = company;

    alert('Settings saved successfully');
  });

  document.getElementById('btn-change-pin')?.addEventListener('click', function() {
    const currentPin = document.getElementById('current-pin')?.value;
    const newPin = document.getElementById('new-pin')?.value;
    const confirmPin = document.getElementById('confirm-pin')?.value;

    const settings = DB.getSettings();

    if (currentPin !== settings.adminPin) {
      alert('Current PIN is incorrect');
      return;
    }

    if (newPin !== confirmPin) {
      alert('New PIN confirmation does not match');
      return;
    }

    DB.updateSettings({ adminPin: newPin });
    alert('PIN changed successfully');

    document.getElementById('current-pin').value = '';
    document.getElementById('new-pin').value = '';
    document.getElementById('confirm-pin').value = '';
  });

  document.getElementById('btn-clear-data')?.addEventListener('click', function() {
    const confirmed = confirm('Are you sure? This will clear all attendance records for today and earlier.');
    if (confirmed) {
      const confirmed2 = confirm('This action cannot be undone. Click OK again to confirm.');
      if (confirmed2) {
        DB.clearRecords();
        alert('All attendance data cleared');
        renderOverview();
      }
    }
  });

  document.getElementById('btn-seed-demo')?.addEventListener('click', function() {
    const confirmed = confirm('Re-seed demo data? This will clear all existing data.');
    if (confirmed) {
      DB.seed();
      alert('Demo data re-seeded');
      renderOverview();
    }
  });

  // ========== EXPORT ==========
  document.getElementById('btn-export-csv')?.addEventListener('click', function() {
    const dateRangeSelect = document.getElementById('date-range-filter');
    const startDateInput = document.getElementById('custom-start-date');
    const endDateInput = document.getElementById('custom-end-date');
    const searchInput = document.getElementById('search-filter');

    const range = dateRangeSelect?.value || 'today';
    const search = searchInput?.value || '';

    let dateFrom, dateTo;
    const today = new Date();

    if (range === 'today') {
      dateFrom = dateTo = DB.getToday();
    } else if (range === 'week') {
      dateTo = DB.getToday();
      dateFrom = new Date(today);
      dateFrom.setDate(dateFrom.getDate() - 6);
      dateFrom = dateFrom.toISOString().split('T')[0];
    } else if (range === 'month') {
      dateTo = DB.getToday();
      dateFrom = new Date(today);
      dateFrom.setMonth(dateFrom.getMonth() - 1);
      dateFrom = dateFrom.toISOString().split('T')[0];
    } else if (range === 'custom') {
      dateFrom = startDateInput?.value || DB.getToday();
      dateTo = endDateInput?.value || DB.getToday();
    }

    let records = DB.getRecords({ dateFrom, dateTo });

    if (search) {
      records = records.filter(r => r.name.toLowerCase().includes(search.toLowerCase()));
    }

    const fileName = `attendance-${DB.getToday()}.csv`;
    ExportModule.exportAttendanceTable(records, fileName);
  });

  // ========== FILTER CHANGE LISTENERS ==========
  document.getElementById('date-range-filter')?.addEventListener('change', function() {
    currentPage = 1;
    renderAttendance();
  });

  document.getElementById('search-filter')?.addEventListener('input', function() {
    currentPage = 1;
    renderAttendance();
  });

  document.getElementById('custom-start-date')?.addEventListener('change', function() {
    currentPage = 1;
    renderAttendance();
  });

  document.getElementById('custom-end-date')?.addEventListener('change', function() {
    currentPage = 1;
    renderAttendance();
  });

  // ========== TAB BUTTON LISTENERS ==========
  document.querySelectorAll('[data-tab]').forEach(btn => {
    btn.addEventListener('click', function() {
      const tabName = this.getAttribute('data-tab');
      switchTab(tabName);
    });
  });

  // ========== GLOBAL FUNCTIONS ==========
  window.switchPageAttendance = function(pageNum) {
    currentPage = pageNum;
    renderAttendance();
  };

  window.switchTab = switchTab;

  // ========== UPDATE COMPANY NAME IN HEADER ==========
  function updateHeaderCompanyName() {
    const settings = DB.getSettings();
    const headerCompanyElement = document.querySelector('.header-company');
    if (headerCompanyElement) {
      headerCompanyElement.textContent = settings.companyName || 'Attendance System';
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

  // ========== INITIALIZATION ==========
  function init() {
    updateHeaderCompanyName();
    applyTheme(DB.getSettings().theme || 'dark');
    document.getElementById('theme-toggle')?.addEventListener('click', toggleTheme);
    switchTab('overview');

    // Listen for storage changes
    window.addEventListener('storage', () => {
      updateHeaderCompanyName();
      applyTheme(DB.getSettings().theme || 'dark');
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
