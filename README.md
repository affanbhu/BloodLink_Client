# BloodLink – Blood Donation Platform

BloodLink is a web-based blood donation platform designed to connect blood donors with people who urgently need blood. It provides tools for donor discovery, donation request management, user management, and blood donation information.

## Live Website

https://blood-link-client-nine.vercel.app

## GitHub Repository

https://github.com/affanbhu/BloodLink_Client

## Main Features

- User registration and login with Better Auth
- Role-based dashboards for donors, volunteers, and administrators
- Donor profile management
- Search donors by blood group, district, and upazila
- Create, view, edit, and delete donation requests
- Accept pending donation requests
- Track donation request statuses
- Admin dashboard with statistics
- Admin user management and account status controls
- Volunteer dashboard
- SSLCOMMERZ funding contributions and payment integration
- Gemini-powered AI blood donation chatbot
- Responsive user interface

## Technologies and NPM Packages

### Dependencies
- `next` – Next.js framework
- `react` – User interface library
- `react-dom` – React rendering
- `better-auth` – Authentication
- `bd-geojson` – Bangladesh geographic data

### Development Dependencies
- `@tailwindcss/turbopack` – Tailwind integration
- `tailwindcss` – Styling
- `typescript` – TypeScript support
- `eslint` – Code linting
- `eslint-config-next` – Next.js lint configuration
- `@types/node` – Node.js types
- `@types/react` – React types
- `@types/react-dom` – React DOM types

## Technologies Used

- Next.js 16.5.3
- React 19.3.1
- TypeScript
- Tailwind CSS 4.3.3
- Better Auth 1.7.31
- ESLint 10

## Installation

Clone the repository:

```bash
git clone https://github.com/affanbhu/BloodLink_Client.git
cd BloodLink_Client
```

Install dependencies:

```bash
npm install
```

Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_API_URL=http://localhost:5001
```

Configure this URL with your deployed backend address when deploying.

## Available Scripts

Start development server:

```bash
npm run dev
```

Build the application:

```bash
npm run build
```

Start production server:

```bash
npm start
```

Run ESLint:

```bash
npm run lint
```

## Backend

The backend is built with Express.js, TypeScript, MongoDB, and Better Auth.

Backend repository:

https://github.com/affanbhu/BloodLink_Server

## Environment Variables

The frontend uses:

- `NEXT_PUBLIC_API_URL` – Backend API base URL

Never commit environment files containing private credentials.

## Project Purpose

BloodLink aims to make blood donor discovery and donation request management more accessible, organized, and efficient.