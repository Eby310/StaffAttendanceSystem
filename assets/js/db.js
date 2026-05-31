/**
 * db.js — Data Layer for Attendance System
 * Handles all localStorage read/write operations with a clean DB interface.
 * Exposes: DB.getStaff(), DB.addStaff(), DB.removeStaff(), DB.getRecords(),
 *          DB.checkIn(), DB.checkOut(), DB.hasCheckedInToday(),
 *          DB.getSettings(), DB.updateSettings(), DB.seed(), DB.clearRecords()
 */

const DB = (() => {
  const KEYS = {
    staff: 'att_staff',
    records: 'att_records',
    settings: 'att_settings'
  };

  // Generate a simple UUID
  const generateId = () => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  // Get current date in YYYY-MM-DD format
  const getToday = () => {
    const d = new Date();
    return d.toISOString().split('T')[0];
  };

  // Format time as HH:MM
  const formatTime = (date = new Date()) => {
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
  };

  // ========== STAFF OPERATIONS ==========
  const getStaff = () => {
    const staff = localStorage.getItem(KEYS.staff);
    return staff ? JSON.parse(staff) : [];
  };

  const addStaff = (obj) => {
    const staff = getStaff();
    const newStaff = {
      id: obj.id || `S${String(staff.length + 1).padStart(3, '0')}`,
      name: obj.name,
      department: obj.department || 'General'
    };
    staff.push(newStaff);
    localStorage.setItem(KEYS.staff, JSON.stringify(staff));
    return newStaff;
  };

  const removeStaff = (id) => {
    let staff = getStaff();
    staff = staff.filter(s => s.id !== id);
    localStorage.setItem(KEYS.staff, JSON.stringify(staff));
  };

  // ========== ATTENDANCE RECORDS ==========
  const getRecords = (filters = {}) => {
    const records = localStorage.getItem(KEYS.records);
    let data = records ? JSON.parse(records) : [];

    if (filters.staffId) {
      data = data.filter(r => r.staffId === filters.staffId);
    }
    if (filters.dateFrom) {
      data = data.filter(r => r.date >= filters.dateFrom);
    }
    if (filters.dateTo) {
      data = data.filter(r => r.date <= filters.dateTo);
    }
    if (filters.date) {
      data = data.filter(r => r.date === filters.date);
    }

    return data;
  };

  const checkIn = (staffId) => {
    const records = localStorage.getItem(KEYS.records);
    const data = records ? JSON.parse(records) : [];
    const today = getToday();
    const staff = getStaff().find(s => s.id === staffId);

    if (!staff) throw new Error('Staff not found');

    // Check if already checked in today
    const todayRecord = data.find(r => r.staffId === staffId && r.date === today);
    if (todayRecord && todayRecord.checkIn) {
      throw new Error('Already checked in today');
    }

    const now = new Date();
    const checkInTime = formatTime(now);
    const lateThreshold = DB.getSettings().lateThreshold || '09:00';
    const isLate = checkInTime > lateThreshold;

    const record = {
      id: generateId(),
      staffId: staffId,
      name: staff.name,
      date: today,
      checkIn: checkInTime,
      checkOut: null,
      status: isLate ? 'late' : 'present'
    };

    if (todayRecord) {
      Object.assign(todayRecord, record);
    } else {
      data.push(record);
    }

    localStorage.setItem(KEYS.records, JSON.stringify(data));
    return record;
  };

  const checkOut = (staffId) => {
    const records = localStorage.getItem(KEYS.records);
    const data = records ? JSON.parse(records) : [];
    const today = getToday();

    const todayRecord = data.find(r => r.staffId === staffId && r.date === today);
    if (!todayRecord) throw new Error('No check-in record for today');

    todayRecord.checkOut = formatTime();
    localStorage.setItem(KEYS.records, JSON.stringify(data));
    return todayRecord;
  };

  const hasCheckedInToday = (staffId) => {
    const today = getToday();
    const record = getRecords({ staffId, date: today }).find(r => r.checkIn);
    return !!record;
  };

  const getHoursWorked = (record) => {
    if (!record.checkIn || !record.checkOut) return null;
    const [inH, inM] = record.checkIn.split(':').map(Number);
    const [outH, outM] = record.checkOut.split(':').map(Number);
    const inMinutes = inH * 60 + inM;
    const outMinutes = outH * 60 + outM;
    const diff = outMinutes - inMinutes;
    return (diff / 60).toFixed(2);
  };

  // ========== SETTINGS ==========
  const getSettings = () => {
    const settings = localStorage.getItem(KEYS.settings);
    return settings ? JSON.parse(settings) : {
      companyName: 'Sunrise Academy',
      lateThreshold: '09:00',
      adminPin: '0000',
      theme: 'dark'
    };
  };

  const updateSettings = (obj) => {
    const current = getSettings();
    const updated = { ...current, ...obj };
    localStorage.setItem(KEYS.settings, JSON.stringify(updated));
    return updated;
  };

  // ========== SEED & CLEAR ==========
  const seed = () => {
    const staffList = [
      { id: 'S001', name: 'Chidi Okafor', department: 'Operations' },
      { id: 'S002', name: 'Amina Bello', department: 'Finance' },
      { id: 'S003', name: 'Tunde Adeyemi', department: 'HR' },
      { id: 'S004', name: 'Ngozi Eze', department: 'Admin' },
      { id: 'S005', name: 'Emeka Obi', department: 'IT' },
      { id: 'S006', name: 'Fatima Suleiman', department: 'Operations' }
    ];

    localStorage.setItem(KEYS.staff, JSON.stringify(staffList));

    // Generate 30 days of realistic attendance
    const records = [];
    const today = new Date();
    const lateThreshold = 9 * 60; // 9:00 AM in minutes

    for (let daysBack = 29; daysBack >= 0; daysBack--) {
      const date = new Date(today);
      date.setDate(date.getDate() - daysBack);
      const dayOfWeek = date.getDay();

      // Skip weekends
      if (dayOfWeek === 0 || dayOfWeek === 6) continue;

      const dateStr = date.toISOString().split('T')[0];

      staffList.forEach((staff, idx) => {
        // Realistic patterns: 80% present, 10% late, 10% absent
        const rand = Math.random();
        if (rand < 0.8) {
          // Present
          const checkInMinutes = 460 + Math.floor(Math.random() * 110); // 7:40 to 9:50
          const checkInHours = Math.floor(checkInMinutes / 60);
          const checkInMins = checkInMinutes % 60;
          const checkInTime = `${String(checkInHours).padStart(2, '0')}:${String(checkInMins).padStart(2, '0')}`;

          const checkOutMinutes = 1000 + Math.floor(Math.random() * 110); // 16:40 to 18:50
          const checkOutHours = Math.floor(checkOutMinutes / 60);
          const checkOutMins = checkOutMinutes % 60;
          const checkOutTime = `${String(checkOutHours).padStart(2, '0')}:${String(checkOutMins).padStart(2, '0')}`;

          const status = checkInMinutes > lateThreshold ? 'late' : 'present';

          records.push({
            id: generateId(),
            staffId: staff.id,
            name: staff.name,
            date: dateStr,
            checkIn: checkInTime,
            checkOut: checkOutTime,
            status: status
          });
        } else if (rand < 0.9) {
          // Late
          const checkInMinutes = 540 + Math.floor(Math.random() * 60); // 9:00 to 10:00
          const checkInHours = Math.floor(checkInMinutes / 60);
          const checkInMins = checkInMinutes % 60;
          const checkInTime = `${String(checkInHours).padStart(2, '0')}:${String(checkInMins).padStart(2, '0')}`;

          const checkOutMinutes = 1000 + Math.floor(Math.random() * 110);
          const checkOutHours = Math.floor(checkOutMinutes / 60);
          const checkOutMins = checkOutMinutes % 60;
          const checkOutTime = `${String(checkOutHours).padStart(2, '0')}:${String(checkOutMins).padStart(2, '0')}`;

          records.push({
            id: generateId(),
            staffId: staff.id,
            name: staff.name,
            date: dateStr,
            checkIn: checkInTime,
            checkOut: checkOutTime,
            status: 'late'
          });
        }
        // else: absent - no record
      });
    }

    localStorage.setItem(KEYS.records, JSON.stringify(records));
    updateSettings({
      companyName: 'Sunrise Academy',
      lateThreshold: '09:00',
      adminPin: '0000',
      theme: 'dark'
    });
  };

  const clearRecords = () => {
    localStorage.setItem(KEYS.records, JSON.stringify([]));
  };

  // ========== INITIALIZATION ==========
  // Auto-seed if empty
  if (!localStorage.getItem(KEYS.staff)) {
    seed();
  }

  return {
    getStaff,
    addStaff,
    removeStaff,
    getRecords,
    checkIn,
    checkOut,
    hasCheckedInToday,
    getHoursWorked,
    getSettings,
    updateSettings,
    seed,
    clearRecords,
    getToday
  };
})();
