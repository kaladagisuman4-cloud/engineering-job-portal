async function loadJobs() {
    try {
        const response = await fetch("http://localhost:5000/api/jobs");

        if (!response.ok) {
            throw new Error("Failed to fetch jobs");
        }

        const jobs = await response.json();

        const jobsGrid = document.getElementById("jobsGrid");

        jobsGrid.innerHTML = "";

        jobs.forEach(job => {
            const jobCard = document.createElement("div");

            jobCard.className = "job-card";

            jobCard.innerHTML = `
                <div class="job-card-header">
                    <div>
                        <h3>${job.title}</h3>
                        <p>${job.company}</p>
                    </div>
                    <i class="fas fa-briefcase"></i>
                </div>

                <div class="job-details">
                    <span>
                        <i class="fas fa-map-marker-alt"></i>
                        ${job.location}
                    </span>

                    <span>
                        <i class="fas fa-clock"></i>
                        ${job.type}
                    </span>
                </div>

                <button class="btn-sm-primary">
                    Apply Now
                </button>
            `;

            jobsGrid.appendChild(jobCard);
        });

    } catch (error) {
        console.error("Error loading jobs:", error);

        document.getElementById("jobsGrid").innerHTML = `
            <p>Unable to load jobs. Please make sure the backend is running.</p>
        `;
    }
}

loadJobs();