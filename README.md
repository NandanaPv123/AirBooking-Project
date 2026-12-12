AirBooking – Flight Booking System

Project Overview

AirBooking is a web-based flight booking application that allows users to search flights, book tickets, make simulated payments, and check live flight status. Administrators can manage flights and approve registered users.

Features

User Features

- User registration and login
- JWT authentication
- Flight search by departure, arrival, date, and available seats
- Flight booking
- Simulated payment and booking confirmation
- My Trips – view booking history
- Live flight status using AirLabs API

Admin Features

- Admin dashboard
- Approve or reject registered users
- Add, edit, and delete flights
- Manage flight status
- View flight details

Backend Features

- Django REST Framework APIs
- JWT authentication and token refresh
- Celery background task for approval emails
- Redis message broker
- Flight and booking management

Technologies Used

Frontend: React.js, Vite, HTML, CSS, JavaScript

Backend: Python, Django, Django REST Framework

Database: SQLite, MySQL-compatible Django ORM

Authentication: Simple JWT

External API: AirLabs API

Background Tasks: Celery and Redis

Project Structure

AirBooking/
├── accounts/
├── bookings/
├── flights/
├── config/
├── frontend/
├── manage.py
├── requirements.txt
├── .env
└── README.md

Installation and Setup

1. Clone the repository

git clone YOUR_GITHUB_REPOSITORY_URL
cd AirBooking

2. Backend Setup

Create and activate a virtual environment:

python -m venv venv

Install dependencies:

pip install -r requirements.txt

Create a ".env" file in the backend root directory:

AIRLABS_API_KEY=your_airlabs_api_key

Run migrations:

python manage.py migrate

Create an admin account:

python manage.py createsuperuser

Start Django:

python manage.py runserver

3. Redis and Celery Setup

Start Redis and run the Celery worker:

python -m celery -A config worker -l info --pool=solo

4. Frontend Setup

Open another terminal:

cd frontend
npm install
npm run dev

Open the frontend URL displayed in the terminal.

Important Notes

- A valid AirLabs API key is required for live flight status.
- Redis must be running for Celery background tasks.
- Payments are simulated for demonstration purposes.
- Never upload your ".env" file or API keys to GitHub.

Author

Developed as a Flight Booking System project using Django REST Framework and React.