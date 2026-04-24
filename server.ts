import express from "express";
import mysql from "mysql2/promise";
import sqlite3 from "sqlite3";
import cors from "cors";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Fallback to .env.example if .env is missing
if (!fs.existsSync(path.join(__dirname, '.env')) && fs.existsSync(path.join(__dirname, '.env.example'))) {
  console.log("Using .env.example as fallback for environment variables.");
  const envConfig = dotenv.parse(fs.readFileSync(path.join(__dirname, '.env.example')));
  for (const k in envConfig) {
    process.env[k] = process.env[k] || envConfig[k];
  }
}

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Database Interface
interface DB {
  query: (sql: string, params?: any[]) => Promise<any>;
  isSQLite: boolean;
}

let db: DB;

// MySQL Configuration
const poolConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  port: parseInt(process.env.DB_PORT || '3306'),
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

// Initialize Database
async function initDb() {
  const dbName = process.env.DB_NAME || 'seminarpro_db';
  const dbHost = process.env.DB_HOST || 'localhost';
  const dbUser = process.env.DB_USER || 'root';
  
  try {
    // Try MySQL first
    console.log(`Attempting to connect to MySQL at ${dbHost}:${poolConfig.port}...`);
    const tempPool = mysql.createPool(poolConfig);
    try {
      const connection = await tempPool.getConnection();
      console.log(`Connection established to MySQL host ${dbHost}. Creating database if not exists...`);
      await connection.query(`CREATE DATABASE IF NOT EXISTS ${dbName}`);
      connection.release();
    } catch (connErr: any) {
      console.error(`MySQL Connection Error: ${connErr.message}`);
      throw connErr;
    } finally {
      await tempPool.end();
    }

    const mysqlPool = mysql.createPool({ ...poolConfig, database: dbName });
    db = {
      isSQLite: false,
      query: async (sql: string, params?: any[]) => {
        try {
          const [rows] = await mysqlPool.query(sql, params);
          return rows;
        } catch (queryErr: any) {
          console.error(`MySQL Query Error: ${queryErr.message}`);
          throw queryErr;
        }
      }
    };
    console.log(`Successfully connected to MySQL database: ${dbName} on ${dbHost}`);
  } catch (err: any) {
    const isConnectionError = ['ECONNREFUSED', 'ER_ACCESS_DENIED_ERROR', 'ENOTFOUND', 'ETIMEDOUT'].includes(err.code);
    
    if (isConnectionError) {
      const sqliteDb = new sqlite3.Database(path.join(__dirname, 'database.sqlite'));
      sqliteDb.run("PRAGMA foreign_keys = ON");
      
      db = {
        isSQLite: true,
        query: (sql: string, params?: any[]) => {
          return new Promise((resolve, reject) => {
            // Convert MySQL syntax to SQLite if necessary
            let sqliteSql = sql.replace(/ENUM\([^)]+\)/g, 'TEXT');
            sqliteSql = sqliteSql.replace(/BIGINT/g, 'INTEGER');
            sqliteSql = sqliteSql.replace(/BOOLEAN DEFAULT FALSE/g, 'INTEGER DEFAULT 0');
            sqliteSql = sqliteSql.replace(/TRUE/g, '1');
            sqliteSql = sqliteSql.replace(/FALSE/g, '0');
            
            const upperSql = sqliteSql.trim().toUpperCase();
            if (upperSql.startsWith('SELECT') || upperSql.startsWith('PRAGMA')) {
              sqliteDb.all(sqliteSql, params || [], (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
              });
            } else {
              sqliteDb.run(sqliteSql, params || [], function(err) {
                if (err) reject(err);
                else resolve({ insertId: this.lastID, affectedRows: this.changes });
              });
            }
          });
        }
      };
      console.log("MySQL not available. Using local SQLite database.");
    } else {
      throw err;
    }
  }

  // Create Tables
  await db.query(`
    CREATE TABLE IF NOT EXISTS users (
      id VARCHAR(255) PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL,
      role VARCHAR(50) NOT NULL
    )
  `);

  await db.query(`
    CREATE TABLE IF NOT EXISTS seminars (
      id VARCHAR(255) PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      description TEXT,
      date VARCHAR(50),
      startTime VARCHAR(50),
      location VARCHAR(255),
      capacity INTEGER,
      speaker VARCHAR(255),
      targetAudience VARCHAR(50),
      creatorId VARCHAR(255),
      imageUrl TEXT,
      isCompleted INTEGER DEFAULT 0,
      completedAt BIGINT,
      FOREIGN KEY (creatorId) REFERENCES users(id) ON DELETE SET NULL
    )
  `);

  await db.query(`
    CREATE TABLE IF NOT EXISTS registrations (
      id VARCHAR(255) PRIMARY KEY,
      seminarId VARCHAR(255),
      studentId VARCHAR(255),
      status VARCHAR(50) NOT NULL,
      timestamp BIGINT,
      isClaimed INTEGER DEFAULT 0,
      FOREIGN KEY (seminarId) REFERENCES seminars(id) ON DELETE CASCADE,
      FOREIGN KEY (studentId) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  await db.query(`
    CREATE TABLE IF NOT EXISTS emails (
      id VARCHAR(255) PRIMARY KEY,
      to_email VARCHAR(255) NOT NULL,
      sender VARCHAR(255) NOT NULL,
      subject VARCHAR(255),
      body TEXT,
      timestamp BIGINT,
      is_read INTEGER DEFAULT 0
    )
  `);

  // Seed data if empty
  const userCount = await db.query("SELECT COUNT(*) as count FROM users");
  if (userCount[0].count === 0) {
    console.log("Seeding initial users...");
    const mockUsers = [
      ['u1', 'Alice Student', 'student@test.com', 'password', 'STUDENT'],
      ['u2', 'Bob Student', 'bob@test.com', 'password', 'STUDENT'],
      ['u3', 'Charlie Student', 'charlie@test.com', 'password', 'STUDENT'],
      ['u4', 'Dr. Smith', 'faculty@test.com', 'password', 'FACULTY'],
      ['u5', 'Admin User', 'admin@test.com', 'password', 'ADMIN'],
      ['u6', 'Second Admin', 'admin2@test.com', 'password', 'ADMIN']
    ];
    for (const user of mockUsers) {
      await db.query("INSERT INTO users (id, name, email, password, role) VALUES (?, ?, ?, ?, ?)", user);
    }
  }

  const seminarCount = await db.query("SELECT COUNT(*) as count FROM seminars");
  if (seminarCount[0].count === 0) {
    console.log("Seeding initial seminars...");
    const mockSeminars = [
      ['s1', 'Advanced Java Spring Boot', 'Deep dive into Microservices, JPA, and Security.', '2024-03-15', '10:00 AM', 'Engineering Hall A', 2, 'Joshua Bloch', 'STUDENT', 'u5', 'https://images.unsplash.com/photo-1587620962725-abab7fe55159?auto=format&fit=crop&q=80&w=800', 0],
      ['s2', 'React Design Patterns', 'Building scalable UIs with modern React features like Hooks, Context, and Performance optimization.', '2024-03-20', '02:00 PM', 'Computer Lab 3', 20, 'Kent C. Dodds', 'ALL', 'u5', 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&q=80&w=800', 0],
      ['s3', 'Machine Learning Basics', 'Introduction to supervised and unsupervised learning using Python.', '2024-03-25', '09:30 AM', 'Main Auditorium', 50, 'Andrew Ng', 'STUDENT', 'u5', 'https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?auto=format&fit=crop&q=80&w=800', 0],
      ['s4', 'Cybersecurity Essentials', 'Protecting networks and data from modern threats.', '2024-04-02', '11:00 AM', 'Security Hall', 15, 'Kevin Mitnick', 'FACULTY', 'u5', 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=800', 0],
      ['s5', 'Admin 2 Seminar', 'This seminar should only be visible to Admin 2.', '2024-05-10', '03:00 PM', 'Virtual Room', 10, 'John Doe', 'ALL', 'u6', 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&q=80&w=800', 0]
    ];
    for (const sem of mockSeminars) {
      await db.query("INSERT INTO seminars (id, title, description, date, startTime, location, capacity, speaker, targetAudience, creatorId, imageUrl, isCompleted) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)", sem);
    }
  }

  const regCount = await db.query("SELECT COUNT(*) as count FROM registrations");
  if (regCount[0].count === 0) {
    console.log("Seeding initial registrations...");
    const mockRegs = [
      ['r1', 's1', 'u2', 'CONFIRMED', 1698000000000],
      ['r2', 's1', 'u3', 'WAITING', 1698000005000]
    ];
    for (const reg of mockRegs) {
      await db.query("INSERT INTO registrations (id, seminarId, studentId, status, timestamp) VALUES (?, ?, ?, ?, ?)", reg);
    }
  }
}

// API routes
app.get("/api/health", async (req, res) => {
  try {
    await db.query("SELECT 1");
    res.json({ 
      status: "ok", 
      database: db.isSQLite ? "sqlite" : "mysql",
      host: db.isSQLite ? "local file" : (process.env.DB_HOST || 'localhost')
    });
  } catch (err) {
    res.status(500).json({ status: "error", error: (err as Error).message });
  }
});

app.get("/api/users", async (req, res) => {
  try {
    const rows = await db.query("SELECT id, name, email, password, role FROM users");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

app.post("/api/users", async (req, res) => {
  const { id, name, email, password, role } = req.body;
  try {
    await db.query(
      "INSERT INTO users (id, name, email, password, role) VALUES (?, ?, ?, ?, ?)",
      [id, name, email, password, role]
    );
    res.status(201).json({ id, name, email, role });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

app.get("/api/seminars", async (req, res) => {
  try {
    const rows = await db.query("SELECT * FROM seminars");
    const seminars = rows.map((r: any) => ({
      ...r,
      isCompleted: !!r.isCompleted,
      completedAt: r.completedAt ? Number(r.completedAt) : undefined
    }));
    res.json(seminars);
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

app.post("/api/seminars", async (req, res) => {
  const { id, title, description, date, startTime, location, capacity, speaker, targetAudience, creatorId, imageUrl, completedAt } = req.body;
  try {
    await db.query(
      "INSERT INTO seminars (id, title, description, date, startTime, location, capacity, speaker, targetAudience, creatorId, imageUrl, isCompleted, completedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?)",
      [id, title, description, date, startTime, location, capacity, speaker, targetAudience, creatorId, imageUrl, completedAt || null]
    );
    res.status(201).json({ ...req.body, isCompleted: false });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

app.put("/api/seminars/:id", async (req, res) => {
  const { id } = req.params;
  const { title, description, date, startTime, location, capacity, speaker, targetAudience, imageUrl, isCompleted, completedAt } = req.body;
  try {
    await db.query(
      "UPDATE seminars SET title=?, description=?, date=?, startTime=?, location=?, capacity=?, speaker=?, targetAudience=?, imageUrl=?, isCompleted=?, completedAt=? WHERE id=?",
      [title, description, date, startTime, location, capacity, speaker, targetAudience, imageUrl, isCompleted ? 1 : 0, completedAt || null, id]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

app.delete("/api/seminars/:id", async (req, res) => {
  const { id } = req.params;
  try {
    await db.query("DELETE FROM seminars WHERE id=?", [id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

app.get("/api/registrations", async (req, res) => {
  try {
    const rows = await db.query("SELECT * FROM registrations");
    const registrations = rows.map((r: any) => ({
      ...r,
      timestamp: Number(r.timestamp),
      isClaimed: !!r.isClaimed
    }));
    res.json(registrations);
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

app.post("/api/registrations/claim/:id", async (req, res) => {
  const { id } = req.params;
  try {
    await db.query("UPDATE registrations SET isClaimed = 1 WHERE id = ?", [id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

app.post("/api/registrations", async (req, res) => {
  const { id, seminarId, studentId, status, timestamp } = req.body;
  try {
    await db.query(
      "INSERT INTO registrations (id, seminarId, studentId, status, timestamp) VALUES (?, ?, ?, ?, ?)",
      [id, seminarId, studentId, status, timestamp]
    );
    res.status(201).json(req.body);
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

app.put("/api/registrations/:id", async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  try {
    await db.query("UPDATE registrations SET status=? WHERE id=?", [status, id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

app.delete("/api/registrations/:id", async (req, res) => {
  const { id } = req.params;
  try {
    await db.query("DELETE FROM registrations WHERE id=?", [id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

app.get("/api/emails", async (req, res) => {
  try {
    const rows = await db.query("SELECT * FROM emails ORDER BY timestamp DESC");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

app.post("/api/emails", async (req, res) => {
  const { id, to_email, sender, subject, body, timestamp } = req.body;
  try {
    await db.query(
      "INSERT INTO emails (id, to_email, sender, subject, body, timestamp) VALUES (?, ?, ?, ?, ?, ?)",
      [id, to_email, sender, subject, body, timestamp]
    );
    res.status(201).json(req.body);
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

app.put("/api/emails/:id/read", async (req, res) => {
  const { id } = req.params;
  try {
    await db.query("UPDATE emails SET is_read=1 WHERE id=?", [id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

// Vite Middleware
async function startServer() {
  try {
    await initDb();
  } catch (err) {
    console.error("Failed to initialize database:", err);
  }

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*all", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
