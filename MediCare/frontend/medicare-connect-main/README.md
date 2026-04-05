# Medicare Connect - Frontend

React + TypeScript frontend for Medicare Connect Hospital Management System, designed to work with Django REST API backend.

## Quick Start

```bash
# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env and set VITE_API_BASE_URL=http://localhost:8000/api

# Start development server
npm run dev
```

## Tech Stack

- React 18 + TypeScript
- Vite
- Tailwind CSS + shadcn/ui
- Axios (Django API integration)
- React Router v6
- React Hook Form + Zod

## Django Integration

### Required Backend Endpoints

```
POST /api/auth/login/
POST /api/auth/logout/
POST /api/auth/token/refresh/
GET  /api/auth/user/

GET/POST    /api/patients/
GET/PUT/DELETE /api/patients/{id}/

GET/POST    /api/doctors/
GET/PUT/DELETE /api/doctors/{id}/

GET/POST    /api/appointments/
GET/PUT/PATCH/DELETE /api/appointments/{id}/

GET/POST    /api/bills/
GET/PUT/PATCH/DELETE /api/bills/{id}/

GET/POST    /api/medical-records/
GET/PUT/DELETE /api/medical-records/{id}/

GET/POST    /api/prescriptions/
GET/PUT/DELETE /api/prescriptions/{id}/

GET/POST    /api/departments/
GET/PUT/DELETE /api/departments/{id}/

GET /api/dashboard/stats/
GET /api/dashboard/recent-activity/
```

### Django CORS Setup

```python
# settings.py
INSTALLED_APPS = ['corsheaders', ...]
MIDDLEWARE = ['corsheaders.middleware.CorsMiddleware', ...]
CORS_ALLOWED_ORIGINS = ["http://localhost:5173"]
```

### JWT Authentication

```python
# settings.py
REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': [
        'rest_framework_simplejwt.authentication.JWTAuthentication',
    ],
}
```

## Environment Variables

```env
VITE_API_BASE_URL=http://localhost:8000/api
VITE_API_TIMEOUT=30000
VITE_ENV=development
```

## Login Credentials (Dev)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@medicare.com | admin123 |
| Doctor | doctor@medicare.com | doctor123 |
| Receptionist | receptionist@medicare.com | reception123 |
| Patient | patient@medicare.com | patient123 |

**Note:** Admin login via Doctor role

## Scripts

- `npm run dev` - Development server
- `npm run build` - Production build
- `npm run preview` - Preview build
- `npm run lint` - Lint code

## Project Structure

```
src/
├── components/     # UI components
├── contexts/       # React contexts
├── hooks/          # Custom hooks
├── lib/            # Utilities
├── pages/          # Page components
├── services/       # API integration
│   └── api.ts      # Django API client
└── types/          # TypeScript types
```

## API Service Usage

```typescript
import { patientsAPI } from '@/services/api';

// Get all patients
const patients = await patientsAPI.getAll();

// Create patient
const newPatient = await patientsAPI.create(data);
```

## Building for Production

```bash
npm run build
# Output: dist/
```

Deploy `dist/` folder to:
- Django static files
- Vercel/Netlify
- Any static hosting

## License

MIT
