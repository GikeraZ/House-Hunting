# HouseHunting Kenya - House Hunting & Rental Management Platform

A modern, professional, responsive House Hunting and Rental Management Website built with React, Node.js, Express, MySQL, and Tailwind CSS.

## Features

- **Admin Dashboard**: Complete property management, inquiries, viewing requests, categories, and settings
- **Property Listings**: Advanced search, filtering, pagination, and property details with image galleries
- **WhatsApp Integration**: Direct inquiry via WhatsApp with pre-filled messages
- **Viewing Requests**: Schedule property viewings online
- **Responsive Design**: Mobile-first approach with Tailwind CSS
- **JWT Authentication**: Secure admin authentication with role-based access
- **Image Upload**: Cloudinary integration for property images

## Tech Stack

### Frontend
- React 18 with Vite
- Tailwind CSS
- React Router v6
- Lucide React Icons
- Axios for API calls

### Backend
- Node.js with Express
- MySQL with Sequelize ORM
- JWT Authentication
- Bcrypt password hashing
- Cloudinary for image storage
- Express Validator for input validation

### Deployment
- Frontend: Vercel
- Backend: Render
- Database: MySQL (Render or external)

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
│   │   └── server.js       # Entry point
│   ├── package.json
│   ├── render.yaml         # Render deployment config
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
│   ├── vercel.json         # Vercel deployment config
│   ├── tailwind.config.js
│   └── .env.example
└── README.md
```

## Getting Started

### Prerequisites
- Node.js 18+
- MySQL 8+
- npm or yarn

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
   - Cloudinary credentials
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

## Deployment (free stack)

Recommended free setup: **Vercel** (frontend) + **Render free web service** (backend) + **Supabase free Postgres** (database) + **Cloudinary free** (uploads).

Vercel Hobby is free for personal/non-commercial projects. Supabase free projects can pause after inactivity.

### 1. Supabase database

1. Create a free Supabase project.
2. Click **Connect** and choose **Session pooler** on port `5432`.
3. Copy the URI and replace the database password placeholder.
4. Use it as `DATABASE_URL` on Render, and set `DB_SSL=true`.

Do not use Supabase's direct connection on Render because Render is IPv4-only. Do not use transaction pooler for migrations because it does not support session state.

### 2. Cloudinary uploads

1. Create a free Cloudinary account.
2. Copy cloud name, API key, and API secret.
3. Add them as Render environment variables.

### 3. Backend on Render

1. Create a Blueprint from this GitHub repository using the root `render.yaml`.
2. Set `DATABASE_URL`, Cloudinary variables, and `FRONTEND_URL` in Render.
3. Render runs `npm run db:migrate` and `npm run db:seed` during build.

### 4. Frontend on Vercel

1. Import this GitHub repository into Vercel.
2. Vercel uses `frontend/vercel.json`.
3. Set `VITE_API_URL` to `https://your-render-service.onrender.com/api`.
4. Set the Vercel site URL as `FRONTEND_URL` on Render.

Render free services sleep after 15 minutes of inactivity; the first request after sleep can take about a minute.

## Environment Variables

### Backend
| Variable | Description | Required |
|----------|-------------|----------|
| DATABASE_URL | Supabase session pooler connection string | Yes in production |
| DB_DIALECT | `postgres` or `mysql` | No (auto-detected) |
| DB_SSL | Force SSL for hosted database | Yes for Supabase |
| DB_HOST | MySQL host fallback | No |
| DB_PORT | MySQL port fallback (3306) | No |
| DB_USER | MySQL user fallback | No |
| DB_PASSWORD | MySQL password fallback | No |
| DB_NAME | MySQL database fallback | No |
| JWT_SECRET | JWT signing secret | Yes |
| JWT_EXPIRES_IN | Token expiry (7d) | No |
| CLOUDINARY_CLOUD_NAME | Cloudinary cloud name | Yes in production |
| CLOUDINARY_API_KEY | Cloudinary API key | Yes in production |
| CLOUDINARY_API_SECRET | Cloudinary API secret | Yes in production |
| PORT | Server port (5000) | No |
| NODE_ENV | Environment | No |
| FRONTEND_URL | Frontend URL for CORS | Yes |
| WHATSAPP_NUMBER | WhatsApp business number | Yes |

### Frontend
| Variable | Description | Required |
|----------|-------------|----------|
| VITE_API_URL | Backend API URL | Yes |

## License

MIT License - feel free to use this project for your own purposes.

## Support

For issues and feature requests, please create an issue on GitHub.