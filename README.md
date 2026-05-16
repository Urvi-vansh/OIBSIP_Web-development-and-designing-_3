# Pizza Craft MERN App

Full stack pizza ordering app with React, Node.js, MongoDB, role-based auth, email verification, forgot password, Razorpay test checkout, inventory alerts, and admin order tracking.

## Prerequisites

- Node.js 20+
- MongoDB running locally or a MongoDB Atlas URI
- Razorpay test keys
- SMTP credentials for real email delivery

## Setup

```bash
npm run install:all
copy server\.env.example server\.env
copy client\.env.example client\.env
npm run dev
```

Server runs on `http://localhost:5000` and client runs on `http://localhost:5173`.

For mobile testing, keep laptop and phone on the same Wi-Fi, find your laptop IPv4 address with `ipconfig`, then open `http://YOUR_IPV4:5173` on the phone.

## Demo Accounts

Seed data is created automatically when the server starts.

- Admin: `admin@pizza.test` / `Admin@123`
- User: register from the UI, then use the verification link printed by the server email logger if SMTP is not configured.

## Razorpay Test Mode

Set `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` in `server/.env`, and `VITE_RAZORPAY_KEY_ID` in `client/.env`. Without keys, the app uses a mock success flow so orders can still be tested.

Leave `CLIENT_URL` and `VITE_API_URL` blank while testing on mobile. The app will use the current browser host automatically.

Razorpay test checkout:

```env
RAZORPAY_KEY_ID=rzp_test_your_key_id
RAZORPAY_KEY_SECRET=your_test_key_secret
```

Restart the app after adding keys. In Razorpay test mode, use a Razorpay test card and click `Success` on the mock bank page. Official test card docs: `https://razorpay.com/docs/payments/payments/test-card-details/`
