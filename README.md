# Chicrest Organic Kitchen

Food ordering site with bank-transfer payment, receipt upload, WhatsApp hand-off and an orders dashboard.
A product of CHICREST EMPIRE LTD (Company No. 17435313).

- Website: hosted on GitHub Pages from the `docs/` folder.
- Orders, receipts and dashboard login: Supabase (free plan).

## One-time Supabase setup
1. Go to https://supabase.com, sign in, and click **New project** (any name, region London).
2. Open **SQL Editor > New query**. Paste everything from `supabase/setup.sql`.
   On the last line, replace `YOUR-EMAIL@example.com` with the email you will use for the dashboard. Click **Run**.
3. Open **Authentication > Users > Add user > Create new user**. Use that same email and a strong password, and tick "Auto confirm".
4. Open **Authentication > Sign In / Providers** and turn **off** "Allow new users to sign up".
5. Open **Project Settings > API** (or **Data API**). Copy the **Project URL** and the **anon public** key into `docs/js/config.js`.

Until step 5 is done the site shows "Online ordering is being set up" when someone tries to order.

## Where things live
- `docs/js/menu.js`: dishes, prices, categories, bank details, phone, delivery fee.
- Prices are also checked by the database (table `menu_items`). When you change a price, change it in both places
  (Supabase: Table Editor > menu_items).
- Delivery fee: `deliveryFee` in menu.js and `delivery_fee` in the `shop_settings` table.
- Opening hours: `hours` in menu.js (UK time). Outside those hours the site shows "Closed", a banner and a popup, and checkout is blocked.
- Open/closed switch: on the dashboard, choose Follow opening hours, Open now or Closed now (with an optional message).

## Pages
`/` home and menu, `/checkout`, `/pay?order=CRK-123456`, `/events`, `/track`, `/admin` (dashboard), `/credits`.

## Order flow
1. Customer checks out and gets an order number (CRK-xxxxxx).
2. Pay page shows the Monzo details with copy buttons and the order number as the reference.
3. Customer uploads the receipt and taps Submit receipt. It is saved privately and the order shows "Receipt received" on the dashboard; WhatsApp then opens with the order number filled in.
4. On the dashboard you check the receipt and move the order to Paid, Preparing, Out for delivery, Delivered.

Event orders (CRE-xxxxxx) start as "Waiting for quote". Set the price on the dashboard and the customer pays on the same pay page.

## Local preview
    node server.js
Then open http://localhost:5300.
