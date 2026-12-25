// Project data repository for dynamic modal injection
const projectData = {
    workspace: {
        category: "Clinical Imaging Systems",
        title: "Advanced Visualization Workspace (Philips ISP 13)",
        company: "Sutherland Healthcare Solutions - Philips India",
        timeline: "04/2025 - Present",
        overview: "An enterprise-scale clinical visualization and analysis platform (Philips IntelliSpace Portal 13). It provides clinicians and radiologists with AI-powered diagnostic tools to access, process, and analyze CT, MRI, and nuclear medicine scans across hospital networks, fully complying with DICOM standards.",
        keyResults: [
            "Integrated first-party and third-party AI-powered diagnostic applications into a unified, modular plug-and-play workspace architecture.",
            "Optimized rendering pipelines for high-resolution medical imaging (CT/MRI/NM), increasing Nuclear Medicine display speeds by 35%.",
            "Incorporated AI uncertainty quantification alongside diagnostic outputs to improve radiological decision confidence and workflow efficiency.",
            "Streamlined collaborative workflows between radiologists and referring physicians, reducing diagnostic delays."
        ],
        technologies: ["C#", "WPF", ".NET Framework", "XAML", "DICOM", "AI Integration", "Multithreading", "WCF"]
    },
    aidt: {
        category: "Process Automation & Analytics",
        title: "Automation Identification Diagnostic Tool (AIDT)",
        company: "Accenture",
        timeline: "08/2020 - 04/2025",
        overview: "A proprietary desktop diagnostic and activity-recording agent developed by Accenture. It records and analyzes user desktop workflows to automatically identify manual, repetitive tasks suitable for robotic process automation (RPA), creating optimized process blueprints.",
        keyResults: [
            "Engineered the desktop recording agent (C#, WPF) to track user clicks, keystrokes, and application logs during workflow sessions.",
            "Developed process-mining algorithms to parse session log data, automatically pinpointing predictable BPO/F&A workflows for automation.",
            "Generated structured process blueprints that accelerated transition from human-only processes to automated RPA workflows.",
            "Designed secure data capture mechanisms ensuring sensitive client desktop telemetry was encrypted and sanitized before analysis."
        ],
        technologies: ["C#", "WPF", ".NET Core", "Process Mining", "Data Encryption", "Activity Recording", "XML/JSON"]
    }
};

