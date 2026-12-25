// GitHub Public Activity & Profile Stats Feed (XSS-safe, cached, rate-limit resilient)
(function () {
    const GITHUB_PROFILE_URL = "https://github.com/ramesh980514";
    const GITHUB_API_PROFILE_URL = "https://api.github.com/users/ramesh980514";
    const GITHUB_API_EVENTS_URL = "https://api.github.com/users/ramesh980514/events/public?per_page=20";
    const CACHE_KEY = "gh_activity_ramesh980514_v3";
    const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

    function createEl(tag, className, text) {
        const el = document.createElement(tag);
        if (className) el.className = className;
        if (typeof text === "string") el.textContent = text;
        return el;
    }

    function buildStatCard(iconName, value, label) {
        const card = createEl("div", "glass-card github-stat-card");
        const iconWrap = createEl("div", "github-stat-icon");
        const icon = document.createElement("i");
        icon.setAttribute("data-lucide", iconName);
        icon.setAttribute("aria-hidden", "true");
        iconWrap.appendChild(icon);

        const content = createEl("div", "github-stat-content");
        content.appendChild(createEl("span", "github-stat-value", String(value)));
        content.appendChild(createEl("span", "github-stat-label", label));

        card.appendChild(iconWrap);
        card.appendChild(content);
        return card;
    }

    function renderFallback(feed, message) {
        feed.textContent = "";
        const card = createEl("div", "glass-card github-fallback-card");

        const icon = document.createElement("i");
        icon.setAttribute("data-lucide", "github");
        icon.setAttribute("aria-hidden", "true");
        card.appendChild(icon);

        card.appendChild(createEl("p", "github-fallback-text", message));

        const link = createEl("a", "btn btn-secondary github-profile-btn", "View GitHub Profile");
        link.href = GITHUB_PROFILE_URL;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        card.appendChild(link);

        feed.appendChild(card);
        if (typeof lucide !== "undefined") {
            lucide.createIcons();
        }
    }

    function renderDashboard(feed, profile, events) {
        feed.textContent = "";

        const statsRow = createEl("div", "github-stats-row");
        const recentCommits = events.reduce((sum, ev) => {
            if (ev?.type !== "PushEvent") return sum;
            const count = Array.isArray(ev?.payload?.commits)
                ? ev.payload.commits.length
                : (ev?.payload?.size || 1);
            return sum + count;
        }, 0);

        statsRow.appendChild(buildStatCard("book-marked", profile?.public_repos ?? "—", "Public Repos"));
        statsRow.appendChild(buildStatCard("users", profile?.followers ?? "—", "Followers"));
        statsRow.appendChild(buildStatCard("git-commit-horizontal", recentCommits, "Recent Commits"));
        statsRow.appendChild(buildStatCard("activity", events.length, "Public Events"));
        feed.appendChild(statsRow);

        if (typeof lucide !== "undefined") {
            lucide.createIcons();
        }
    }

    function readCache() {
        try {
            const raw = sessionStorage.getItem(CACHE_KEY);
            if (!raw) return null;
            const parsed = JSON.parse(raw);
            if (!parsed || typeof parsed.ts !== "number") return null;
            if (Date.now() - parsed.ts > CACHE_TTL_MS) return null;
            return parsed;
        } catch {
            return null;
        }
    }

    function writeCache(profile, events) {
        try {
            sessionStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), profile, events }));
        } catch {
            // Ignore storage quota / privacy mode errors
        }
    }

    async function fetchGitHubActivity() {
        const feed = document.getElementById("github-activity-feed");
        if (!feed) return;

        const cached = readCache();
        if (cached && Array.isArray(cached.events)) {
            renderDashboard(feed, cached.profile, cached.events);
            return;
        }

        try {
            const [profileRes, eventsRes] = await Promise.all([
                fetch(GITHUB_API_PROFILE_URL, {
                    headers: { Accept: "application/vnd.github+json" }
                }),
                fetch(GITHUB_API_EVENTS_URL, {
                    headers: { Accept: "application/vnd.github+json" }
                })
            ]);

            if (eventsRes.status === 403 || eventsRes.status === 429) {
                renderFallback(feed, "GitHub API rate limit reached. Visit my profile to view live contributions.");
                return;
            }
            if (!eventsRes.ok) {
                throw new Error(`GitHub events HTTP ${eventsRes.status}`);
            }

            const eventsData = await eventsRes.json();
            if (!Array.isArray(eventsData)) {
                throw new Error("Unexpected GitHub events payload");
            }

            let profileData = null;
            if (profileRes.ok) {
                const candidate = await profileRes.json();
                if (candidate && typeof candidate === "object" && !candidate.message) {
                    profileData = candidate;
                }
            }

            writeCache(profileData, eventsData);
            renderDashboard(feed, profileData, eventsData);
        } catch (err) {
            console.warn("GitHub activity fetch failed:", err);
            renderFallback(feed, "Unable to load live GitHub activity right now.");
        }
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", fetchGitHubActivity);
    } else {
        fetchGitHubActivity();
    }
})();
