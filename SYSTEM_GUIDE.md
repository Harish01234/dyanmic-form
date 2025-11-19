# Dynamic Registration System - User Guide

## Overview
A complete registration portal system with admin management, dynamic form creation, and automated certificate generation with customizable certificate fields.

## Features
- **Admin Portal**: Secure login and dashboard for managing registration forms
- **Dynamic Form Builder**: Create custom forms with multiple field types
- **Public Registration**: Users can fill out forms and receive certificates
- **Certificate Generation**: Automatic PDF certificate generation upon form submission
- **Certificate Customization**: Choose which fields appear on certificates
- **Database Storage**: All data stored securely in Supabase

## Admin Access
- **URL**: `/admin/login`
- **Email**: `admin@test.com`
- **Password**: `123456`

## How to Use

### For Admins

1. **Login**
   - Navigate to `/admin/login`
   - Enter credentials (admin@test.com / 123456)
   - Click "Sign In"

2. **Create a New Form**
   - From the dashboard, click "Create New Form"
   - Enter form name and description
   - Add fields using the form builder:
     - Text fields
     - Email fields
     - Text areas
     - Dropdowns (Select)
     - Radio buttons
     - Checkboxes
   - For each field, configure:
     - Label
     - Type
     - Placeholder (optional)
     - Options (for dropdowns, radio, checkboxes - add one per line)
     - Required status
   - **Certificate Customization**: Select which fields should appear on the certificate
   - Toggle "Publish form" to make it visible to users
   - Click "Create Form"

3. **Adding Options to Fields**
   When creating Select, Radio, or Checkbox fields:
   - In the Field Editor, you'll see an "Options" textarea
   - Add each option on a **new line** (press Enter after each option)
   - Example:
     ```
     Beginner
     Intermediate
     Advanced
     Expert
     ```
   - A preview will show all your options as badges below the textarea
   - For **Dropdowns (Select)**: User can select ONE option
   - For **Radio Buttons**: User can select ONE option
   - For **Checkboxes**: User can select MULTIPLE options

4. **Manage Forms**
   - View all forms on the dashboard
   - Edit forms by clicking "Edit"
   - View submissions by clicking "View"
   - Delete forms by clicking the trash icon

5. **View Submissions**
   - Click "View" on any form card
   - See all submissions with timestamps
   - Download certificates for any submission (regenerates with current settings)
   - Check certificate generation status

6. **Certificate Customization**
   - When creating or editing a form, scroll to "Certificate Customization"
   - Check the boxes next to fields you want to include on certificates
   - Unchecked fields won't appear on the certificate
   - If no fields are selected, only participant name and course name appear

### For Users

1. **Browse Available Forms**
   - Visit the home page
   - View all active registration forms
   - Read form descriptions

2. **Register**
   - Click "Register Now" on any form
   - Fill out all required fields (marked with *)
   - For dropdowns: Select one option
   - For radio buttons: Select one option
   - For checkboxes: Select multiple options if desired
   - Submit the form

3. **Receive Certificate**
   - Upon successful submission, a personalized certificate is generated
   - Download the certificate immediately
   - Certificate includes:
     - User name
     - Course name
     - Selected custom fields (as chosen by admin)
     - Completion date
     - Unique certificate ID

## Technical Details

### Database Schema
- **admins**: Admin user credentials
- **forms**: Form definitions with dynamic fields and certificate settings
- **submissions**: User form submissions and data

### Field Types Supported
- **Text**: Single-line text input
- **Email**: Email validation
- **Textarea**: Multi-line text input
- **Select**: Dropdown menu (single selection)
- **Radio**: Single choice from radio button options
- **Checkbox**: Multiple selections from checkbox options

### Certificate Features
- PDF format with professional design
- Double-bordered certificate layout
- Personalized with user name and course name
- Optional custom fields from form data
- Completion date
- Unique certificate ID
- Automatic generation upon submission
- Downloadable from admin panel
- Regeneratable at any time

### Certificate Customization
- Admins can select which form fields appear on certificates
- Additional fields appear below the course name
- Arrays (from checkboxes) are displayed as comma-separated values
- If no fields are selected, only standard info appears (name, course, date, ID)

## Security
- Row Level Security (RLS) enabled on all database tables
- Admin authentication required for management
- Password hashing using bcrypt (via PostgreSQL pgcrypto)
- Public access only to active forms and submission creation
- Session-based admin authentication

## API Endpoints
- `POST /api/generate-certificate`: Generate and download certificate PDFs with custom fields

## Production Deployment

This system is ready for production deployment. Key points:

1. **Environment Variables**: Already configured in `.env`
2. **Database**: Supabase database with all tables and RLS policies
3. **Build**: Run `npm run build` to verify (already tested)
4. **Deploy**: Can be deployed to Vercel, Netlify, or any Next.js hosting platform
5. **Admin Access**: Change default admin password after first login (update database directly)

## Troubleshooting

### Form Builder Issues
- If buttons redirect unexpectedly, ensure you're clicking the correct button
- All action buttons in the form builder have `type="button"` to prevent form submission

### Checkbox Not Storing Multiple Values
- Checkbox fields automatically handle arrays
- Initial value is an empty array `[]`
- Selected values are stored as an array of strings

### Dropdown Options Not Showing
- Ensure you've added options in the Field Editor
- Each option should be on a new line
- Check the preview below the options textarea

### Certificate Not Showing Custom Fields
- Verify fields are selected in "Certificate Customization" section
- Ensure form is saved after selecting fields
- Certificate generation uses the latest form settings
