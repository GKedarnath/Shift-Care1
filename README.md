# Shift Care

A mobile-friendly, local-first shift companion for delivery workers. It logs completed orders, reminds workers to drink water after every five orders, prompts for a meal break after a chosen amount of shift time, and finds nearby mapped water, food, and rest locations.

## Run locally

Requires Python 3.9 or later; there are no third-party Python packages.

```sh
python3 server.py
```

Open [http://127.0.0.1:8000](http://127.0.0.1:8000) on the same device. The SQLite database is created in `data/wellness.sqlite3`; set `WELLNESS_DB_PATH` to store it elsewhere. The default port is 8000 and can be changed with `PORT`.

## Tests

Run the backend API tests with:

```sh
python3 -m unittest discover -s tests -v
```

The tests use a temporary SQLite database and cover shift/order validation, the fifth-order water reminder, meal reminder timing and reset, and invalid meal intervals.

## What it does

- Stores the current shift, order count, and reminder schedule in SQLite.
- Creates a water reminder when the 5th, 10th, 15th, etc. completed order is logged.
- Prompts for a meal break after a selectable 3, 4, or 5 hours. Recording a break restarts that timer.
- Provides a visible English / ಕನ್ನಡ / हिन्दी language selector. The selection is saved in the browser on that device and can be changed back at any time.
- Uses the device’s location only after the worker taps “Find places near me.” It queries OpenStreetMap data through the Overpass API and opens walking directions in Google Maps.
- Requests browser notification permission only after the worker taps “Enable reminders.”

## Important limitations

This is a working local prototype, not a hosted multi-worker service. It binds to `127.0.0.1`, stores data only on that device, and does not have accounts, remote sync, or background push. Keep the app page open during a shift for timed meal checks and browser notifications; the local server does not send notifications when the page is closed. Notifications also depend on browser and operating-system permission and power settings.

Nearby listings depend on volunteer-mapped OpenStreetMap data and may be incomplete, closed, or inaccessible. Location is sent to the Overpass service for the nearby search; verify a place before traveling. Walking directions are provided by Google Maps. This tool is not medical or emergency advice.

Before any public or multi-worker deployment, add worker authentication, HTTPS, secure remote data storage, appropriate privacy/retention controls, and a background push-notification service. Do not expose this unauthenticated local server to the public internet.
