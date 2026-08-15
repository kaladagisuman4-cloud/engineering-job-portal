const express = require("express");
const cors = require("cors");
const sqlite3 = require("sqlite3").verbose();

const app = express();
const PORT = 5000;

// ============================================
// MIDDLEWARE
// ============================================

app.use(cors());
app.use(express.json());


// ============================================
// DATABASE
// ============================================

const db = new sqlite3.Database(
    "./engineerjobs.db",
    (err) => {

        if (err) {

            console.error(
                "Database connection failed:",
                err.message
            );

        } else {

            console.log(
                "Connected to EngineerJobs database"
            );

        }

    }
);


// ============================================
// CREATE TABLES
// ============================================

db.serialize(() => {


    // USERS

    db.run(`
        CREATE TABLE IF NOT EXISTS users (

            id INTEGER PRIMARY KEY AUTOINCREMENT,

            name TEXT NOT NULL,

            email TEXT UNIQUE NOT NULL,

            password TEXT NOT NULL

        )
    `);


    // COMPANIES

    db.run(`
        CREATE TABLE IF NOT EXISTS companies (

            id INTEGER PRIMARY KEY AUTOINCREMENT,

            name TEXT NOT NULL,

            website TEXT

        )
    `);


    // JOBS

    db.run(`
        CREATE TABLE IF NOT EXISTS jobs (

            id INTEGER PRIMARY KEY AUTOINCREMENT,

            company_id INTEGER,

            title TEXT NOT NULL,

            location TEXT,

            salary TEXT,

            type TEXT,

            experience TEXT,

            skills TEXT,

            description TEXT

        )
    `);


    // APPLICATIONS

    db.run(`
        CREATE TABLE IF NOT EXISTS applications (

            id INTEGER PRIMARY KEY AUTOINCREMENT,

            user_id INTEGER,

            job_id INTEGER,

            name TEXT,

            email TEXT,

            phone TEXT,

            status TEXT DEFAULT 'Applied',

            applied_at DATETIME DEFAULT CURRENT_TIMESTAMP,

            UNIQUE(user_id, job_id)

        )
    `);

});


// ============================================
// HOME
// ============================================

app.get("/", (req, res) => {

    res.json({

        success: true,

        message:
            "EngineerJobs Backend API is running"

    });

});


// ============================================
// GET ALL JOBS
// ============================================

app.get("/api/jobs", (req, res) => {


    const sql = `

        SELECT

            jobs.id,

            jobs.title,

            companies.name AS company,

            companies.website,

            jobs.location,

            jobs.salary,

            jobs.type,

            jobs.experience,

            jobs.skills,

            jobs.description

        FROM jobs

        LEFT JOIN companies

        ON jobs.company_id = companies.id

        ORDER BY jobs.id DESC

    `;


    db.all(
        sql,
        [],
        (err, rows) => {


            if (err) {

                console.error(
                    "Jobs error:",
                    err.message
                );

                return res.status(500).json({

                    success: false,

                    message:
                        "Unable to load jobs"

                });

            }


            console.log(
                "Sending jobs:",
                rows.length
            );


            res.json(rows);

        }

    );

});


// ============================================
// GET SINGLE JOB
// ============================================

app.get("/api/jobs/:id", (req, res) => {


    const sql = `

        SELECT

            jobs.id,

            jobs.title,

            companies.name AS company,

            companies.website,

            jobs.location,

            jobs.salary,

            jobs.type,

            jobs.experience,

            jobs.skills,

            jobs.description

        FROM jobs

        LEFT JOIN companies

        ON jobs.company_id = companies.id

        WHERE jobs.id = ?

    `;


    db.get(
        sql,
        [req.params.id],
        (err, job) => {


            if (err) {

                return res.status(500).json({

                    success: false,

                    message:
                        "Unable to load job"

                });

            }


            if (!job) {

                return res.status(404).json({

                    success: false,

                    message:
                        "Job not found"

                });

            }


            res.json(job);

        }

    );

});


// ============================================
// REGISTER
// ============================================

app.post("/api/register", (req, res) => {


    const {
        name,
        email,
        password
    } = req.body;


    if (
        !name ||
        !email ||
        !password
    ) {

        return res.status(400).json({

            success: false,

            message:
                "Name, email and password are required"

        });

    }


    const sql = `

        INSERT INTO users
        (name, email, password)

        VALUES (?, ?, ?)

    `;


    db.run(

        sql,

        [
            name.trim(),

            email
                .trim()
                .toLowerCase(),

            password

        ],

        function (err) {


            if (err) {


                if (
                    err.message.includes(
                        "UNIQUE"
                    )
                ) {

                    return res.status(409).json({

                        success: false,

                        message:
                            "Email already registered"

                    });

                }


                console.error(
                    "Registration error:",
                    err.message
                );


                return res.status(500).json({

                    success: false,

                    message:
                        "Registration failed"

                });

            }


            res.status(201).json({

                success: true,

                message:
                    "Account created successfully",

                user: {

                    id: this.lastID,

                    name:
                        name.trim(),

                    email:
                        email
                            .trim()
                            .toLowerCase()

                }

            });

        }

    );

});


