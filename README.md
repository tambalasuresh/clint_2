# Sister Gold Django Backend

Django backend for a dynamic 1 gram gold product selling platform.

## Features

- Product API with search, category filter, featured filter
- Order API with customer details, order items, totals, and status updates
- Dashboard metrics API
- Demo admin login endpoint
- Django admin panel
- SQLite database for local development

## Setup

```bash
cd backend_setup/backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_store
python manage.py runserver 0.0.0.0:4000
```

API URL:

```text
http://localhost:4000
```

Create a Django admin user:

```bash
python manage.py createsuperuser
```

Admin panel:

```text
http://localhost:4000/admin/
```

Demo API login:

- Email: `admin@gold.test`
- Password: `admin123`

## Main API Routes

- `GET /health/`
- `POST /auth/login/`
- `GET /products/`
- `GET /products/<id>/`
- `POST /products/`
- `PUT /products/<id>/`
- `DELETE /products/<id>/`
- `GET /orders/`
- `POST /orders/`
- `PATCH /orders/<id>/status/`
- `GET /metrics/`

## Dashboard Setup

```bash
cd dashboard_setup/dashboard
npm install
npm run dev
```

Dashboard URL:

```text
http://localhost:5173
```

## Website Setup

Run the customer website:

```bash
cd website_setup/website
npm install
npm run dev
```

Website URL:

```text
http://localhost:3000
```

The website is a SEO-friendly Next.js app and loads dynamic products from:

```text
http://localhost:4000
```
"# clint_2" 
