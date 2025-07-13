# E & E Barbershop Automation System

A complete full-stack web application for barbershop automation, built with Next.js, Supabase, and Resend. This system handles customer bookings, appointment management, email automation, and invoice generation.

## 🚀 Features

### Customer Portal
- **Landing Page**: Professional homepage with service showcase and call-to-action
- **About Us**: Company story, team information, and mission
- **Online Booking**: Full-featured booking form with:
  - Service selection with pricing
  - Date and time selection
  - Real-time booking summary
  - Form validation and confirmation

### Email Automation
- **Booking Confirmation**: Instant confirmation emails upon booking
- **24-Hour Reminders**: Automated reminder emails with YES/NO confirmation links
- **Appointment Confirmation**: Final confirmation emails when customers respond
- **Cancellation Emails**: Polite cancellation confirmations
- **Invoice Emails**: Professional invoice delivery

### Admin Portal
- **Dashboard**: Real-time statistics and revenue tracking
- **Booking Management**: View, filter, and manage all appointments
- **Status Updates**: Confirm, complete, or cancel bookings
- **Walk-in Customers**: Add customers and generate invoices
- **Invoice Generation**: Create and email professional invoices
- **Revenue Tracking**: Weekly, monthly, and total revenue reports

### Technical Features
- **Responsive Design**: Works perfectly on all devices
- **Email Automation**: CRON-compatible reminder system
- **Database Integration**: PostgreSQL with Supabase
- **Authentication**: Secure admin portal with Supabase Auth
- **Modern UI**: shadcn/ui components with Tailwind CSS

## 🛠️ Tech Stack

- **Frontend**: Next.js 15 with App Router, TypeScript
- **UI Components**: shadcn/ui with Tailwind CSS
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Email Service**: Resend
- **Form Handling**: React Hook Form with Zod validation
- **Hosting**: Designed for Vercel deployment

## 📦 Installation

### Prerequisites
- Node.js 18+ and npm
- Supabase account
- Resend account
- Git

### 1. Clone the Repository
```bash
git clone <repository-url>
cd barbershop-automation
```

### 2. Install Dependencies
```bash
npm install --legacy-peer-deps
```

### 3. Environment Setup
Create a `.env.local` file in the root directory:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Resend Configuration  
RESEND_API_KEY=your_resend_api_key
RESEND_FROM_EMAIL=noreply@eebarbershop.com

# Application URLs
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Admin Configuration
ADMIN_EMAIL=admin@eebarbershop.com
```

### 4. Database Setup

1. Create a new Supabase project
2. Run the SQL migration located in `supabase/migrations/001_initial_schema.sql`
3. This will create all necessary tables, triggers, and initial data

### 5. Authentication Setup

1. In your Supabase dashboard, go to Authentication > Users
2. Create an admin user with your desired email and password
3. This user will have access to the admin portal

### 6. Resend Email Setup

#### Create Resend Account
1. Go to https://resend.com and create a free account
2. Complete email verification

#### Get API Key
1. In the Resend dashboard, go to **API Keys**
2. Click **Create API Key**
3. Give it a name (e.g., "Barbershop App")
4. Select **Sending access**
5. Copy the API key and add it to your `.env.local` file as `RESEND_API_KEY`

#### Domain Setup (Choose one option)

**Option A: Use Resend Domain (Easiest for testing)**
- Set `RESEND_FROM_EMAIL=onboarding@resend.dev`
- No additional setup required
- Perfect for development and testing

**Option B: Use Your Own Domain (Recommended for production)**
1. In Resend dashboard, go to **Domains**
2. Click **Add Domain**
3. Enter your domain (e.g., `yourdomain.com`)
4. Add the required DNS records to your domain provider:
   - SPF record
   - DKIM records (provided by Resend)
   - DMARC record (optional but recommended)
5. Wait for verification (usually takes a few minutes)
6. Set `RESEND_FROM_EMAIL=noreply@yourdomain.com`

#### Test Email Setup
Once configured, you can test email sending by:
1. Starting your development server
2. Making a test booking
3. Checking that confirmation emails are sent

### 7. Run the Development Server
```bash
npm run dev
```

Visit `http://localhost:3000` to see the application.

## 🗄️ Database Schema

The application uses the following main tables:

