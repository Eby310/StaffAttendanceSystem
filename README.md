# Attendance System — Staff Check-In & Admin Dashboard

A complete, offline-capable staff attendance and check-in web application built with vanilla HTML, CSS, and JavaScript. Perfect for small Nigerian businesses and schools.

**Zero setup. Zero dependencies. Zero build steps.**

---

## 🚀 Quick Start

1. **Download** or extract the project folder
2. **Open** `index.html` in your web browser (or any modern browser)
3. **Done!** The app works offline, uses localStorage for data persistence

No installation, no server, no build process required.

---

## 📁 Project Structure

```
attendance-system/
├── index.html                 # Staff check-in kiosk page
├── admin/
│   └── index.html             # Admin dashboard (PIN protected)
├── assets/
│   ├── css/
│   │   ├── main.css           # Shared design tokens, resets, typography
│   │   ├── checkin.css        # Staff check-in page styles
│   │   └── dashboard.css      # Admin dashboard styles
│   ├── js/
│   │   ├── db.js              # Data layer (localStorage wrapper)
│   │   ├── checkin.js         # Check-in page logic
│   │   ├── dashboard.js       # Dashboard rendering & interactivity
│   │   └── export.js          # CSV export functionality
│   └── icons/
│       └── favicon.svg        # Green checkmark favicon
└── README.md                  # This file
```

---

## ✨ Features

### Staff Check-In Page (`/`)

- **Company branding** — Editable company name displayed at the top
- **Live clock** — Shows current time and date, updates every second
- **Staff dropdown** — Pre-populated from admin-added staff list
- **Optional PIN** — 4-digit identity confirmation (optional)
- **Check-In/Check-Out buttons** — Toggles based on today's status
- **Visual confirmation** — Green success card slides up with staff name and time
- **Admin link** — Bottom link to PIN-protected admin dashboard
- **Light / Dark mode toggle** — Switch theme to suit your workspace
- **Mobile-first** — Perfectly optimized for tablets and kiosks

### Admin Dashboard (`/admin/`)

#### 🔐 Login

- PIN-protected access (default PIN: `0000`)
- Configurable PIN through settings
- Session-based login (survives page refresh)

#### Overview Tab

- **Summary cards** — Total staff, present today, late today, absent today
- **7-day trend chart** — Pure CSS bar chart showing attendance patterns
- **Today's list** — Quick view of everyone who checked in today with status

#### Attendance Tab

- **Full attendance table** — Name, date, check-in, check-out, hours worked, status
- **Powerful filters**:
  - Today / This Week / This Month / Custom date range
  - Search by staff name
- **Status badges** — Color-coded: green (present), amber (late), red (absent)
- **CSV export** — Download filtered data as .csv
- **Pagination** — 20 rows per page

#### Staff Tab

- **Staff directory** — All staff with ID, department, date added
- **Attendance percentage** — Current month attendance % for each staff
- **Add staff** — Inline form to add new staff members
- **Delete staff** — With confirmation prompt

#### Settings Tab

- **Company name** — Change branding across both pages
- **Late threshold** — Customize "late arrival" time (default 9:00 AM)
- **Admin PIN** — Change admin password
- **Data management** — Clear all records or re-seed demo data with one click

---

## 💾 Data Storage

All data is stored in **browser localStorage** (no server required):

### Staff List

```javascript
att_staff: [
  { id: "S001", name: "Chidi Okafor", department: "Operations" },
  { id: "S002", name: "Amina Bello", department: "Finance" },
  // ...
];
```

### Attendance Records

```javascript
att_records: [
  {
    id: "uuid",
    staffId: "S001",
    name: "Chidi Okafor",
    date: "2025-05-01",
    checkIn: "08:45",
    checkOut: "17:30",
    status: "present" | "late" | "absent",
  },
  // ...
];
```

### Settings

```javascript
att_settings: {
  companyName: "Sunrise Academy",
  lateThreshold: "09:00",
  adminPin: "0000"
}
```

---

## 🎨 Design & Colors

Built with a professional dark theme (Google 2021 style):

