# ReWear – Sustainable Fashion Exchange Platform (MERN)

Users can exchange, donate or resell pre-loved clothes. Admins monitor listings, users and reports.

## Requirements
- Node.js 18+
- MongoDB running locally (or a MongoDB Atlas URI)

## Setup
```bash
npm install            # installs concurrently at the root
npm run setup          # installs server + client dependencies
cp server/.env.example server/.env   # then edit values if needed
npm run dev            # API on :5000, web app on :5173
```
Open http://localhost:5173

## Admin login (auto-created on first run)
Email: `admin@rewear.com` | Password: `Admin@123`  (change in `server/.env`)

## Features
- Register / login (JWT, bcrypt)
- List items with up to 4 photos (stored in `server/uploads`)
- Browse with search, category, type, size, condition filters and pagination
- Listing types: Exchange, Donate, Resell (with price)
- Wishlist
- Exchange requests: send (optionally offering your own item), accept / decline / cancel
- Accepted requests mark items as swapped and award 10 eco points to both users
- Dashboard: My items, Wishlist, Requests received, Requests sent
- Report listings; admin dashboard with stats, report review (dismiss / remove), user suspend / reinstate

## Structure
```
server/  models/ routes/ middleware/ server.js   (Express + Mongoose)
client/  src/pages src/components                (React + Vite, proxies /api to :5000)
```

## API summary
`/api/auth` register, login, me, wishlist · `/api/items` list, mine, get, create, delete, report ·
`/api/swaps` create, incoming, outgoing, update status · `/api/admin` stats, users, ban, reports, dismiss
