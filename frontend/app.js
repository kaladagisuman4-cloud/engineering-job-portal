console.log("🚀 EngineerJobs frontend loaded successfully.");

let currentFilter = 'all';
let currentSort = 'newest';
let displayedCount = 6;
let savedJobs = new Set();

const savedJobsStorage = localStorage.getItem('engineerJobs_saved');
if (savedJobsStorage) {
    savedJobs = new Set(JSON.parse(savedJobsStorage));
}

function renderJobs() {
    const grid = document.getElementById('jobsGrid');
    if (!grid) return;

    let filtered = [...allJobs];

    if (currentFilter === 'fulltime') {
        filtered = filtered.filter(j => j.type === 'fulltime');
    } else if (currentFilter === 'internship') {
        filtered = filtered.filter(j => j.type === 'internship');
    } else if (currentFilter === 'remote') {
        filtered = filtered.filter(j => j.remote);
    } else if (currentFilter === 'fresher') {
        filtered = filtered.filter(j => j.fresher);
    }

    if (currentSort === 'salary-high') {
        filtered.sort((a, b) => b.salaryNum - a.salaryNum);
    } else if (currentSort === 'salary-low') {
        filtered.sort((a, b) => a.salaryNum - b.salaryNum);
    }

    const toShow = filtered.slice(0, displayedCount);

    grid.innerHTML = toShow.map(job => `
        <div class="job-card ${job.featured ? 'job-featured' : ''}">
            <div class="job-header">
                <div class="company-logo" style="background: ${job.logoBg}">${job.logo}</div>
                <div class="job-info">
                    <h3 onclick="viewJob(${job.id})">${job.title}</h3>
                    <p class="company-name">${job.company}</p>
                </div>
            </div>
            <div class="job-meta">
                <span class="meta-tag"><i class="fas fa-map-marker-alt"></i> ${job.location}</span>
                <span class="meta-tag"><i class="fas fa-briefcase"></i> ${job.experience}</span>
                ${job.remote ? '<span class="meta-tag remote"><i class="fas fa-home"></i> Remote</span>' : ''}
                ${job.fresher ? '<span class="meta-tag fresher"><i class="fas fa-star"></i> Fresher Friendly</span>' : ''}
            </div>
            <div class="job-meta">
                ${job.tags.map(t => `<span class="meta-tag"><i class="fas fa-tag"></i> ${t}</span>`).join('')}
            </div>
            <div class="job-footer">
                <div class="job-salary">
                    <span class="salary-label">${job.posted}</span>
                    <span class="salary-amount">${job.salary}</span>
                </div>
                <div class="job-actions">
                    <button class="btn-save ${savedJobs.has(job.id) ? 'saved' : ''}" onclick="toggleSave(${job.id}, this)">
                        <i class="fas ${savedJobs.has(job.id) ? 'fa-heart' : 'fa-heart'}"></i>
                    </button>
                    <button class="btn-apply" onclick="applyJob(${job.id})">
                        Apply Now
                    </button>
                </div>
            </div>
        </div>
    `).join('');

    const viewMore = document.querySelector('.view-more-container button');
    if (viewMore) {
        viewMore.style.display = displayedCount >= filtered.length ? 'none' : 'inline-flex';
    }
}