document.addEventListener("DOMContentLoaded", () => {
    // 1. Initialize Lucide Icons
    if (typeof lucide !== "undefined") {
        lucide.createIcons();
    }

    // 2. Unified rAF-throttled Scroll Handler (Navbar shrink + Scroll Spy)
    const navbar = document.getElementById("navbar");
    const sections = document.querySelectorAll("main section[id]");
    const navLinks = document.querySelectorAll(".nav-link");
    let scrollTicking = false;

    function updateOnScroll() {
        const scrollPosition = window.scrollY;

        if (navbar) {
            navbar.classList.toggle("scrolled", scrollPosition > 50);
        }

        let currentSectionId = "";
        const isAtBottom = (window.innerHeight + scrollPosition) >= (document.documentElement.scrollHeight - 10);

        if (isAtBottom && sections.length > 0) {
            currentSectionId = sections[sections.length - 1].getAttribute("id") || "";
        } else {
            sections.forEach(section => {
                const sectionTop = section.offsetTop - 120;
                const sectionHeight = section.offsetHeight;
                if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                    currentSectionId = section.getAttribute("id") || "";
                }
            });
        }

        if (currentSectionId) {
            navLinks.forEach(link => {
                link.classList.toggle("active", link.getAttribute("href") === `#${currentSectionId}`);
            });
        }
        scrollTicking = false;
    }

    window.addEventListener("scroll", () => {
        if (!scrollTicking) {
            scrollTicking = true;
            requestAnimationFrame(updateOnScroll);
        }
    }, { passive: true });

    // 3. Mobile Navigation Drawer Menu Toggle
    const mobileToggle = document.getElementById("mobileToggle");
    const navMenu = document.getElementById("navMenu");
    
    if (mobileToggle && navMenu) {
        mobileToggle.addEventListener("click", () => {
            navMenu.classList.toggle("open");
            const isOpen = navMenu.classList.contains("open");
            mobileToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
            mobileToggle.innerHTML = isOpen 
                ? '<i data-lucide="x" aria-hidden="true"></i>' 
                : '<i data-lucide="menu" aria-hidden="true"></i>';
            if (typeof lucide !== "undefined") {
                lucide.createIcons();
            }
        });

        // Close mobile menu when clicking nav links
        navLinks.forEach(link => {
            link.addEventListener("click", () => {
                if (navMenu.classList.contains("open")) {
                    navMenu.classList.remove("open");
                    mobileToggle.setAttribute("aria-expanded", "false");
                    mobileToggle.innerHTML = '<i data-lucide="menu" aria-hidden="true"></i>';
                    if (typeof lucide !== "undefined") {
                        lucide.createIcons();
                    }
                }
            });
        });
    }

    // 4. Scroll Reveal Animations (respects prefers-reduced-motion)
    const fadeElements = document.querySelectorAll(".fade-in-up");
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion || typeof IntersectionObserver === "undefined") {
        fadeElements.forEach(el => el.classList.add("appear"));
    } else {
        const scrollObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("appear");
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1, rootMargin: "0px 0px -50px 0px" });

        fadeElements.forEach(element => scrollObserver.observe(element));
    }

    // 5. Keyboard activation for interactive project cards
    document.querySelectorAll(".project-card[data-project-id]").forEach(card => {
        card.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                openProjectModal(card.getAttribute("data-project-id"));
            }
        });
    });

    // Initialize premium animations & effects
    initCustomCursor();
    initTypingAnimation();
    initThemeToggle();
    updateOnScroll();
});

// Helper to prevent DOM injection vulnerabilities
function escapeHTML(str) {
    return String(str).replace(/[&<>'"]/g, 
        tag => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            "'": '&#39;',
            '"': '&quot;'
        }[tag] || tag)
    );
}

// 6. Project Details Modal Functions
let lastFocusedElement = null;

function openProjectModal(projectId) {
    const data = projectData[projectId];
    if (!data) return;

    const modal = document.getElementById("projectModal");
    const modalBody = document.getElementById("modalBody");
    if (!modal || !modalBody) return;

    // Save active element to return focus later
    lastFocusedElement = document.activeElement;

    // Construct modal HTML content
    let techPillsHtml = data.technologies.map(tech => `<span class="modal-tech-pill">${escapeHTML(tech)}</span>`).join("");
    let bulletsHtml = data.keyResults.map(bullet => `<li>${escapeHTML(bullet)}</li>`).join("");

    modalBody.innerHTML = `
        <div class="modal-header-section">
            <span class="modal-category">${escapeHTML(data.category)}</span>
            <h3 class="modal-title-h text-gradient" id="modalTitle">${escapeHTML(data.title)}</h3>
            <div class="modal-meta-row">
                <div class="modal-meta-item">
                    <i data-lucide="briefcase" aria-hidden="true"></i>
                    <span>${escapeHTML(data.company)}</span>
                </div>
                <div class="modal-meta-item">
                    <i data-lucide="calendar" aria-hidden="true"></i>
                    <span>${escapeHTML(data.timeline)}</span>
                </div>
            </div>
        </div>
        <div class="modal-body-section">
            <h4>Project Overview</h4>
            <p>${escapeHTML(data.overview)}</p>
            
            <h4>Key Contributions & Business Outcomes</h4>
            <ul class="modal-list">
                ${bulletsHtml}
            </ul>
            
            <h4>Technologies Applied</h4>
            <div class="modal-tech-pills">
                ${techPillsHtml}
            </div>
        </div>
    `;

    // Show modal and disable scrolling on body
    modal.classList.remove("hidden");
    document.body.style.overflow = "hidden";

    // Set focus to the modal close button for screen reader convenience
    const closeBtn = modal.querySelector(".modal-close");
    if (closeBtn) {
        closeBtn.focus();
    }

    // Initialize icons injected in the modal
    if (typeof lucide !== "undefined") {
        lucide.createIcons();
    }
}

