// ─── NAV SCROLL ───
window.addEventListener('scroll', () => {
    document.getElementById('navbar').classList.toggle('scrolled', window.scrollY > 20);
});

// ─── MOBILE MENU ───
function toggleMenu() {
    document.getElementById('mobileMenu').classList.toggle('open');
}
function closeMenu() {
    document.getElementById('mobileMenu').classList.remove('open');
}

// ─── SCROLL REVEAL ───
const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

// ─── AUTH DYNAMIC UI ───
function updateNav() {
    const user = Auth.getCurrentUser();
    const navLinks = document.getElementById('navLinks');
    const mobileMenu = document.getElementById('mobileMenu');
    const heroActions = document.getElementById('heroActions');
    const footerDiaryLink = document.getElementById('footerDiaryLink');
    const ctaActions = document.getElementById('ctaActions');

    if (user) {
        const authLinks = `
            <li><a href="index.html#thoughts">Community</a></li>
            <li><a href="diary.html">My Diary</a></li>
            <li><a href="dashboard.html" class="nav-cta">Dashboard</a></li>
            <li><a href="#" onclick="Auth.logout()">Log out</a></li>
        `;
        if (navLinks) navLinks.innerHTML = authLinks;
        if (mobileMenu) mobileMenu.innerHTML = `
            <a href="index.html#thoughts" onclick="closeMenu()">Community</a>
            <a href="diary.html" onclick="closeMenu()">My Diary</a>
            <a href="dashboard.html" onclick="closeMenu()">Dashboard</a>
            <a href="#" onclick="Auth.logout()">Log out</a>
        `;
        if (heroActions) heroActions.innerHTML = `
            <a href="dashboard.html" class="btn-primary">My Dashboard</a>
            <a href="diary.html" class="btn-secondary">My Diary</a>
        `;
        if (footerDiaryLink) footerDiaryLink.style.display = 'block';
        if (ctaActions) ctaActions.innerHTML = `
            <a href="dashboard.html" class="btn-white">Go to Dashboard</a>
        `;
    }
}

updateNav();

// ─── THOUGHTS BOARD logic ───
let selectedMood = '✨';

function selectMood(btn) {
    document.querySelectorAll('.mood-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    selectedMood = btn.dataset.mood;
}

function updateCharCount(el) {
    const left = 280 - el.value.length;
    document.getElementById('charCount').textContent = left + ' characters left';
    document.getElementById('charCount').style.color = left < 40 ? '#C97B5A' : '';
}

function postThought() {
    const input = document.getElementById('thoughtInput');
    const text = input.value.trim();
    if (!text) {
        input.focus();
        input.style.borderColor = 'var(--terra)';
        setTimeout(() => input.style.borderColor = '', 1200);
        return;
    }
    Board.saveThought(selectedMood, text);
    input.value = '';
    document.getElementById('charCount').textContent = '280 characters left';
    renderThoughts();
}

function toggleLike(idx, id) {
    Board.toggleLike(id);
    renderThoughts();
}

function renderThoughts() {
    const feed = document.getElementById('thoughtsFeed');
    if (!feed) return;

    const thoughts = Board.getThoughts();
    
    if (thoughts.length === 0) {
        feed.innerHTML = '<div class="thoughts-empty" id="emptyState"><div class="thoughts-empty-icon">🌱</div><p>No thoughts yet — be the first to share something real.</p></div>';
        return;
    }

    feed.innerHTML = thoughts.map((t, i) => `
      <div class="thought-card" style="animation-delay:${i * 0.03}s">
        <div class="thought-top">
          <span class="thought-mood">${t.mood}</span>
          <span class="thought-time">${t.time}</span>
        </div>
        <p class="thought-text">${escapeHtml(t.text)}</p>
        <div class="thought-actions">
          <button class="thought-like" onclick="toggleLike(${i}, ${t.id})">
            <span class="thought-like-icon">♡</span>
            <span>${t.likes || 0}</span>
          </button>
          <span style="font-size:12px; color:var(--muted-light);">Anonymous</span>
        </div>
      </div>
    `).join('');
}

function escapeHtml(str) {
    return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}

renderThoughts();