function filterJobs(type, btn) {
    currentFilter = type;
    displayedCount = 6;

    document.querySelectorAll('#filterChips .chip').forEach(c => c.classList.remove('active'));
    if (btn) btn.classList.add('active');

    renderJobs();
    document.getElementById('jobs')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function sortJobs(type) {
    currentSort = type;
    renderJobs();
}

function loadMoreJobs() {
    displayedCount += 4;
    renderJobs();
}

function toggleSave(id, btn) {
    if (savedJobs.has(id)) {
        savedJobs.delete(id);
        btn.classList.remove('saved');
        btn.innerHTML = '<i class="fas fa-heart"></i>';
    } else {
        savedJobs.add(id);
        btn.classList.add('saved');
        btn.innerHTML = '<i class="fas fa-heart"></i>';
    }
    localStorage.setItem('engineerJobs_saved', JSON.stringify([...savedJobs]));
    showToast(savedJobs.has(id) ? 'Job saved to bookmarks!' : 'Job removed from bookmarks');
}

function applyJob(id) {
    const job = allJobs.find(j => j.id === id);
    showToast(`🎉 Applying to "${job?.title}" at ${job?.company}...`);
    setTimeout(() => showToast(`✅ Application submitted successfully!`), 1500);
}

function viewJob(id) {
    const job = allJobs.find(j => j.id === id);
    showToast(`Viewing details: ${job?.title}`);
}

function searchJobs() {
    const keyword = document.getElementById('searchKeyword')?.value?.toLowerCase() || '';
    const location = document.getElementById('searchLocation')?.value?.toLowerCase() || '';
    const type = document.getElementById('searchType')?.value || '';

    if (!keyword && !location && !type) {
        showToast('Please enter search criteria');
        return;
    }

    let filtered = [...allJobs];
    if (keyword) {
        filtered = filtered.filter(j =>
            j.title.toLowerCase().includes(keyword) ||
            j.company.toLowerCase().includes(keyword) ||
            j.tags.some(t => t.toLowerCase().includes(keyword))
        );
    }
    if (location) {
        filtered = filtered.filter(j => j.location.toLowerCase().includes(location));
    }
    if (type) {
        filtered = filtered.filter(j => j.type === type);
    }

    if (filtered.length === 0) {
        showToast('😔 No jobs found. Try different keywords!');
    } else {
        showToast(`🎉 Found ${filtered.length} job${filtered.length > 1 ? 's' : ''}!`);
    }

    const originalFilter = currentFilter;
    currentFilter = 'all';
    document.querySelectorAll('#filterChips .chip').forEach(c => c.classList.remove('active'));
    document.querySelector('#filterChips .chip')?.classList.add('active');

    displayedCount = filtered.length;
    const grid = document.getElementById('jobsGrid');
    if (grid && filtered.length > 0) {
        grid.innerHTML = filtered.slice(0, displayedCount).map(job => `
            <div class="job-card ${job.featured ? 'job-featured' : ''}">
                <div class="job-header">
                    <div class="company-logo" style="background: ${job.logoBg}">${job.logo}</div>
                    <div class="job-info">
                        <h3 onclick="viewJob(${job.id})">${job.title}</h3>
                        <p class="company-name">${job.company}</p>
                    </div>
                </div>
                <div class="job-meta">
                    <span class="meta-tag"><i class="fas fa-map-marker-alt"></i> ${job.location}</span>
                    <span class="meta-tag"><i class="fas fa-briefcase"></i> ${job.experience}</span>
                    ${job.remote ? '<span class="meta-tag remote"><i class="fas fa-home"></i> Remote</span>' : ''}
                    ${job.fresher ? '<span class="meta-tag fresher"><i class="fas fa-star"></i> Fresher Friendly</span>' : ''}
                </div>
                <div class="job-meta">
                    ${job.tags.map(t => `<span class="meta-tag"><i class="fas fa-tag"></i> ${t}</span>`).join('')}
                </div>
                <div class="job-footer">
                    <div class="job-salary">
                        <span class="salary-label">${job.posted}</span>
                        <span class="salary-amount">${job.salary}</span>
                    </div>
                    <div class="job-actions">
                        <button class="btn-save ${savedJobs.has(job.id) ? 'saved' : ''}" onclick="toggleSave(${job.id}, this)">
                            <i class="fas fa-heart"></i>
                        </button>
                        <button class="btn-apply" onclick="applyJob(${job.id})">
                            Apply Now
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
    } else if (grid) {
        grid.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 60px 20px;">
            <i class="fas fa-search" style="font-size: 60px; color: var(--text-500); margin-bottom: 20px;"></i>
            <h3 style="color: var(--text-200); margin-bottom: 10px;">No Jobs Found</h3>
            <p style="color: var(--text-400);">Try adjusting your search criteria or browse popular tags.</p>
        </div>`;
    }

    currentFilter = originalFilter;
    document.getElementById('jobs')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function setTag(tag) {
    event.preventDefault();
    const input = document.getElementById('searchKeyword');
    if (input) {
        input.value = tag;
        searchJobs();
    }
}

function filterByCategory(cat) {
    let keyword = '';
    switch (cat) {
        case 'Software Development': keyword = 'Developer'; break;
        case 'Data Science': keyword = 'Data'; break;
        case 'Frontend': keyword = 'Frontend'; break;
        case 'Cloud & DevOps': keyword = 'DevOps'; break;
        case 'Cybersecurity': keyword = 'Cybersecurity'; break;
        case 'Hardware': keyword = 'iOS'; break;
        case 'Mechanical': keyword = ''; break;
        default: keyword = '';
    }
    const input = document.getElementById('searchKeyword');
    if (input) input.value = keyword;
    if (cat === 'All') {
        currentFilter = 'all';
        displayedCount = 6;
        renderJobs();
        showToast('Showing all jobs');
    } else {
        searchJobs();
    }
    document.getElementById('jobs')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function showToast(message) {
    const existing = document.querySelector('.toast-notification');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = 'toast-notification';
    toast.textContent = message;
    toast.style.cssText = `
        position: fixed;
        bottom: 30px;
        left: 50%;
        transform: translateX(-50%) translateY(100px);
        background: linear-gradient(135deg, #6366f1, #8b5cf6);
        color: white;
        padding: 14px 28px;
        border-radius: 12px;
        font-weight: 600;
        font-size: 14px;
        box-shadow: 0 10px 40px rgba(99, 102, 241, 0.5);
        z-index: 9999;
        transition: transform 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        backdrop-filter: blur(10px);
        max-width: 90%;
        text-align: center;
    `;
    document.body.appendChild(toast);
    requestAnimationFrame(() => toast.style.transform = 'translateX(-50%) translateY(0)');
    setTimeout(() => {
        toast.style.transform = 'translateX(-50%) translateY(100px)';
        setTimeout(() => toast.remove(), 400);
    }, 3000);
}

function animateCounters() {
    const counters = document.querySelectorAll('.counter');
    counters.forEach(counter => {
        const target = parseInt(counter.getAttribute('data-target'));
        const duration = 2000;
        const start = 0;
        const startTime = performance.now();

        function update(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const easeOutQuart = 1 - Math.pow(1 - progress, 4);
            const current = Math.floor(start + (target - start) * easeOutQuart);
            counter.textContent = current.toLocaleString('en-IN') + '+';
            if (progress < 1) requestAnimationFrame(update);
        }
        requestAnimationFrame(update);
    });
}

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, { threshold: 0.1 });

function initScrollAnimations() {
    const elements = document.querySelectorAll('.category-card, .featured-company-card, .step-card, .testimonial-card, .stat-card');
    elements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(40px)';
        el.style.transition = 'opacity 0.7s cubic-bezier(0.4, 0, 0.2, 1), transform 0.7s cubic-bezier(0.4, 0, 0.2, 1)';
        observer.observe(el);
    });
}

const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            animateCounters();
            statsObserver.disconnect();
        }
    });
}, { threshold: 0.3 });

