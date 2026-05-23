const express = require("express");
const cors = require("cors");
const sqlite3 = require("sqlite3").verbose();
const multer = require("multer");
const path = require("path");

const app = express();

/* ==========================
   MIDDLEWARE
========================== */
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static("uploads"));

/* ==========================
   DATABASE
========================== */
const db = new sqlite3.Database("./database.db", (err) => {
    if (err) {
        console.log("Database Error:", err.message);
    } else {
        console.log("SQLite Connected");
    }
});

/* ==========================
   FILE UPLOAD
========================== */
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "uploads/");
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({ storage });

/* ==========================
   CREATE TABLES
========================== */
db.run(`
CREATE TABLE IF NOT EXISTS students (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    email TEXT UNIQUE,
    branch TEXT,
    skills TEXT,
    password TEXT,
    resume TEXT
)
`);

db.run(`
CREATE TABLE IF NOT EXISTS jobs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    company TEXT,
    location TEXT,
    salary TEXT
)
`);

db.run(`
CREATE TABLE IF NOT EXISTS applications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER,
    job_id INTEGER,
    status TEXT DEFAULT 'Applied'
)
`);

/* ==========================
   HOME ROUTE
========================== */
app.get("/", (req, res) => {
    res.send("Internship Portal Backend Running");
});

/* ==========================
   REGISTER STUDENT
========================== */
app.post("/students", (req, res) => {

    const { name, email, branch, skills, password } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({
            message: "Required fields missing"
        });
    }

    db.run(
        `INSERT INTO students 
        (name, email, branch, skills, password)
        VALUES (?, ?, ?, ?, ?)`,
        [name, email, branch, skills, password],

        function (err) {

            if (err) {
                return res.status(500).json({
                    error: err.message
                });
            }

            res.json({
                message: "Student Registered Successfully",
                studentId: this.lastID
            });
        }
    );
});

/* ==========================
   STUDENT LOGIN
========================== */
app.post("/student-login", (req, res) => {

    console.log("LOGIN REQUEST:", req.body);

    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            message: "Email or Password missing"
        });
    }

    db.get(
        `SELECT * FROM students WHERE email = ?`,
        [email],
        (err, row) => {

            if (err) {
                return res.status(500).json({
                    error: err.message
                });
            }

            // Email not found
            if (!row) {
                return res.status(401).json({
                    message: "Invalid Email"
                });
            }

            // Password mismatch
            if (row.password !== password) {
                return res.status(401).json({
                    message: "Invalid Password"
                });
            }

            res.json({
                message: "Login Successful",
                student: row
            });
        }
    );
});

/* ==========================
   UPLOAD RESUME
========================== */
app.post(
    "/upload-resume",
    upload.single("resume"),
    (req, res) => {

        if (!req.file) {
            return res.status(400).json({
                message: "No file uploaded"
            });
        }

        res.json({
            message: "Resume Uploaded Successfully",
            file: req.file.filename
        });
    }
);

/* ==========================
   GET ALL STUDENTS
========================== */
app.get("/students", (req, res) => {

    db.all(
        `SELECT * FROM students`,
        [],
        (err, rows) => {

            if (err) {
                return res.status(500).json(err);
            }

            res.json(rows);
        }
    );
});

/* ==========================
   ADD JOB
========================== */
app.post("/jobs", (req, res) => {

    const { title, company, location, salary } = req.body;

    if (!title || !company) {
        return res.status(400).json({
            message: "Job title and company required"
        });
    }

    db.run(
        `INSERT INTO jobs
        (title, company, location, salary)
        VALUES (?, ?, ?, ?)`,
        [title, company, location, salary],

        function (err) {

            if (err) {
                return res.status(500).json(err);
            }

            res.json({
                message: "Job Added Successfully",
                jobId: this.lastID
            });
        }
    );
});

/* ==========================
   GET JOBS
========================== */
app.get("/jobs", (req, res) => {

    db.all(
        `SELECT * FROM jobs`,
        [],
        (err, rows) => {

            if (err) {
                return res.status(500).json(err);
            }

            res.json(rows);
        }
    );
});

/* ==========================
   APPLY JOB
========================== */
app.post("/apply", (req, res) => {

    const { student_id, job_id } = req.body;

    if (!student_id || !job_id) {
        return res.status(400).json({
            message: "Student ID and Job ID required"
        });
    }

    db.run(
        `INSERT INTO applications
        (student_id, job_id)
        VALUES (?, ?)`,
        [student_id, job_id],

        function (err) {

            if (err) {
                return res.status(500).json(err);
            }

            res.json({
                message: "Applied Successfully"
            });
        }
    );
});

/* ==========================
   VIEW APPLICATIONS
========================== */
app.get("/applications", (req, res) => {

    db.all(
        `
        SELECT
            applications.id,
            students.name AS student_name,
            jobs.title AS job_title,
            jobs.company,
            applications.status
        FROM applications
        JOIN students
            ON students.id = applications.student_id
        JOIN jobs
            ON jobs.id = applications.job_id
        `,
        [],
        (err, rows) => {

            if (err) {
                return res.status(500).json(err);
            }

            res.json(rows);
        }
    );
});

/* ==========================
   SERVER
========================== */
app.listen(5000, () => {
    console.log("Server running on port 5000");
});