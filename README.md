# FoodSaver

Smart food waste management and redistribution: donors list surplus food, NGOs collect it, and every handover is confirmed with a one-time code.

## The problem
Restaurants, hotels and event organisers often have surplus edible food while nearby communities go without.

## How it works
1. A donor, approved by an admin, lists food with quantity, expiry and storage details.
2. NGOs see available donations ranked by suitability, with a reason for each.
3. An NGO accepts and starts the pickup. The donor gets a six-digit OTP.
4. The NGO enters the OTP at handover and the donation is marked collected.
5. NGOs can report unsafe food, and an admin reviews the report.

## Features
- Donor, NGO and admin roles with JWT authentication
- Matching by food preference, capacity, expiry and distance (falls back to address words, labelled "Approximate", when coordinates are missing)
- OTP-verified pickup; unstarted reservations are released after 60 minutes
- Food safety complaints with status tracking
- Impact figures calculated from database records, counting only collected donations

## Tech stack
React, Vite, Node.js, Express, MongoDB, Mongoose, Socket.IO

## Run it locally
Backend: in `backend/FoodSaver_Server`, create `.env` with `PORT=5001`, `MONGO_URI`, `JWT_SECRET`, `ADMIN_EMAIL` and `ADMIN_PASSWORD`.

```bash
cd backend/FoodSaver_Server
npm install
node scripts/createAdmin.js
npm start
```

Frontend: in `frontend`, create `.env` with `VITE_API_URL=http://localhost:5001/api`.

```bash
cd frontend
npm install
npm run dev

## Screenshots

### Home page
![Home page](homepage.png)

### Donor dashboard
![Donor dashboard](donor.png)

### NGO dashboard
![NGO dashboard](ngo.png)

### OTP shown to the donor
![Donor OTP](otp_donor.png)

### NGO verifies the OTP
![NGO OTP verification](otp_ngo.png)

### Admin dashboard
![Admin dashboard](Admin_Dashboard.png)
```

## Known limitations and next steps
- Collect map coordinates at signup and donation for accurate distances
- Photo upload screen for complaints
- Automated tests
