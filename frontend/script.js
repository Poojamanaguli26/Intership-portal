const API = "http://localhost:5000";

/* ===========================
   REGISTER STUDENT
=========================== */
async function registerStudent() {

    const name = document.getElementById("studentName").value;
    const email = document.getElementById("studentEmail").value;
    const branch = document.getElementById("studentBranch").value;
    const skills = document.getElementById("studentSkills").value;
    const password = document.getElementById("studentPassword").value;

    try {
        const response = await fetch(`${API}/students`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name,
                email,
                branch,
                skills,
                password
            })
        });

        const data = await response.json();

        alert(data.message || "Student Registered Successfully");

        document.getElementById("studentName").value = "";
        document.getElementById("studentEmail").value = "";
        document.getElementById("studentBranch").value = "";
        document.getElementById("studentSkills").value = "";
        document.getElementById("studentPassword").value = "";

        loadStudents();

    } catch (err) {
        console.log(err);
        alert("Registration Failed");
    }
}

/* ===========================
   STUDENT LOGIN
=========================== */
async function studentLogin() {

    const email =
        document.getElementById("loginEmail").value;

    const password =
        document.getElementById("loginPassword").value;

    const box =
        document.getElementById("loginResult");

    try {

        const response = await fetch(
            `${API}/student-login`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email,
                    password
                })
            }
        );

        const data = await response.json();

        console.log(data);

        if (!response.ok) {
            box.innerHTML =
                `<h3 style="color:red;">
                ${data.message}
                </h3>`;
            return;
        }

        localStorage.setItem(
            "student",
            JSON.stringify(data.student)
        );

        box.innerHTML =
            `<h3 style="color:green;">
            Login Successful
            </h3>`;

        alert("Login Successful");

    } catch (err) {

        console.log(err);

        box.innerHTML =
            `<h3 style="color:red;">
            Server Error
            </h3>`;
    }
}

/* ===========================
   LOAD STUDENTS
=========================== */
async function loadStudents() {

    try {

        const res =
            await fetch(`${API}/students`);

        const students =
            await res.json();

        const container =
            document.getElementById("students");

        container.innerHTML = "";

        students.forEach(s => {

            container.innerHTML += `
                <div class="student-card">
                    <h3>${s.name}</h3>
                    <p>${s.email}</p>
                    <p>${s.branch}</p>
                    <p>${s.skills}</p>
                </div>
            `;
        });

    } catch (err) {
        console.log(err);
    }
}

/* ===========================
   ADD JOB
=========================== */
async function addJob() {

    const title =
        document.getElementById("title").value;

    const company =
        document.getElementById("company").value;

    const location =
        document.getElementById("location").value;

    const salary =
        document.getElementById("salary").value;

    try {

        const response =
            await fetch(`${API}/jobs`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    title,
                    company,
                    location,
                    salary
                })
            });

        const data =
            await response.json();

        alert(data.message);

        document.getElementById("title").value = "";
        document.getElementById("company").value = "";
        document.getElementById("location").value = "";
        document.getElementById("salary").value = "";

        loadJobs();

    } catch (err) {
        console.log(err);
        alert("Job Add Failed");
    }
}

/* ===========================
   LOAD JOBS
=========================== */
async function loadJobs() {

    try {

        const res =
            await fetch(`${API}/jobs`);

        const jobs =
            await res.json();

        const container =
            document.getElementById("jobs");

        container.innerHTML = "";

        jobs.forEach(j => {

            container.innerHTML += `
                <div class="job-card">
                    <h3>${j.title}</h3>
                    <p>Company: ${j.company}</p>
                    <p>Location: ${j.location}</p>
                    <p>Salary: ${j.salary}</p>

                    <button onclick="applyJob(${j.id})">
                        Apply
                    </button>
                </div>
            `;
        });

    } catch (err) {
        console.log(err);
    }
}

/* ===========================
   APPLY JOB
=========================== */
async function applyJob(jobId) {

    const student =
        JSON.parse(
            localStorage.getItem("student")
        );

    if (!student) {
        alert("Please login first");
        return;
    }

    try {

        const response =
            await