function closeProjectModal() {
    const modal = document.getElementById("projectModal");
    if (!modal || modal.classList.contains("hidden")) return;

    modal.classList.add("hidden");
    // Restore default body overflow
    document.body.style.overflow = "";

    // Return focus to the element that triggered the modal
    if (lastFocusedElement && lastFocusedElement.isConnected && typeof lastFocusedElement.focus === "function") {
        lastFocusedElement.focus();
    }
    lastFocusedElement = null;
}

// Close modal on 'Escape' and trap Tab focus inside the open dialog
window.addEventListener("keydown", (e) => {
    const modal = document.getElementById("projectModal");
    if (!modal || modal.classList.contains("hidden")) return;

    if (e.key === "Escape") {
        closeProjectModal();
        return;
    }

    if (e.key === "Tab") {
        const focusable = modal.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])');
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
        }
    }
});

// 7. Contact Form — Real Web3Forms Submission
async function handleFormSubmit(event) {
    event.preventDefault();

    const form = document.getElementById("contactForm");
    const submitBtn = document.getElementById("formSubmitBtn");
    const successMsg = document.getElementById("formSuccessMessage");
    const errorMsg = document.getElementById("formErrorMessage");
    const errorText = document.getElementById("formErrorText");
    if (!form || !submitBtn || !successMsg || !errorMsg || !errorText) return;

    // Hide any previously shown feedback messages
    successMsg.classList.add("hidden");
    errorMsg.classList.add("hidden");

    // Show loading state on button
    submitBtn.innerHTML = 'Sending... <i data-lucide="loader" aria-hidden="true" style="animation: spin 1s linear infinite;"></i>';
    submitBtn.disabled = true;
    if (typeof lucide !== "undefined") {
        lucide.createIcons();
    }

    let succeeded = false;
    try {
        const formData = new FormData(form);
        const response = await fetch("https://api.web3forms.com/submit", {
            method: "POST",
            body: formData
        });

        let data = null;
        try {
            data = await response.json();
        } catch {
            data = null;
        }

        if (response.ok && data && data.success === true) {
            succeeded = true;
            form.reset();
            form.classList.add("hidden");
            successMsg.classList.remove("hidden");
            successMsg.focus();
        } else {
            const message = (data && data.message) || "Submission failed. Please try again or email me directly at ramesh980514@gmail.com.";
            errorText.textContent = message;
            errorMsg.classList.remove("hidden");
            errorMsg.focus();
        }
    } catch (err) {
        errorText.textContent = "A network error occurred. Please check your connection and try again, or email ramesh980514@gmail.com directly.";
        errorMsg.classList.remove("hidden");
        errorMsg.focus();
    } finally {
        if (!succeeded) {
            submitBtn.innerHTML = 'Send Message <i data-lucide="send" aria-hidden="true"></i>';
            submitBtn.disabled = false;
            if (typeof lucide !== "undefined") {
                lucide.createIcons();
            }
        }
    }
}

