# Sam’s Chinese Hut

Interactive food ordering and franchise CRM demo for Sam’s Chinese Hut in Pune. The three roles share demo data stored in the current browser. Checkout and delivery status are simulated.

## Run locally

Use Node.js 22.12+ or Node.js 24 and npm.

```sh
npm ci
npm run dev
npm run build
npm test
```

## Demo access

Open `/login` and choose a one-click role, or sign in with the credentials below. The password for each role is `Demo@123`.

| Role | Demo email | Dashboard |
| --- | --- | --- |
| Customer | `customer@samschinesehut.demo` | `/account` |
| Super Admin | `admin@samschinesehut.demo` | `/admin` |
| Hadapsar | `hadapsar@samschinesehut.demo` | `/franchise` |
| Wakad | `wakad@samschinesehut.demo` | `/franchise` |
| Kothrud | `kothrud@samschinesehut.demo` | `/franchise` |
| Baner | `baner@samschinesehut.demo` | `/franchise` |
| Loni Kalbhor | `loni-kalbhor@samschinesehut.demo` | `/franchise` |

### Client walkthrough

1. Open the Customer demo, set pincode `411028` and select Hadapsar.
2. Add a dish. At checkout, enter a sample delivery address and apply `WELCOME20`. Try payment failure, then retry with simulated success. Copy the order ID.
3. Switch to the Hadapsar Franchise demo and open Incoming orders. Accept the order, then advance it through the Active kitchen board. Dispatch and delivery also appear in Delivery management.
4. Open Track order with the same ID to see the updated timeline. Switch to Super Admin to find the order, payment records and updated revenue.
5. Use Reset Demo Data on the login page to restore the sample dataset.

## Deploy to Vercel

Use the Vite framework preset, `npm run build` and the `dist` output directory. The included `vercel.json` handles deep links and sets indexing directives for private CRM routes. No environment variables are required for this demo.
