const proficiencyData = [
    { name: "C#", exp: "5.4+ yrs", desc: "Core language for mission-critical backend and desktop apps." },
    { name: "WPF", exp: "5.4+ yrs", desc: "UI framework for high-performance medical imaging workstations." },
    { name: "ASP.NET", exp: "4+ yrs", desc: "Building scalable REST APIs and enterprise web services." },
    { name: "SQL", exp: "5+ yrs", desc: "Database optimization and complex query engineering." },
    { name: "Azure", exp: "3+ yrs", desc: "Cloud infrastructure, CI/CD, and serverless deployment." },
    { name: "GenAI", exp: "2+ yrs", desc: "Integrating LLMs into clinical and business workflows." }
];

document.addEventListener("DOMContentLoaded", () => {
    const grid = document.getElementById("hexGrid");
    const detailCard = document.getElementById("hexDetailCard");
    const titleEl = document.getElementById("hexDetailTitle");
    const expEl = document.getElementById("hexDetailExp");
    const descEl = document.getElementById("hexDetailDesc");

    proficiencyData.forEach(item => {
        const div = document.createElement("div");
        div.className = "hex-node";
        div.innerHTML = `<span>${item.name}</span>`;
        div.addEventListener("mouseenter", () => {
            titleEl.innerText = item.name;
            expEl.innerText = item.exp;
            descEl.innerText = item.desc;
            detailCard.style.display = "block";
        });
        grid.appendChild(div);
    });
});