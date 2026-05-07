/**
 * Professor Ko Jae-kwang Portfolio - app.js
 * Features: Scroll animations, KPI Count-up, Firebase Skeleton
 */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Navigation Scroll Effect
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // 2. Smooth Scrolling for Navigation Links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                window.scrollTo({
                    top: target.offsetTop - 80,
                    behavior: 'smooth'
                });
            }
        });
    });

    // 3. Scroll Reveal Animation
    const revealElements = document.querySelectorAll('.scroll-reveal');
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, { threshold: 0.1 });

    revealElements.forEach(el => revealObserver.observe(el));

    // 4. KPI Count-up Animation
    const kpiValues = document.querySelectorAll('.kpi-value');
    const kpiObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                startCountUp(entry.target);
                kpiObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    kpiValues.forEach(val => kpiObserver.observe(val));

    function startCountUp(el) {
        const target = parseFloat(el.getAttribute('data-target'));
        const suffix = el.getAttribute('data-suffix') || '';
        const prefix = el.getAttribute('data-prefix') || '';
        let current = 0;
        const duration = 2000; // 2 seconds
        const stepTime = 20;
        const increment = target / (duration / stepTime);

        const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
                el.innerText = prefix + target + suffix;
                clearInterval(timer);
            } else {
                el.innerText = prefix + current.toFixed(1).replace('.0', '') + suffix;
            }
        }, stepTime);
    }

    // 5. LocalStorage Database Implementation (Functional Version)
    const reviewForm = document.getElementById('review-form');
    const reviewList = document.getElementById('review-list');
    const photoInput = document.getElementById('review-photo');
    let selectedImageData = null;

    // Handle Image Preview/Selection
    photoInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                selectedImageData = event.target.result;
            };
            reader.readAsDataURL(file);
        }
    });

    // Save Data to LocalStorage
    reviewForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('reviewer-name').value;
        const comment = document.getElementById('review-comment').value;

        if (!name || !comment) return;

        const newReview = {
            id: Date.now(),
            name: name,
            comment: comment,
            photo: selectedImageData,
            timestamp: new Date().toLocaleString()
        };

        // Get existing reviews
        const reviews = JSON.parse(localStorage.getItem('reviews') || '[]');
        reviews.unshift(newReview); // Add to beginning

        // Save back to LocalStorage
        localStorage.setItem('reviews', JSON.stringify(reviews));

        // Reset Form
        reviewForm.reset();
        selectedImageData = null;

        // Feedback & Refresh
        alert("한 줄 평이 성공적으로 등록되었습니다!");
        loadReviews();
    });

    // Load Data from LocalStorage
    function loadReviews() {
        const reviews = JSON.parse(localStorage.getItem('reviews') || '[]');
        
        if (reviews.length === 0) {
            reviewList.innerHTML = `
                <div class="review-card">
                    <p>아직 등록된 한 줄 평이 없습니다. 첫 번째 주인공이 되어보세요!</p>
                </div>
            `;
            return;
        }

        reviewList.innerHTML = reviews.map(review => `
            <div class="review-card" style="display: flex; gap: 1rem; align-items: flex-start;">
                ${review.photo ? `<img src="${review.photo}" alt="user" style="width: 50px; height: 50px; border-radius: 50%; object-fit: cover;">` : '<div style="width: 50px; height: 50px; background: rgba(255,255,255,0.1); border-radius: 50%; display: flex; align-items: center; justify-content: center;">👤</div>'}
                <div style="flex: 1;">
                    <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                        <strong style="color: var(--primary-color);">${review.name}</strong>
                        <span style="font-size: 0.8rem; opacity: 0.6;">${review.timestamp}</span>
                    </div>
                    <p>${review.comment}</p>
                </div>
            </div>
        `).join('');
    }

    // Initial Load
    loadReviews();
});
