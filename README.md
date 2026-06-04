# School Management System

A role-based school management system developed with Node.js, Express.js, MongoDB and EJS.

## Features

### Authentication
- User login system
- Session-based authentication
- Role-based authorization

### Student Functions
- View grades
- View announcements
- View attendance records

### Teacher Functions
- Add, update and delete grades
- Publish announcements
- Manage attendance records

## Technologies Used

- Node.js
- Express.js
- MongoDB
- Mongoose
- EJS
- Express Session
- HTML
- CSS

## Project Structure

```text
models/
public/
views/
server.js
```

## Database Models

### User
- Username
- Password
- Role (Student / Teacher)

### Grade
- Student
- Course
- Grade

### Announcement
- Title
- Content
- Date

### Attendance
- Student
- Attendance Status
- Date
```

## Installation

```bash
git clone https://github.com/soykannemree/school-management-system.git
cd school-management-system
npm install
npm start
```

## Purpose

This project was developed as a backend-focused educational management system to practice:

- Authentication and authorization
- CRUD operations
- MongoDB integration
- Role-based access control
- Backend development with Node.js and Express

## Future Improvements

- Password hashing with bcrypt
- REST API architecture
- Environment variables (.env)
- Admin dashboard
- Docker support
- Automated testing

## Author

Emre Soykan
