# Sister Gold Dashboard

React + Tailwind CSS dashboard for the Django backend.

## Setup

```bash
cd dashboard_setup/dashboard
npm install
npm run dev
```

Dashboard URL:

```text
http://localhost:5173
```

The dashboard defaults to this backend URL:

```text
http://localhost:4000
```

You can change the API URL directly in the dashboard header. The selected URL is saved in the browser.

To change the default URL before the app opens, create `.env.local`:

```text
VITE_API_BASE_URL=http://localhost:4000
```
