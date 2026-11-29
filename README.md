# HouseHunting Kenya - House Hunting & Rental Management Platform

A modern, professional, responsive House Hunting and Rental Management Website built with React, Node.js, Express, Supabase Postgres, and Tailwind CSS.

## Features

- **Admin Dashboard**: Complete property management, inquiries, viewing requests, categories, and settings
- **Property Listings**: Advanced search, filtering, pagination, and property details with image galleries
- **WhatsApp Integration**: Direct inquiry via WhatsApp with pre-filled messages
- **Viewing Requests**: Schedule property viewings online
- **Responsive Design**: Mobile-first approach with Tailwind CSS
- **JWT Authentication**: Secure admin authentication with role-based access
- **Image Upload**: Supabase Storage integration for property images

## Tech Stack

### Frontend
- React 18 with Vite
- Tailwind CSS
- React Router v6
- Lucide React Icons
- Axios for API calls

### Backend
- Node.js with Express
- Postgres with Sequelize ORM
- JWT Authentication
- Bcrypt password hashing
- Supabase Storage for image storage
- Express Validator for input validation

### Deployment
- Frontend and serverless API: Vercel
- Database and image storage: Supabase

## Project Structure

```
househunting/
├── backend/
│   ├── src/
│   │   ├── config/         # Configuration files
│   │   ├── controllers/    # Route controllers
│   │   ├── middleware/     # Custom middleware
│   │   ├── models/         # Sequelize models
│   │   ├── routes/         # API routes
│   │   └── server.js       # Local development entry point
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── context/        # React context providers
│   │   ├── pages/          # Page components
│   │   ├── services/       # API services
│   │   ├── App.jsx         # Main app component
│   │   └── main.jsx        # Entry point
│   ├── package.json
│   ├── tailwind.config.js
│   └── .env.example
├── api/
│   └── index.js            # Vercel serverless API entry
├── scripts/
│   └── copy-uploads.mjs
├── vercel.json             # Vercel deployment config
└── README.md
```

## Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn
- Supabase project for production; local development uses SQLite

### Backend Setup

1. Navigate to backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create environment file:
   ```bash
   cp .env.example .env
   ```

4. Configure your `.env` file with:
   - Database credentials
   - JWT secret
    - Supabase Storage credentials
   - WhatsApp business number

5. Run database migration:
   ```bash
   npm run db:migrate
   ```

6. Seed sample data (optional):
   ```bash
   npm run db:seed
   ```

7. Start development server:
   ```bash
   npm run dev
   ```

### Frontend Setup

1. Navigate to frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create environment file:
   ```bash
   cp .env.example .env.local
   ```

4. Configure `.env.local` with your API URL

5. Start development server:
   ```bash
   npm run dev
   ```

## Default Admin Credentials

After running migrations:
- Email: `admin@househunting.co.ke`
- Password: `admin123`

## API Endpoints

### Authentication
- `POST /api/auth/login` - Admin login
- `POST /api/auth/register` - Admin registration
- `GET /api/auth/me` - Get current admin
- `PUT /api/auth/profile` - Update profile
- `PUT /api/auth/password` - Change password

### Properties
- `GET /api/properties` - List properties (with filters)
- `GET /api/properties/featured` - Get featured properties
- `GET /api/properties/:id` - Get property by ID
- `GET /api/properties/slug/:slug` - Get property by slug
- `POST /api/properties` - Create property (admin)
- `PUT /api/properties/:id` - Update property (admin)
- `DELETE /api/properties/:id` - Delete property (admin)
- `PATCH /api/properties/:id/status` - Update status (admin)

### Categories
- `GET /api/categories` - List categories
- `GET /api/categories/:id` - Get category by ID
- `POST /api/categories` - Create category (admin)
- `PUT /api/categories/:id` - Update category (admin)
- `DELETE /api/categories/:id` - Delete category (admin)

