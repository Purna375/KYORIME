# Placement Officer Portal

## Overview
The Placement Officer Portal is a dedicated management system for college placement officers to monitor and track student performance, generate reports, and manage college-specific announcements.

## Features

### 🏠 Dashboard
- Real-time statistics of students from your college
- Performance trends and analytics
- Skill distribution charts
- Quick action buttons

### 👥 Students Management
- View all students from your college
- Advanced filtering (Year, Branch, Status)
- Search by name or email
- Export student data to CSV
- View individual student performance metrics

### 📊 Analytics
- Monthly performance trends
- Skill assessment radar charts
- Branch-wise performance comparison
- Year-wise student distribution
- Comprehensive data visualizations

### 📋 Reports
- Generate various report types:
  - Student Performance Report
  - Competition Participation Report
  - Skill Assessment Report
  - Placement Readiness Report
  - Branch-wise Comparison
  - Custom Reports with filters
- Date range and filter-based report generation
- Download reports in CSV/PDF format

### 📢 Announcements
- Create and send announcements to college students
- Priority levels (High, Normal, Low)
- View announcement history
- Real-time notification delivery

### ⚙️ Settings
- Update profile information
- Change password securely
- View account information
- Manage preferences

## Technology Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: JavaScript (ES6+)
- **Styling**: Tailwind CSS
- **UI Components**: Custom components with Framer Motion animations
- **Charts**: Recharts
- **Icons**: Tabler Icons
- **Notifications**: React Toastify
- **API Client**: Custom API wrapper with axios-like interface

## Getting Started

### Prerequisites
- Node.js 18+ installed
- Backend API running on https://kyorime.vercel.app
- Admin must create your placement officer account first

### Installation

1. Navigate to the placement-officer directory:
```bash
cd placement-officer
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
# .env.local
NEXT_PUBLIC_API_URL=https://kyorime.vercel.app
```

4. Run the development server:
```bash
npm run dev
```

The portal will be available at **https://kyorime-tnze.vercel.app**

### Production Build

```bash
npm run build
npm start
```

## Project Structure

```
placement-officer/
├── app/                      # Next.js App Router pages
│   ├── login/               # Login page
│   ├── dashboard/           # Dashboard with analytics
│   ├── students/            # Student management
│   ├── analytics/           # Detailed analytics
│   ├── reports/             # Report generation
│   ├── announcements/       # Announcements management
│   ├── settings/            # Profile & settings
│   ├── layout.js            # Root layout with auth guard
│   ├── page.js              # Home redirect
│   └── globals.css          # Global styles
├── components/              # React components
│   ├── OfficerGuard.jsx    # Authentication guard
│   ├── OfficerSidebar.jsx  # Navigation sidebar
│   └── ui/                  # UI components
│       └── sidebar.jsx      # Sidebar base component
├── lib/                     # Utilities & libraries
│   ├── api.js              # API client
│   └── utils.js            # Utility functions
├── public/                  # Static assets
├── .env.local              # Environment variables
├── jsconfig.json           # JavaScript config
├── next.config.mjs         # Next.js config
├── package.json            # Dependencies
└── README.md               # This file
```

## Authentication Flow

1. Admin creates placement officer account via Admin Panel
2. Officer receives email with login credentials
3. Officer logs in at `/login` page
4. JWT token stored in localStorage
5. `OfficerGuard` component protects all authenticated routes
6. Auto-redirect to login if token expires

## API Endpoints Used

- `POST /api/placement-officer/login` - Login
- `GET /api/placement-officer/dashboard/stats` - Dashboard statistics
- `GET /api/placement-officer/students` - Get students list
- `GET /api/placement-officer/students/:id` - Get student details
- `GET /api/placement-officer/analytics` - Get analytics data
- `POST /api/placement-officer/reports/generate` - Generate report
- `GET /api/placement-officer/announcements` - Get announcements
- `POST /api/placement-officer/announcements` - Create announcement
- `GET /api/placement-officer/profile` - Get profile
- `PUT /api/placement-officer/profile` - Update profile
- `PUT /api/placement-officer/profile/password` - Change password

## Key Features Details

### Role-Based Access
- Only placement officers can access this portal
- Data filtered by college automatically
- Cannot view students from other colleges

### Data Security
- JWT token-based authentication
- Automatic token refresh
- Secure API communication
- Row-level security at database level

### Real-time Updates
- Dashboard refreshes every 30 seconds
- Real-time statistics
- Live student count updates

### Responsive Design
- Mobile-friendly interface
- Collapsible sidebar
- Touch-optimized controls
- Works on all screen sizes

## Color Theme

The portal uses a dark theme matching the admin panel:

- **Primary Blue**: `#3b82f6` (Buttons, Active states)
- **Background**: `#0a0a0a` (Main background)
- **Secondary**: `#1f2937` (Cards, panels)
- **Borders**: `#374151` (Subtle borders)
- **Text**: `#ffffff` (Primary text)
- **Muted**: `#9ca3af` (Secondary text)

## Common Issues & Solutions

### 1. "API request failed"
- Ensure backend is running on port 5000
- Check `NEXT_PUBLIC_API_URL` in `.env.local`
- Verify your login credentials

### 2. "Unauthorized" errors
- Your token may have expired - log in again
- Check if admin has activated your account

### 3. No students showing
- Ensure students have selected your college in their profile
- Check database connection
- Verify college name matches exactly

### 4. Charts not rendering
- Ensure recharts is installed: `npm install recharts`
- Check browser console for errors

## Development Notes

### Adding New Features
1. Create new page in `app/` directory
2. Add route to sidebar in `components/OfficerSidebar.jsx`
3. Add API method in `lib/api.js`
4. Use existing UI patterns for consistency

### Custom Styling
- Use Tailwind CSS classes
- Follow existing color scheme
- Maintain dark theme consistency

### API Integration
- All API calls go through `lib/api.js`
- Auto-handles authentication headers
- Auto-redirects on 401 errors

## Support

For issues or questions:
1. Check backend logs for API errors
2. Review browser console for frontend errors
3. Verify database connection
4. Contact system administrator

---

**Version**: 1.0.0  
**Last Updated**: February 2026  
**Port**: 3002


This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
