/**
 * export.js — CSV export and report generation
 * Handles exporting filtered attendance data as CSV
 */

const ExportModule = (() => {
  const generateCSV = (records) => {
    if (!records || records.length === 0) {
      return 'Name,Date,Check-In Time,Check-Out Time,Hours Worked,Status\n';
    }

    // Header
    let csv = 'Name,Date,Check-In Time,Check-Out Time,Hours Worked,Status\n';

    // Rows
    records.forEach(record => {
      const hoursWorked = DB.getHoursWorked(record) || 'N/A';
      const row = [
        `"${record.name}"`,
        record.date,
        record.checkIn || 'N/A',
        record.checkOut || 'N/A',
        hoursWorked,
        record.status || 'N/A'
      ].join(',');

      csv += row + '\n';
    });

    return csv;
  };

  const downloadCSV = (filename = 'attendance-export.csv', records) => {
    const csv = generateCSV(records);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');

    if (link.download !== undefined) {
      // Create URL object for blob
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', filename);
      link.style.visibility = 'hidden';

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // Clean up URL
      setTimeout(() => URL.revokeObjectURL(url), 100);
    }
  };

  const exportAttendanceTable = (records, filename = 'attendance-export.csv') => {
    downloadCSV(filename, records);
  };

  return {
    generateCSV,
    downloadCSV,
    exportAttendanceTable
  };
})();