document.addEventListener('DOMContentLoaded', async () => {
    if (document.getElementById('jobsGrid')) {
        try {
            await loadJobs();
            renderJobs();
        } catch {
            showToast('Could not load jobs. Start the backend: cd backend && npm start');
        }
    }

    initScrollAnimations();

    const statsSection = document.querySelector('.stats-section');
    if (statsSection) statsObserver.observe(statsSection);

    const searchInputs = document.querySelectorAll('.search-box input');
    searchInputs.forEach(input => {
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') searchJobs();
        });
    });

    const marqueeTrack = document.querySelector('.marquee-track');
    if (marqueeTrack) {
        const content = marqueeTrack.innerHTML;
        marqueeTrack.innerHTML = content + content;
    }

    const newsletterBtn = document.querySelector('.newsletter-form button');
    if (newsletterBtn) {
        newsletterBtn.addEventListener('click', () => {
            const input = document.querySelector('.newsletter-form input');
            if (input?.value && input.value.includes('@')) {
                showToast('✅ Subscribed! Check your email for latest jobs.');
                input.value = '';
            } else {
                showToast('Please enter a valid email address');
            }
        });
    }

    document.querySelectorAll('.btn-primary-lg, .btn-secondary-lg').forEach(btn => {
        btn.addEventListener('click', function() {
            const text = this.textContent.includes('Get Started')
                ? '🚀 Creating your EngineerJobs account...'
                : '🎬 Opening demo video...';
            showToast(text);
        });
    });

    document.querySelectorAll('.btn-sm-primary').forEach(btn => {
        btn.addEventListener('click', function() {
            const card = this.closest('.featured-company-card');
            const company = card?.querySelector('h3')?.textContent || 'this company';
            showToast(`🔍 Browsing jobs at ${company}...`);
        });
    });
});
