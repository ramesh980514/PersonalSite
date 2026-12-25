// GitHub Public Activity & Profile Stats Feed (XSS-safe, cached, rate-limit resilient)
(function () {
    const GITHUB_USERNAME = "ramesh980514";
    const CACHE_KEY = `gh_activity_${GITHUB_USERNAME}_v2`;
    const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes
    const MAX_EVENTS = 6;

    const EVENT_META = {
        PushEvent: { icon: "git-commit-horizontal", label: "Pushed commits" },
        PullRequestEvent: { icon: "git-pull-request", label: "Pull request" },
        IssuesEvent: { icon: "circle-dot", label: "Issue" },
        IssueCommentEvent: { icon: "message-square", label: "Commented on issue" },
        CreateEvent: { icon: "git-branch", label: "Created" },
        DeleteEvent: { icon: "trash-2", label: "Deleted" },
        ForkEvent: { icon: "git-fork", label: "Forked" },
        WatchEvent: { icon: "star", label: "Starred" },
        ReleaseEvent: { icon: "tag", label: "Released" },
        PublicEvent: { icon: "globe", label: "Made public" }
    };

    function formatRelativeTime(isoDate) {
        const timestamp = Date.parse(isoDate);
        if (Number.isNaN(timestamp)) return "";
        const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
        if (diffSec < 60) return "just now";
        const diffMin = Math.floor(diffSec / 60);
        if (diffMin < 60) return `${diffMin}m ago`;
        const diffHr = Math.floor(diffMin / 60);
        if (diffHr < 24) return `${diffHr}h ago`;
        const diffDay = Math.floor(diffHr / 24);
        if (diffDay < 30) return `${diffDay}d ago`;
        const diffMo = Math.floor(diffDay / 30);
        return `${diffMo}mo ago`;
    }

    function describeEvent(event) {
        const type = typeof event?.type === "string" ? event.type : "ActivityEvent";
        const meta = EVENT_META[type] || {
            icon: "activity",
            label: type.replace(/Event$/, "").replace(/([a-z])([A-Z])/g, "$1 $2")
        };
        const payload = event?.payload || {};

        let detail = meta.label;
        if (type === "PushEvent") {
            const count = Array.isArray(payload.commits) ? payload.commits.length : (payload.size || 1);
            detail = count === 1 ? "Pushed 1 commit" : `Pushed ${count} commits`;
        } else if (type === "PullRequestEvent" && typeof payload.action === "string") {
            const prAction = payload.action === "closed" && payload.pull_request?.merged
                ? "Merged PR"
                : `${payload.action.charAt(0).toUpperCase()}${payload.action.slice(1)} PR`;
            detail = payload.number ? `${prAction} #${payload.number}` : prAction;
        } else if (type === "IssuesEvent" && typeof payload.action === "string") {
            const issueAction = `${payload.action.charAt(0).toUpperCase()}${payload.action.slice(1)} issue`;
            detail = payload.issue?.number ? `${issueAction} #${payload.issue.number}` : issueAction;
        } else if (type === "CreateEvent" && typeof payload.ref_type === "string") {
            detail = payload.ref ? `Created ${payload.ref_type} ${payload.ref}` : `Created ${payload.ref_type}`;
        } else if (type === "DeleteEvent" && typeof payload.ref_type === "string") {
            detail = payload.ref ? `Deleted ${payload.ref_type} ${payload.ref}` : `Deleted ${payload.ref_type}`;
        }

        return { icon: meta.icon, detail };
    }

    function createEl(tag, className, text) {
        const el = document.createElement(tag);
        if (className) el.className = className;
        if (typeof text === "string") el.textContent = text;
        return el;
    }

    function isSafeRepoName(name) {
        return typeof name === "string" && /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(name);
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
        link.href = `https://github.com/${GITHUB_USERNAME}`;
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

        // Stats Row
        if (profile && typeof profile === "object") {
            const statsRow = createEl("div", "github-stats-row");
            const recentCommits = events.reduce((sum, ev) => {
                if (ev?.type !== "PushEvent") return sum;
                const count = Array.isArray(ev?.payload?.commits)
                    ? ev.payload.commits.length
                    : (ev?.payload?.size || 1);
                return sum + count;
            }, 0);

            statsRow.appendChild(buildStatCard("book-marked", profile.public_repos ?? 0, "Public Repos"));
            statsRow.appendChild(buildStatCard("users", profile.followers ?? 0, "Followers"));
            statsRow.appendChild(buildStatCard("git-commit-horizontal", recentCommits, "Recent Commits"));
            statsRow.appendChild(buildStatCard("activity", events.length, "Public Events"));
            feed.appendChild(statsRow);
        }

        // Recent Activity Card
        const activityCard = createEl("div", "glass-card github-activity-card");
        const header = createEl("div", "github-activity-header");
        const titleWrap = createEl("div", "github-activity-title-wrap");
        const headerIcon = document.createElement("i");
        headerIcon.setAttribute("data-lucide", "activity");
        headerIcon.setAttribute("aria-hidden", "true");
        titleWrap.appendChild(headerIcon);
        titleWrap.appendChild(createEl("h3", "github-activity-title", "Recent Public Activity"));

        const profileLink = createEl("a", "github-view-all", "View all on GitHub →");
        profileLink.href = `https://github.com/${GITHUB_USERNAME}`;
        profileLink.target = "_blank";
        profileLink.rel = "noopener noreferrer";

        header.appendChild(titleWrap);
        header.appendChild(profileLink);
        activityCard.appendChild(header);

        const visibleEvents = events.slice(0, MAX_EVENTS);
        if (visibleEvents.length === 0) {
            activityCard.appendChild(
                createEl("p", "github-empty-state", "No recent public events in the last 90 days.")
            );
        } else {
            const list = createEl("ul", "github-event-list");
            visibleEvents.forEach((event) => {
                const { icon: iconName, detail } = describeEvent(event);
                const repoName = event?.repo?.name;
                const item = createEl("li", "github-event-item");

                const iconBox = createEl("span", "github-event-icon");
                const evIcon = document.createElement("i");
                evIcon.setAttribute("data-lucide", iconName);
                evIcon.setAttribute("aria-hidden", "true");
                iconBox.appendChild(evIcon);

                const body = createEl("div", "github-event-body");
                body.appendChild(createEl("span", "github-event-action", detail));

                if (isSafeRepoName(repoName)) {
                    const repoLink = createEl("a", "github-event-repo", repoName);
                    repoLink.href = `https://github.com/${repoName}`;
                    repoLink.target = "_blank";
                    repoLink.rel = "noopener noreferrer";
                    body.appendChild(repoLink);
                }

                const timeEl = createEl(
                    "span",
                    "github-event-time",
                    formatRelativeTime(event?.created_at)
                );

                item.appendChild(iconBox);
                item.appendChild(body);
                if (timeEl.textContent) item.appendChild(timeEl);
                list.appendChild(item);
            });
            activityCard.appendChild(list);
        }

        feed.appendChild(activityCard);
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
                fetch(`https://api.github.com/users/${GITHUB_USERNAME}`, {
                    headers: { Accept: "application/vnd.github+json" }
                }),
                fetch(`https://api.github.com/users/${GITHUB_USERNAME}/events/public?per_page=20`, {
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
