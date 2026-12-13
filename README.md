# Stubly – Event Ticket Booking System

A full-stack event ticket booking application built for the Incubyte TDD kata.

- **Backend:** Python, Django 5 + Django REST Framework, JWT auth (SimpleJWT), SQLite by default (PostgreSQL / MySQL supported via env vars)
- **Frontend:** React 18 (Vite), Tailwind CSS 4, HTML5/CSS3, React Router, Axios
- **Tests:** pytest + pytest-django (95 tests, 98% coverage)

Users can register, log in, browse and search upcoming events, book a chosen number of tickets, cancel bookings and manage their profile.
Admins can create, update and delete events and add seats.

**Roles:** *Users* book and cancel tickets. *Admins* add / edit / delete events and add seats (the "Manage events" page). Public sign-up always creates a normal user; the demo admin is created by `seed_demo`.

## Screenshots

| Events | Booking |
|---|---|
| ![Events](docs/screenshots/events.png) | ![Booking](docs/screenshots/booking.png) |

| My bookings | Admin |
|---|---|
| ![My bookings](docs/screenshots/my-bookings.png) | ![Admin](docs/screenshots/admin.png) |

> Make sure these file names match the images in `docs/screenshots/` (add `profile.png` / `mobile.png` too if you like).

---

## Project structure

```
backend/
  config/        settings, root urls
  common/        domain exceptions + one consistent JSON error format
  accounts/      custom User (role: user/admin), register / login / me, IsAdminRole permission
  events/        Event model, CRUD, search filters, add-seats, seed_demo command
  bookings/      Booking model and the booking/cancel business rules (services.py)
frontend/
  src/api        axios client with JWT interceptor
  src/context    AuthContext, ToastContext
  src/components EventCard (ticket-shaped), SearchFilters, BookModal, forms, Navbar ...
  src/pages      Login, Register, Events, MyBookings, Admin
prompts/         raw AI chat history (required by the assessment)
```

### Design decisions

- **Service layer.** Business rules live in `bookings/services.py` and `events/services.py`; views are thin and only translate HTTP. This keeps rules unit-testable and follows the single-responsibility principle.
- **No overselling.** `book_tickets` runs in a transaction, locks the event row (`select_for_update`) and decrements seats with a *conditional* `UPDATE ... WHERE seats_available >= n`.
- **Price snapshot.** `Booking.total_price` is stored at booking time (price × tickets), so later price edits never change history.
- **One error format.** Every error is `{"error": "<message>", "details": {...}}`.
- **Public sign-up can't create admins.** The role is always `user`; admins are created with `seed_demo` or `createsuperuser`/the Django admin.
- **Deleting an event** also deletes its bookings (cascade).

---

## Run locally

### Prerequisites
Python 3.10+, Node 18+.

### Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate            # Windows: venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_demo          # demo admin, demo user and sample events
python manage.py runserver          # http://localhost:8000
```

Demo accounts created by `seed_demo`:

| Role  | Email               | Password     |
|-------|---------------------|--------------|
| Admin | admin@example.com   | Admin@12345  |
| User  | user@example.com    | User@12345   |

Using PostgreSQL or MySQL instead of SQLite: set `DB_ENGINE=postgres` (or `mysql`) plus `DB_NAME`, `DB_USER`,
`DB_PASSWORD`, `DB_HOST`, `DB_PORT` (see `backend/.env.example`) and install `psycopg2-binary` / `mysqlclient`.

### Frontend
```bash
cd frontend
npm install
cp .env.example .env                # VITE_API_URL=http://localhost:8000/api
npm run dev                         # http://localhost:5173
```

### Run the tests
```bash
cd backend
pytest                              # runs everything with coverage
```

---

## API reference

All endpoints except register/login need `Authorization: Bearer <access token>`.
Errors: `{"error": "message"}`.

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/register` | public | `{name, email, password}` (min 8 chars) |
| POST | `/api/auth/login` | public | `{email, password}` → `{access, refresh, user}` |
| GET | `/api/auth/me` | user | current user |
| PATCH | `/api/auth/me` | user | update display name `{name}` |
| POST | `/api/auth/change-password` | user | `{current_password, new_password}` |
| GET | `/api/events` | user | upcoming events, soonest first |
| GET | `/api/events/search` | user | filters: `name`, `venue`, `category`, `date_from`, `date_to` (YYYY-MM-DD), `min_price`, `max_price` |
| GET | `/api/events/:id` | user | one event |
| POST | `/api/events` | admin | create event (unique `code`) |
| PUT / PATCH | `/api/events/:id` | admin | update event |
| DELETE | `/api/events/:id` | admin | delete event |
| POST | `/api/events/:id/add-seats` | admin | `{"seats": 50}` |
| POST | `/api/events/:id/book` | user | `{"tickets": 2}` → booking + updated event |
| GET | `/api/bookings/me` | user | my bookings, newest first |
| POST | `/api/bookings/:id/cancel` | owner | cancel before event start |

### Business rules (all covered by tests)
- Event `code` is unique on create **and** update (an event may keep its own code).
- `tickets` must be a whole number ≥ 1 and ≤ seats available (rejects 0, -1, 1.5, "2", true, null); seats are unchanged on failure.
- Past / already-started events can't be booked.
- A booking stores user, event, tickets, total price, booking time and status (`confirmed` / `cancelled`).
- Only the owner can cancel, only before the event starts; cancelling returns the seats; a booking can't be cancelled twice.

---

## Test report

`cd backend && pytest` →

```
95 passed
TOTAL  414 statements, 10 missed → 98% coverage
```

> Paste your own latest `pytest` output here before submitting.

---

## My AI Usage

> **You must complete and personalise this section before submitting.** The assessment requires an honest account in your own words.

**Tools used:** Claude (Anthropic) – [add any others, e.g. GitHub Copilot, ChatGPT].

**How I used them:**
- I used Claude to plan the architecture (Django + DRF, service layer, models, endpoint design).
- Claude generated the first version of the backend (models, serializers, services, views, URLs), the pytest test suite, the React/Tailwind frontend and this README.
- [Describe what *you* did: what you reviewed, changed, debugged, wrote yourself, and which commits are AI-assisted.]

**Reflection:**
[Write your own reflection: what AI sped up, where you had to correct or verify it, what you learned about TDD, concurrency (`select_for_update`), JWT auth and React state, and what you would do differently.]

All AI chat sessions are saved unedited in [`prompts/`](prompts/).