// ============================================
// LOGIN
// ============================================

app.post("/api/login", (req, res) => {


    const {
        email,
        password
    } = req.body;


    if (
        !email ||
        !password
    ) {

        return res.status(400).json({

            success: false,

            message:
                "Email and password are required"

        });

    }


    const sql = `

        SELECT

            id,

            name,

            email

        FROM users

        WHERE email = ?

        AND password = ?

    `;


    db.get(

        sql,

        [
            email
                .trim()
                .toLowerCase(),

            password

        ],

        (err, user) => {


            if (err) {

                console.error(
                    "Login error:",
                    err.message
                );

                return res.status(500).json({

                    success: false,

                    message:
                        "Login failed"

                });

            }


            if (!user) {

                return res.status(401).json({

                    success: false,

                    message:
                        "Invalid email or password"

                });

            }


            res.json({

                success: true,

                message:
                    "Login successful",

                user

            });

        }

    );

});


// ============================================
// GET COMPANIES
// ============================================

app.get("/api/companies", (req, res) => {


    db.all(

        `

        SELECT *

        FROM companies

        ORDER BY name ASC

        `,

        [],

        (err, rows) => {


            if (err) {

                return res.status(500).json({

                    success: false,

                    message:
                        "Unable to load companies"

                });

            }


            res.json(rows);

        }

    );

});


// ============================================
// APPLY FOR JOB
// ============================================

app.post("/api/applications", (req, res) => {


    const {
        user_id,
        job_id,
        name,
        email,
        phone
    } = req.body;


    // Check required fields

    if (
        !user_id ||
        !job_id ||
        !name ||
        !email ||
        !phone
    ) {

        return res.status(400).json({

            success: false,

            message:
                "Name, email, phone, user ID and job ID are required"

        });

    }


    // Check whether job exists

    db.get(

        `

        SELECT id

        FROM jobs

        WHERE id = ?

        `,

        [job_id],

        (jobError, job) => {


            if (jobError) {

                return res.status(500).json({

                    success: false,

                    message:
                        "Unable to check job"

                });

            }


            if (!job) {

                return res.status(404).json({

                    success: false,

                    message:
                        "Job not found"

                });

            }


            // Insert application

            const sql = `

                INSERT INTO applications

                (
                    user_id,
                    job_id,
                    name,
                    email,
                    phone,
                    status
                )

                VALUES (?, ?, ?, ?, ?, 'Applied')

            `;


            db.run(

                sql,

                [
                    user_id,
                    job_id,
                    name.trim(),
                    email.trim().toLowerCase(),
                    phone.trim()
                ],

                function (err) {


                    if (err) {


                        // Already applied

                        if (
                            err.message.includes(
                                "UNIQUE"
                            )
                        ) {

                            return res.status(409).json({

                                success: false,

                                message:
                                    "You have already applied for this job"

                            });

                        }


                        console.error(
                            "Application error:",
                            err.message
                        );


                        return res.status(500).json({

                            success: false,

                            message:
                                "Application failed"

                        });

                    }


                    console.log(
                        "Application submitted:",
                        this.lastID
                    );


                    // IMPORTANT:
                    // application-success.html
                    // uses this ID

                    res.status(201).json({

                        success: true,

                        message:
                            "Application submitted successfully",

                        applicationId:
                            this.lastID

                    });

                }

            );

        }

    );

});


// ============================================
// GET USER APPLICATIONS
// ============================================

app.get(
    "/api/applications/:userId",
    (req, res) => {


        const sql = `

            SELECT

                applications.id,

                applications.name,

                applications.email,

                applications.phone,

                applications.status,

                applications.applied_at,

                jobs.title,

                companies.name AS company,

                jobs.location

            FROM applications

            INNER JOIN jobs

            ON applications.job_id = jobs.id

            LEFT JOIN companies

            ON jobs.company_id = companies.id

            WHERE applications.user_id = ?

            ORDER BY applications.applied_at DESC

        `;


        db.all(

            sql,

            [req.params.userId],

            (err, rows) => {


                if (err) {

                    console.error(
                        "Applications error:",
                        err.message
                    );

                    return res.status(500).json({

                        success: false,

                        message:
                            "Unable to load applications"

                    });

                }


                res.json(rows);

            }

        );

    }

);


// ============================================
// START SERVER
// ============================================

app.listen(
    PORT,
    () => {

        console.log("");

        console.log(
            "================================="
        );

        console.log(
            "🚀 EngineerJobs Backend Started"
        );

        console.log(
            "================================="
        );

        console.log(
            `🌐 http://localhost:${PORT}`
        );

        console.log(
            "💼 GET  /api/jobs"
        );

        console.log(
            "🏢 GET  /api/companies"
        );

        console.log(
            "🔐 POST /api/register"
        );

        console.log(
            "🔑 POST /api/login"
        );

        console.log(
            "📝 POST /api/applications"
        );

        console.log(
            "📋 GET  /api/applications/:userId"
        );

        console.log(
            "================================="
        );

    }
);