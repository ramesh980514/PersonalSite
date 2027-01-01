document.addEventListener('DOMContentLoaded', () => {
    const observerOptions = { threshold: 0.2 };
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-story');
            }
        });
    }, observerOptions);
    const storyElements = document.querySelectorAll('.project-card');
    storyElements.forEach(el => observer.observe(el));
});