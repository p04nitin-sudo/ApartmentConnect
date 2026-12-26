# ApartmentConnect full-stack setup

Stack: React + Vite + normal CSS, Node/Express, MongoDB Atlas, JWT.

## 1. Configure MongoDB Atlas
- In backend, copy `.env.example` to `.env`.
- Put your Atlas connection string in `MONGO_URI` and choose a strong `JWT_SECRET`.
- Never share `.env` or commit database credentials.

## 2. Create the apartment and first admin
In `backend/.env`, set `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `APARTMENT_NAME` and `APARTMENT_ADDRESS`.
Then:
```bash
cd backend
npm install
npm run create-admin
npm run dev
```
The script prints the Apartment ID. Residents need this ObjectId for registration. Admin can login immediately and approve residents.

## 3. Start frontend
In another terminal:
```bash
cd frontend
npm install
npm run dev
```
Open http://localhost:5173

## 4. Use the app
1. Admin logs in; creates shopkeeper accounts; assigns shops; approves resident registrations; creates events/announcements.
2. Shopkeeper logs in after admin assigns their shop; adds products/stock; handles orders and updates status.
3. Resident registers using the printed Apartment ID and flat number; waits for approval; logs in; browses shops, searches/filter products, cart/checkout (COD or demo Online option), checks order progress, sees notifications, and RSVPs to events.

## Implemented API areas
- `/api/auth`: resident registration, login, current-user check
- `/api/admin`: overview, approve residents, create shopkeeper, create/toggle shops
- `/api/products`: shopkeeper product CRUD/deactivation
- `/api/orders`: resident place/view orders; shopkeeper view/status updates
- `/api/resident`: shops, products, events, notifications and RSVP
- `/api/community`: admin publish/edit/delete event/announcement; notify approved residents

Online payment is a demo payment selection only; no payment gateway is connected. Notifications are in-app database notifications (not browser push/email/SMS). Order stock is checked and deducted during checkout; for a production deployment, wrap stock/order operations in a MongoDB transaction and add payment-provider integration.
