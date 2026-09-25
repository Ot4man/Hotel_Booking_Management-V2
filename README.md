# Hotel Booking Management

A front-desk dashboard for Hotel Aurora. Staff can reserve rooms, check guests in and out, and record payments in Moroccan dirhams (DH). The React and TypeScript frontend runs independently of the Java and PostgreSQL backend under development.

## Run the dashboard

Use Node.js 22.12 or later with npm. From a fresh checkout, run:

```bash
git clone https://github.com/Ot4man/Hotel_Booking_Management-V2.git
cd Hotel_Booking_Management-V2/frontend
npm ci
npm run dev
```

Open the local URL printed by Vite. The first visit loads six rooms and sample guests such as Salma Alaoui and Yassine Idrissi. Changes are saved in the current browser for that site. Use sample guest details when exploring the demo.

## Try a stay from booking to checkout

1. Select **New reservation**, enter a guest name and email, and choose dates and party size. The room list accounts for capacity, maintenance, and overlapping reservations. The quoted total is the nightly rate multiplied by the number of nights.
2. Open **Reservations** to find the booking. For a stay beginning today, choose **Check in** when the room is vacant. **Overview** reflects the change in occupancy.
3. Open **Payments** and choose **Record payment** once the guest has paid. This records receipt of the full balance. Payment processing happens outside the app.
4. Use **Check out** when the guest leaves. **Export CSV** downloads reservation references, guest names, stay dates, statuses, totals in DH, and payment dates.

The **Rooms** page lets staff take an eligible room out of service or return it to inventory. **Guests** groups reservations by email. **Overview** also shows outstanding balances, payments received, and room bookings for the next seven days.

## Build and preview

From `frontend/`, run:

```bash
npm run build
npm run preview
```

The build type-checks the frontend and writes the production site to `frontend/dist/`.

## Project layout

| Path | Purpose |
| --- | --- |
| [frontend/src](frontend/src/) | Dashboard views, booking rules, room rates, and browser-local demo data |
| [src/main/java](src/main/java/) | Java domain models, repository interfaces, and JDBC connection code |
| [database/schema.sql](database/schema.sql) | PostgreSQL tables for users, rooms, reservations, and payments |

### Optional PostgreSQL setup

With PostgreSQL running, create a fresh database and apply the schema from the repository root:

```bash
createdb hotel_management
psql -d hotel_management -f database/schema.sql
```

The Java connection settings live in `src/main/resources/db.properties`. The dashboard currently uses browser storage. Sharing bookings across devices requires a backend API connected to PostgreSQL.

## Author

**Otman Mellouki** · YouCode UM6P  
[GitHub](https://github.com/Ot4man) · [LinkedIn](https://www.linkedin.com/in/mellouki-otman-93bb4b223/) · [Portfolio](https://portfolio.melloukiotmane.workers.dev/)
