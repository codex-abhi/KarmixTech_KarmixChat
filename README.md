# KarmixChat

KarmixChat is a full-stack real-time chat and AI assistant application built with PHP, MySQL, HTML, CSS and JavaScript.

## Main Features

- User registration and login
- Session authentication and logout
- Online/offline user status
- User-to-user private chat
- Live message refresh with polling
- AI assistant chat with Gemini API support
- AI conversation history
- Search AI messages
- Bookmarks for AI replies
- Profile editing
- Dark/light theme
- Responsive mobile sidebar
- Voice input when supported by the browser
- Form validation and protected API routes
- Clean frontend/backend structure

## Technology

- Frontend: HTML, CSS, JavaScript
- Backend: PHP 8+
- Database: MySQL
- AI: Google Gemini API

## Demo Login

Email: `abhishek@gmail.com`

Password: `password`

Another demo user:

Email: `rahul@gmail.com`

Password: `password`

## Run locally

1. Make sure MySQL is running.
2. Import `backend/database/database.sql` into MySQL.
3. The project is configured for the local MySQL password `123456789`. Change it through environment variables if your MySQL password is different.
4. No database import is required for the first run: the application creates the database tables and demo users automatically when the local MySQL account has permission to create the database. The included SQL file is also available for manual import.
5. Optional: set `GEMINI_API_KEY` in your environment for live Gemini replies. Without a key, KarmixChat uses a small local fallback so the complete UI and chat flow still work.
5. Run `run.bat`, or use:

```bash
php -S localhost:8000
```

6. Open `http://localhost:8000`.

## GitHub security

Do not commit a real Gemini API key or private production credentials. Use environment variables for deployment.

## Internship

This project was developed for the Karmix Tech Full Stack Web Development Internship. The internship guidelines require a responsive UI, authentication, frontend/backend integration, database integration, REST API implementation, protected pages, validation, structured code and a GitHub README.