### Inquiries
- `POST /api/inquiries` - Create inquiry (public)
- `GET /api/inquiries` - List inquiries (admin)
- `GET /api/inquiries/:id` - Get inquiry (admin)
- `PATCH /api/inquiries/:id/status` - Update status (admin)

### Viewing Requests
- `POST /api/viewing-requests` - Create request (public)
- `GET /api/viewing-requests` - List requests (admin)
- `PATCH /api/viewing-requests/:id/status` - Update status (admin)

### Settings
- `GET /api/settings/public` - Get public settings
- `GET /api/settings` - Get all settings (admin)
- `POST /api/settings/bulk` - Bulk update settings (admin)

### Dashboard
- `GET /api/dashboard/stats` - Get dashboard statistics
- `GET /api/dashboard/quick-stats` - Get quick stats

## Deployment (Vercel + Supabase)

Recommended free setup: **Vercel** hosts the frontend and serverless API; **Supabase** provides Postgres and image storage.

Vercel Hobby is free for personal/non-commercial projects. Supabase free projects can pause after inactivity.

### 1. Supabase database

1. Create a free Supabase project.
2. Click **Connect**, choose **Session pooler** on port `5432`, replace the password placeholder, and save it as `DATABASE_MIGRATION_URL`.
3. Click **Connect**, choose **Transaction pooler** on port `6543`, replace the password placeholder, and save it as `DATABASE_URL`.
4. Set `DB_DIALECT=postgres` and `DB_SSL=true`.

Migrations use the session pooler because they need session state. Runtime requests use the transaction pooler because serverless functions open many short-lived connections.

### 2. Supabase Storage

1. Create a public Storage bucket named `property-images`.
2. In Project Settings → API, copy the project URL.
3. Create and copy a `service_role` key.
4. Set `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and `SUPABASE_STORAGE_BUCKET=property-images`.

The service role key is a secret and must never be used in frontend code.

### 3. Vercel

1. Import this GitHub repository into Vercel.
2. Keep the repository root as the project root.
3. Root `vercel.json` installs dependencies, runs migrations and seeding, copies seed images, builds the frontend, and exposes the API as `/api/*`.
4. Add all environment variables listed below.
5. Deploy, copy the Vercel domain from **Domains**, set it as `FRONTEND_URL`, and redeploy.

## Environment Variables

### Vercel serverless API
| Variable | Description | Required |
|----------|-------------|----------|
| DATABASE_URL | Supabase transaction pooler connection string | Yes in production |
| DATABASE_MIGRATION_URL | Supabase session pooler connection string | Yes in production |
| DB_DIALECT | `postgres` or `mysql` | No (auto-detected) |
| DB_SSL | Force SSL for hosted database | Yes for Supabase |
| DB_HOST | MySQL host fallback | No |
| DB_PORT | MySQL port fallback (3306) | No |
| DB_USER | MySQL user fallback | No |
| DB_PASSWORD | MySQL password fallback | No |
| DB_NAME | MySQL database fallback | No |
| JWT_SECRET | JWT signing secret | Yes |
| JWT_EXPIRES_IN | Token expiry (7d) | No |
| SUPABASE_URL | Supabase project URL | Yes in production |
| SUPABASE_SERVICE_ROLE_KEY | Supabase service role key | Yes in production |
| SUPABASE_STORAGE_BUCKET | Public Storage bucket name | Yes in production |
| PORT | Server port for local development | No |
| NODE_ENV | Environment | No |
| FRONTEND_URL | Vercel frontend URL for CORS | Yes |
| WHATSAPP_NUMBER | WhatsApp business number | Yes |

### Vercel frontend
| Variable | Description | Required |
|----------|-------------|----------|
| VITE_API_URL | Backend API URL; defaults to `/api` on the same Vercel domain | No |

## License

MIT License - feel free to use this project for your own purposes.

## Support

For issues and feature requests, please create an issue on GitHub.