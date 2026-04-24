# SeminarPro - Seminar Management System

## 📌 Overview

SeminarPro is a full-stack web application designed to simplify the management of seminars in an academic environment. It allows administrators, faculty, and students to interact seamlessly for organizing, registering, and tracking seminars.

---

## 🚀 Features

* 👨‍💼 Admin Dashboard to manage users and seminars
* 👩‍🏫 Faculty module to create and manage seminars
* 🎓 Student dashboard for seminar registration
* 📧 Email notifications system
* 🏆 Certificate generation
* 🔐 Secure authentication & role-based access

---

## 🛠️ Tech Stack

### Frontend

* React (TypeScript)
* Vite
* HTML, CSS

### Backend

* Java (Spring Boot)

### Database

* MySQL

---

## 📂 Project Structure

```
/src (Frontend)
/components
/pages
/seminar-management-system (Backend - Spring Boot)
/db.sql
```

---

## ⚙️ Setup Instructions

### 1. Clone the Repository

```
git clone https://github.com/Drashti2727/SeminarPro-SeminarManagementSystem.git
```

---

### 2. Setup Frontend

```
npm install
npm run dev
```

---

### 3. Setup Backend

* Open `seminar-management-system` folder in IDE (IntelliJ / Eclipse)
* Run Spring Boot application

---

### 4. Configure Environment Variables

Create a `.env` file:

```
DB_HOST=localhost
DB_PORT=3306
DB_NAME=seminarpro_db
DB_USER=root
DB_PASSWORD=your_password
GEMINI_API_KEY=your_api_key
```

---

## ☁️ Deployment

### Frontend

Deployed on Vercel

### Backend & Database

Deployed on Railway

---

## 🔐 Security Note

* Do NOT upload `.env` file to GitHub
* Use environment variables for secrets

---

## 👩‍💻 Author

Drashti

---

## 📜 License

This project is for educational purposes only.