- **services**: Available barbershop services with pricing
- **customers**: Customer information and visit history
- **bookings**: Appointment bookings with status tracking
- **invoices**: Generated invoices with payment tracking

## 📧 Email System

### Why Resend?

We've switched from SendGrid to Resend for the following benefits:
- **Developer-Friendly**: Built specifically for developers with a clean, modern API
- **Better Pricing**: More generous free tier (3,000 emails/month vs SendGrid's 100/day)
- **Easier Setup**: Simpler domain verification and configuration process
- **Modern Infrastructure**: Built on AWS SES with better reliability
- **Superior Developer Experience**: Better documentation and TypeScript support
- **No Email Validation Requirements**: Unlike SendGrid, no complex sender authentication setup

### Migration from SendGrid

If you're migrating from SendGrid:
1. Get your Resend API key (see setup instructions above)
2. Update environment variables:
   - Replace `SENDGRID_API_KEY` with `RESEND_API_KEY`
   - Replace `SENDGRID_FROM_EMAIL` with `RESEND_FROM_EMAIL`
3. The email templates and functionality remain exactly the same
4. Test email sending to ensure everything works

## 📧 Email Features

### Automated Email Flow
1. **Booking Confirmation**: Sent immediately after booking
2. **24-Hour Reminder**: Sent automatically via CRON job
3. **Confirmation/Cancellation**: Based on customer response
4. **Invoice Delivery**: Sent when admin generates invoice

### CRON Setup
Set up a CRON job to run hourly for sending reminders:
```bash
0 * * * * curl -X POST https://your-domain.com/api/send-reminders
```

## 🔐 Admin Portal

### Access
Navigate to `/admin` and sign in with your Supabase credentials.

### Features
- **Dashboard**: Overview of bookings and revenue
- **Booking Management**: Filter and manage appointments
- **Customer Management**: Add walk-in customers
- **Invoice Generation**: Create and send invoices
- **Revenue Tracking**: View financial performance

## 🚀 Deployment

### Vercel Deployment (Recommended)

1. **Connect to Vercel**:
   ```bash
   npm i -g vercel
   vercel
   ```

2. **Environment Variables**: Add all environment variables in Vercel dashboard

3. **Domain Setup**: Configure your custom domain

### CRON Job Setup
For the reminder system, set up a CRON job or use a service like:
- Vercel Cron Jobs
- GitHub Actions with scheduled workflows
- External CRON services

## 📱 Usage

### For Customers
1. Visit the website
2. Navigate to "Book" page
3. Fill out the booking form
4. Receive confirmation email
5. Respond to reminder email 24 hours before

### For Staff/Admin
1. Access `/admin` portal
2. View and manage all bookings
3. Add walk-in customers
4. Generate and send invoices
5. Track revenue and performance

## 🎨 Customization

### Branding
- Update logo and colors in `app/globals.css`
- Modify company information in components
- Customize email templates in `lib/resend.ts`

### Services
- Update services in the database via Supabase dashboard
- Or modify the initial data in the migration file

### Styling
- Built with Tailwind CSS and shadcn/ui
- Fully customizable component system
- Responsive design out of the box

## 🔧 API Endpoints

### Public Endpoints
- `POST /api/bookings` - Create new booking
- `GET /api/bookings/[id]/confirm` - Confirm appointment
- `GET /api/bookings/[id]/cancel` - Cancel appointment

### Protected Endpoints (Admin)
- `GET /api/bookings` - List all bookings
- `POST /api/invoices` - Create invoice
- `POST /api/invoices/[id]/send` - Send invoice
- `POST /api/send-reminders` - CRON endpoint for reminders

## 🐛 Troubleshooting

### Common Issues

1. **Dependency Conflicts**: Use `npm install --legacy-peer-deps`
2. **Email Not Sending**: Check Resend API key and verified domain/sender
3. **Database Errors**: Ensure Supabase URL and keys are correct
4. **Authentication Issues**: Verify admin user exists in Supabase

### Logs
Check the browser console and Vercel/deployment logs for detailed error information.

## 📄 License

This project is proprietary software developed for E & E Barbershop.

## 🤝 Support

For support and maintenance, contact the development team.

---

**Built with ❤️ using Next.js, Supabase, and modern web technologies.**