- **Background** — Navy (#0A1628)
- **Surface** — Dark slate (#111E35)
- **Accent** — Electric green (#00E87A)
- **Text** — Light blue (#F0F4FF)
- **Late** — Amber (#F59E0B)
- **Absent** — Red (#EF4444)

Typography: **Syne** (headings) + **Outfit** (UI) from Google Fonts

---

## 🔑 Default Credentials

| Item       | Value                                   |
| ---------- | --------------------------------------- |
| Admin PIN  | `0000`                                  |
| Demo Staff | 6 pre-loaded staff members              |
| Demo Data  | 30 days of realistic attendance records |

---

## 🧪 Demo Data

On first load, the app auto-generates:

- **6 staff members** with realistic Nigerian names
- **30 days** of attendance records with realistic patterns:
  - ~80% present
  - ~10% late arrivals
  - ~10% absences
  - No records on weekends

To reset demo data: **Settings → Re-seed Demo Data**

---

## 📤 CSV Export

Click **"Export CSV"** on the Attendance tab to download filtered data:

```
Name,Date,Check-In Time,Check-Out Time,Hours Worked,Status
Chidi Okafor,2025-05-01,08:45,17:30,8.75,present
Amina Bello,2025-05-01,09:15,17:45,8.50,late
```

---

## 🔒 Security Notes

- **Session-based login** — Logout by closing the browser or clearing session storage
- **PIN-only auth** — Consider stronger auth if deployed to sensitive environments
- **localStorage limitation** — Data persists per domain. Different domains = different data
- **No encryption** — localStorage data is accessible via browser DevTools (as intended for this use case)

---

## 📱 Browser Compatibility

Works in all modern browsers:

- ✅ Chrome / Edge (60+)
- ✅ Firefox (55+)
- ✅ Safari (12+)
- ✅ Mobile browsers (iOS Safari, Chrome mobile)

---

## ⚙️ Customization

### Change Company Name

1. Go to **Admin Dashboard → Settings**
2. Update "Company Name"
3. Click "Save Settings"
4. Changes appear instantly across both pages

### Change Late Threshold

1. Go to **Admin Dashboard → Settings**
2. Adjust "Late Arrival Threshold"
3. Click "Save Settings"
4. Future check-ins after this time will be marked as "late"

### Change Admin PIN

1. Go to **Admin Dashboard → Settings**
2. Enter current PIN and new PIN
3. Click "Change PIN"
4. New PIN takes effect immediately

---

## 🎯 Use Cases

✅ **Kiosk mode** — Display `index.html` on a shared tablet in the office  
✅ **Staff phones** — Each staff member opens `index.html` on their phone  
✅ **Multi-office** — Run separate instances (different URLs/folders) for each location  
✅ **Backup system** — Works completely offline, no internet required  
✅ **School attendance** — Adapted for teachers, students, or daily staff  
✅ **Visitor tracking** — Extend the staff list to include visitor names

---

## 🚫 Limitations & Considerations

- **Single browser/device** — Staff attendance is per-device (can check in multiple times on different devices)
- **No photo verification** — PIN is optional, not enforced
- **Data loss** — Clearing browser cache deletes all records (export CSV for backup)
- **No cloud sync** — Data stays local to the browser
- **Mobile-first design** — Works on desktop but optimized for mobile/tablet

---

## 💡 Tips

1. **Regular exports** — Periodically export CSV data for records/backup
2. **PIN security** — Change default PIN in Settings for production use
3. **Kiosk setup** — Use browser fullscreen mode on shared tablets (F11)
4. **Backup data** — Keep exported CSVs in a shared folder or cloud storage
5. **Test first** — Verify on target devices before rolling out to staff

---

## 📄 License

Built for small businesses and schools. Free to use, modify, and distribute.

---

## 🤝 Support

**Question or issue?** Check:

1. Browser console for error messages (F12)
2. That you're opening the correct HTML file
3. That JavaScript is enabled in your browser
4. That localStorage is available (private browsing may limit it)

---

**Made with ❤️ for Nigerian businesses and schools.**
#   S t a f f A t t e n d a n c e S y s t e m  
 