// 8. Interactive Custom Cursor Trail (only activates on real fine-pointer movement)
function initCustomCursor() {
    const cursorDot = document.querySelector(".cursor-dot");
    const cursorOutline = document.querySelector(".cursor-outline");
    if (!cursorDot || !cursorOutline) return;

    cursorDot.style.opacity = "0";
    cursorOutline.style.opacity = "0";

    const hasMouse = window.matchMedia("(pointer: fine)").matches;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!hasMouse || prefersReducedMotion) return;

    let mouseX = 0;
    let mouseY = 0;
    let outlineX = 0;
    let outlineY = 0;
    let hasMoved = false;
    let rafId = null;

    function animateOutline() {
        const dx = mouseX - outlineX;
        const dy = mouseY - outlineY;
        outlineX += dx * 0.15;
        outlineY += dy * 0.15;

        cursorOutline.style.left = `${outlineX}px`;
        cursorOutline.style.top = `${outlineY}px`;

        if (Math.abs(dx) > 0.2 || Math.abs(dy) > 0.2) {
            rafId = requestAnimationFrame(animateOutline);
        } else {
            rafId = null;
        }
    }

    function scheduleFrame() {
        if (rafId === null) {
            rafId = requestAnimationFrame(animateOutline);
        }
    }

    window.addEventListener("mousemove", (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;

        if (!hasMoved) {
            document.documentElement.classList.add("custom-cursor-active");
            cursorDot.style.opacity = "1";
            cursorOutline.style.opacity = "0.5";
            outlineX = mouseX;
            outlineY = mouseY;
            hasMoved = true;
        }

        cursorDot.style.left = `${mouseX}px`;
        cursorDot.style.top = `${mouseY}px`;
        scheduleFrame();
    }, { passive: true });

    document.addEventListener("mouseover", (e) => {
        const interactive = e.target.closest("a, button, .project-card, input, textarea, select");
        cursorOutline.classList.toggle("hovered", Boolean(interactive));
        cursorDot.classList.toggle("hovered", Boolean(interactive));
    });

    document.addEventListener("mouseleave", () => {
        cursorDot.style.opacity = "0";
        cursorOutline.style.opacity = "0";
    });

    document.addEventListener("mouseenter", () => {
        if (hasMoved) {
            cursorDot.style.opacity = "1";
            cursorOutline.style.opacity = cursorOutline.classList.contains("hovered") ? "1" : "0.5";
        }
    });
}

// 10. Dynamic Role Typist Animation (respects prefers-reduced-motion)
function initTypingAnimation() {
    const typingElement = document.getElementById("typingRole");
    if (!typingElement) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const roles = [
        "Software Dev Engineer",
        "C# / .NET Developer",
        "Cloud & AI Integrator",
        "Problem Solver"
    ];
    
    let roleIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let typingSpeed = 100;

    function type() {
        const currentRole = roles[roleIndex];
        
        if (isDeleting) {
            typingElement.textContent = currentRole.substring(0, charIndex - 1);
            charIndex--;
            typingSpeed = 50;
        } else {
            typingElement.textContent = currentRole.substring(0, charIndex + 1);
            charIndex++;
            typingSpeed = 100;
        }

        if (!isDeleting && charIndex === currentRole.length) {
            isDeleting = true;
            typingSpeed = 1500; // pause at end of word
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            roleIndex = (roleIndex + 1) % roles.length;
            typingSpeed = 500; // pause before next word
        }

        setTimeout(type, typingSpeed);
    }

    setTimeout(type, 1000);
}

// 11. Theme Mode Toggle Logic
function initThemeToggle() {
    const themeToggle = document.getElementById("themeToggle");
    if (!themeToggle) return;

    // Determine current theme
    const isLight = document.documentElement.classList.contains("light-theme");
    updateThemeToggle(isLight);

    themeToggle.addEventListener("click", () => {
        const currentlyLight = document.documentElement.classList.toggle("light-theme");
        try {
            localStorage.setItem("theme", currentlyLight ? "light" : "dark");
        } catch (e) {
            console.warn("Could not save theme preference to localStorage:", e);
        }
        updateThemeToggle(currentlyLight);
    });

    function updateThemeToggle(isLightTheme) {
        // If it's light theme, show Moon icon (click for dark mode)
        // If it's dark theme, show Sun icon (click for light mode)
        themeToggle.innerHTML = isLightTheme 
            ? '<i data-lucide="moon" aria-hidden="true"></i>' 
            : '<i data-lucide="sun" aria-hidden="true"></i>';
        
        // Update the ARIA label dynamically for accessibility
        themeToggle.setAttribute(
            "aria-label", 
            isLightTheme ? "Switch to Dark Theme" : "Switch to Light Theme"
        );

        if (typeof lucide !== "undefined") {
            lucide.createIcons();
        }
    }
}
