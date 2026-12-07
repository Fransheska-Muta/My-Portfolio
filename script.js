// Your projects. Edit the text here, or add more objects to the list.
let projects = [
  {
    name: "Cognition Berries",
    description: "Team-built learning platform. My commits include the onboarding quiz, course learning and financial dashboard fixes.",
    language: "React · Express · MongoDB · Firebase",
    url: "https://github.com/Fransheska-Muta/Cognition-Berries-v2"
  },
  {
    name: "Pothole Detection",
    description: "Front end for reporting potholes, with dashboards for users, municipalities and a super admin.",
    language: "React · Material UI · Leaflet",
    url: "https://github.com/Fransheska-Muta/Pothole-detection-frontend"
  },
  {
    name: "Dream Journal",
    description: "Front end for recording dreams, with journal, interpretation and analytics pages.",
    language: "React · Vite · Chart.js",
    url: "https://github.com/Fransheska-Muta/Dream-frontend"
  }
];

// Optional: add your username to replace the list above with your latest
// public repositories from GitHub (forks such as Cognition Berries are skipped).
const GITHUB_USERNAME = "Fransheska Muta";

document.documentElement.classList.add("js");
document.getElementById("year").textContent = new Date().getFullYear();

const map = document.getElementById("mindmap");
const links = document.getElementById("links");
const nodes = document.getElementById("nodes");
const more = document.getElementById("more");

// Positions around the photo, as [x%, y%]
const sixSpots = [[17, 16], [83, 16], [13, 50], [87, 50], [17, 84], [83, 84]];
const threeSpots = [[16, 28], [84, 28], [50, 87]];
const getSpots = () => projects.length === 3 ? threeSpots : sixSpots;

// Builds elements with textContent, so repository text is never run as HTML
function card(project, className) {
  const a = document.createElement("a");
  a.className = className;
  a.href = project.url;
  if (project.url.startsWith("http")) { a.target = "_blank"; a.rel = "noopener"; }
  [["h3", project.name], ["p", project.description], ["small", project.language]].forEach(([tag, text]) => {
    if (!text) return;
    const el = document.createElement(tag);
    el.textContent = text;
    a.appendChild(el);
  });
  return a;
}

function renderProjects() {
  const spots = getSpots();
  nodes.replaceChildren();
  more.replaceChildren();
  projects.slice(0, 6).forEach((project, i) => {
    const node = card(project, "node");
    node.style.left = spots[i][0] + "%";
    node.style.top = spots[i][1] + "%";
    node.style.transitionDelay = `${0.3 + i * 0.12}s, ${0.3 + i * 0.12}s, 0s`;
    nodes.appendChild(node);
  });
  projects.slice(6).forEach(project => more.appendChild(card(project, "")));
  drawLinks();
}

// Curved lines from the photo to each project
function drawLinks() {
  const w = map.clientWidth, h = map.clientHeight;
  links.setAttribute("viewBox", `0 0 ${w} ${h}`);
  links.replaceChildren();
  getSpots().slice(0, Math.min(projects.length, 6)).forEach(([px, py]) => {
    const x = w * px / 100, y = h * py / 100;
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", `M ${w / 2} ${h / 2} C ${(w / 2 + x) / 2} ${h / 2}, ${(w / 2 + x) / 2} ${y}, ${x} ${y}`);
    path.setAttribute("pathLength", "1");
    links.appendChild(path);
  });
}

async function loadRepos() {
  if (!GITHUB_USERNAME) return;
  try {
    const url = `https://api.github.com/users/${encodeURIComponent(GITHUB_USERNAME)}/repos?sort=updated&per_page=100`;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`GitHub returned ${response.status}`);
    const repos = (await response.json()).filter(repo => !repo.fork);
    if (!repos.length) return;
    projects = repos.map(repo => ({
      name: repo.name.replace(/[-_]/g, " "),
      description: repo.description || "View the code on GitHub.",
      language: repo.language,
      url: repo.html_url
    }));
    renderProjects();
  } catch (error) {
    console.warn("Could not load repositories:", error);
  }
}

// Scroll animations
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add(entry.target === map ? "on" : "visible");
    observer.unobserve(entry.target);
  });
}, { threshold: 0.15 });

document.querySelectorAll(".reveal").forEach(el => observer.observe(el));
observer.observe(map);

// Progress bar
function updateProgress() {
  const max = document.documentElement.scrollHeight - innerHeight;
  document.getElementById("progress").style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
}
addEventListener("scroll", updateProgress, { passive: true });
addEventListener("resize", drawLinks);

renderProjects();
updateProgress();
loadRepos();
