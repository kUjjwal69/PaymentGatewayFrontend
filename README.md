# Meridian E-Commerce Payment Frontend

Angular 17 standalone storefront integrated with the [PaymentGateway ASP.NET Core backend](https://github.com/kUjjwal69/PaymentGateway/tree/main/PaymentCRUD).

## Stack

- Angular 17 (standalone components)
- Bootstrap 5
- Reactive Forms
- HttpClient
- Razorpay Checkout

## Prerequisites

- Node.js 18+
- ASP.NET Core 8 backend running
- SQL Server with seeded products

## Backend setup

1. Clone and run the backend from [PaymentCRUD](https://github.com/kUjjwal69/PaymentGateway/tree/main/PaymentCRUD).
2. Apply EF migrations and seed products if needed.
3. Ensure CORS is enabled in `Program.cs`:

```csharp
app.UseCors("AllowAll");
```

Add this line **before** `app.UseAuthorization();`.

4. Default backend URL from launch settings: `http://localhost:5049`

## Frontend setup

```bash
cd ecommerce-payment
npm install
npm start
```

App runs at `http://localhost:4200`.

## Environment

Update `src/environments/environment.ts` and `environment.development.ts`:

```typescript
apiUrl: 'http://localhost:5000/api',  // or http://localhost:5049/api
razorpayKey: 'your_razorpay_test_key'
```

Use the same Razorpay key configured in backend `appsettings.json`.

## Payment flow

1. Browse products
2. Click **Buy Now**
3. Complete checkout form
4. Backend creates order (`POST /api/orders`)
5. Backend creates Razorpay order (`POST /api/payments/create-order?orderId=`)
6. Razorpay modal opens
7. On success, backend verifies payment (`POST /api/payments/verify`)
8. Success page displays order details

## Build

```bash
npm run build
```

Output: `dist/ecommerce-payment`

## Project structure

```
src/app
├── components/     navbar, footer, product-card, loading-spinner
├── pages/          home, products, product-details, checkout, payment-*
├── services/       product, order, payment, checkout
├── models/         TypeScript interfaces
└── app.routes.ts   lazy-loaded routes
```

## ZIP export

Zip the `ecommerce-payment` folder after `npm install` for a downloadable project package.
