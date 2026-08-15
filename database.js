const sqlite3 = require("sqlite3").verbose();

const db = new sqlite3.Database("./engineerjobs.db", (err) => {
    if (err) {
        console.error("❌ Database connection failed:", err.message);
    } else {
        console.log("✅ Connected to EngineerJobs database");
    }
});

db.serialize(() => {

    // =========================
    // USERS
    // =========================

    db.run(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL
        )
    `);

    console.log("✅ Users table ready");


    // =========================
    // COMPANIES
    // =========================

    db.run(`
        CREATE TABLE IF NOT EXISTS companies (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT UNIQUE NOT NULL,
            location TEXT,
            industry TEXT,
            website TEXT
        )
    `);

    console.log("✅ Companies table ready");


    // =========================
    // DELETE OLD JOB TABLE
    // =========================

    db.run(`DROP TABLE IF EXISTS jobs`, (err) => {

        if (err) {
            console.error("❌ Old jobs table error:", err.message);
            return;
        }

        console.log("🗑️ Old jobs table removed");


        // =========================
        // CREATE NEW JOBS TABLE
        // =========================

        db.run(`
            CREATE TABLE jobs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                company_id INTEGER NOT NULL,
                title TEXT NOT NULL,
                location TEXT,
                salary TEXT,
                type TEXT,
                experience TEXT,
                skills TEXT,
                description TEXT,
                FOREIGN KEY (company_id) REFERENCES companies(id)
            )
        `, (err) => {

            if (err) {
                console.error("❌ Jobs table error:", err.message);
                return;
            }

            console.log("✅ New jobs table ready");

            addCompanies();

        });

    });


    // =========================
    // APPLICATIONS
    // =========================

    function createApplicationsTable() {

        db.run(`
            CREATE TABLE IF NOT EXISTS applications (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                job_id INTEGER NOT NULL,
                status TEXT DEFAULT 'Applied',
                applied_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id),
                FOREIGN KEY (job_id) REFERENCES jobs(id)
            )
        `, (err) => {

            if (err) {
                console.error(
                    "❌ Applications table error:",
                    err.message
                );
            } else {
                console.log("✅ Applications table ready");
            }

        });

    }


    // =========================
    // COMPANIES
    // =========================

    function addCompanies() {

        const companies = [

            ["TCS", "Bangalore", "Information Technology", "https://www.tcs.com"],
            ["Infosys", "Bangalore", "Information Technology", "https://www.infosys.com"],
            ["Wipro", "Bangalore", "Information Technology", "https://www.wipro.com"],
            ["Accenture", "Bangalore", "Information Technology", "https://www.accenture.com"],
            ["Cognizant", "Bangalore", "Information Technology", "https://www.cognizant.com"],
            ["HCLTech", "Noida", "Information Technology", "https://www.hcltech.com"],
            ["Tech Mahindra", "Pune", "Information Technology", "https://www.techmahindra.com"],
            ["Capgemini", "Mumbai", "Information Technology", "https://www.capgemini.com"],
            ["IBM", "Bangalore", "Information Technology", "https://www.ibm.com"],
            ["Deloitte", "Bangalore", "Consulting", "https://www.deloitte.com"],

            ["Amazon", "Bangalore", "E-Commerce", "https://www.amazon.jobs"],
            ["Microsoft", "Hyderabad", "Technology", "https://www.microsoft.com"],
            ["Google", "Bangalore", "Technology", "https://careers.google.com"],
            ["Oracle", "Bangalore", "Technology", "https://www.oracle.com"],
            ["SAP", "Bangalore", "Software", "https://www.sap.com"],
            ["Cisco", "Bangalore", "Networking", "https://www.cisco.com"],
            ["Intel", "Bangalore", "Semiconductors", "https://www.intel.com"],
            ["NVIDIA", "Bangalore", "Artificial Intelligence", "https://www.nvidia.com"],
            ["Qualcomm", "Hyderabad", "Semiconductors", "https://www.qualcomm.com"],
            ["Adobe", "Noida", "Software", "https://www.adobe.com"],

            ["Salesforce", "Hyderabad", "Cloud Computing", "https://www.salesforce.com"],
            ["ServiceNow", "Hyderabad", "Cloud Computing", "https://www.servicenow.com"],
            ["VMware", "Bangalore", "Cloud Computing", "https://www.vmware.com"],
            ["LTIMindtree", "Bangalore", "Information Technology", "https://www.ltimindtree.com"],
            ["Persistent Systems", "Pune", "Information Technology", "https://www.persistent.com"],
            ["Mphasis", "Bangalore", "Information Technology", "https://www.mphasis.com"],
            ["Hexaware", "Mumbai", "Information Technology", "https://hexaware.com"],
            ["Zoho", "Chennai", "Software", "https://www.zoho.com"],
            ["Freshworks", "Chennai", "Software", "https://www.freshworks.com"],
            ["PhonePe", "Bangalore", "FinTech", "https://www.phonepe.com"],

            ["Paytm", "Noida", "FinTech", "https://paytm.com"],
            ["Flipkart", "Bangalore", "E-Commerce", "https://www.flipkartcareers.com"],
            ["Walmart", "Bangalore", "Retail Technology", "https://careers.walmart.com"],
            ["EY", "Bangalore", "Consulting", "https://www.ey.com"],
            ["KPMG", "Bangalore", "Consulting", "https://kpmg.com"],
            ["PwC", "Bangalore", "Consulting", "https://www.pwc.com"],
            ["Genpact", "Bangalore", "Business Services", "https://www.genpact.com"],
            ["Bosch", "Bangalore", "Automotive", "https://www.bosch.com"],
            ["Siemens", "Bangalore", "Engineering", "https://www.siemens.com"],
            ["Honeywell", "Bangalore", "Engineering", "https://www.honeywell.com"],

            ["Dell Technologies", "Bangalore", "Technology", "https://www.dell.com"],
            ["HP", "Bangalore", "Technology", "https://www.hp.com"],
            ["Ericsson", "Bangalore", "Telecommunications", "https://www.ericsson.com"],
            ["Nokia", "Bangalore", "Telecommunications", "https://www.nokia.com"],
            ["Motorola Solutions", "Bangalore", "Telecommunications", "https://www.motorolasolutions.com"],
            ["Jio", "Mumbai", "Telecommunications", "https://www.jio.com"],
            ["Reliance Industries", "Mumbai", "Conglomerate", "https://www.ril.com"],
            ["Tata Technologies", "Pune", "Engineering", "https://www.tatatechnologies.com"],
            ["Mindtree", "Bangalore", "Information Technology", "https://www.ltimindtree.com"],
            ["Accolite", "Bangalore", "Software", "https://www.accolite.com"]

        ];


        const sql = `
            INSERT OR IGNORE INTO companies
            (name, location, industry, website)
            VALUES (?, ?, ?, ?)
        `;


        const statement = db.prepare(sql);


        companies.forEach(company => {
            statement.run(company);
        });


        statement.finalize(() => {

            console.log(`✅ ${companies.length} companies ready`);

            addJobs();

        });

    }


    // =========================
    // JOBS
    // =========================

    function addJobs() {

        const jobs = [

            ["Software Engineer", "₹6 - ₹12 LPA", "Java, Python, SQL"],
            ["Frontend Developer", "₹5 - ₹10 LPA", "HTML, CSS, JavaScript, React"],
            ["Backend Developer", "₹6 - ₹14 LPA", "Node.js, Express, SQL"],
            ["Data Analyst", "₹5 - ₹11 LPA", "Python, SQL, Excel, Power BI"],
            ["Data Scientist", "₹8 - ₹18 LPA", "Python, Machine Learning, SQL"],
            ["DevOps Engineer", "₹7 - ₹16 LPA", "AWS, Docker, Kubernetes"],
            ["Cloud Engineer", "₹7 - ₹15 LPA", "AWS, Azure, Cloud Computing"],
            ["Full Stack Developer", "₹7 - ₹16 LPA", "React, Node.js, SQL"],
            ["AI/ML Engineer", "₹8 - ₹20 LPA", "Python, TensorFlow, Machine Learning"],
            ["Cyber Security Engineer", "₹6 - ₹15 LPA", "Cyber Security, Linux, Networking"]

        ];


        db.all(
            `SELECT id, name, location FROM companies`,
            (err, companies) => {

                if (err) {
                    console.error(
                        "❌ Company loading error:",
                        err.message
                    );
                    return;
                }


                const sql = `
                    INSERT INTO jobs
                    (
                        company_id,
                        title,
                        location,
                        salary,
                        type,
                        experience,
                        skills,
                        description
                    )
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                `;


                const statement = db.prepare(sql);


                companies.forEach(company => {

                    jobs.forEach(job => {

                        statement.run(
                            company.id,
                            job[0],
                            company.location,
                            job[1],
                            "Full Time",
                            "0-3 years",
                            job[2],
                            `Work as a ${job[0]} at ${company.name}.`
                        );

                    });

                });


                statement.finalize(() => {

                    console.log(
                        `✅ ${companies.length * jobs.length} jobs added`
                    );

                    createApplicationsTable();

                    console.log("");
                    console.log("================================");
                    console.log("🚀 ENGINEERJOBS DATABASE READY");
                    console.log("================================");
                    console.log(`🏢 Companies: ${companies.length}`);
                    console.log(`💼 Jobs: ${companies.length * jobs.length}`);
                    console.log("================================");

                });

            }
        );

    }

});


// =========================
// EXPORT
// =========================

module.exports = db;