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

  // ─── THOUGHTS BOARD (in-memory) ───
  let selectedMood = '✨';
  let thoughts = [
    { mood: '🔥', text: "Finally finished that project I'd been putting off for 3 weeks. Felt amazing. The focus timer thing actually works.", likes: 14, liked: false, time: '2h ago' },
    { mood: '🌧️', text: "Rough morning. Overslept, missed my routine, felt behind all day. But I still ticked 2 things off. That counts, right?", likes: 9, liked: false, time: '4h ago' },
    { mood: '✨', text: "Day 12 of no phone before breakfast. I genuinely feel different in the mornings now. Quieter. More mine.", likes: 31, liked: false, time: '6h ago' },
    { mood: '😴', text: "Is it just me or does planning your day the night before feel way less stressful? Game changer honestly.", likes: 22, liked: false, time: 'Yesterday' },
    { mood: '🌤️', text: "Realised today that I consistently overplan. Six tasks becomes eight becomes guilt by 4pm. Working on being more honest with myself.", likes: 18, liked: false, time: 'Yesterday' },
  ];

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
    thoughts.unshift({ mood: selectedMood, text, likes: 0, liked: false, time: 'Just now' });
    input.value = '';
    document.getElementById('charCount').textContent = '280 characters left';
    renderThoughts();
  }

  function toggleLike(idx) {
    thoughts[idx].liked = !thoughts[idx].liked;
    thoughts[idx].likes += thoughts[idx].liked ? 1 : -1;
    renderThoughts();
  }

  function renderThoughts() {
    const feed = document.getElementById('thoughtsFeed');
    const empty = document.getElementById('emptyState');
    if (thoughts.length === 0) {
      if (!empty) {
        feed.innerHTML = '<div class="thoughts-empty" id="emptyState"><div class="thoughts-empty-icon">🌱</div><p>No thoughts yet — be the first to share something real.</p></div>';
      }
      return;
    }
    feed.innerHTML = thoughts.map((t, i) => `
      <div class="thought-card" style="animation-delay:${i * 0.06}s">
        <div class="thought-top">
          <span class="thought-mood">${t.mood}</span>
          <span class="thought-time">${t.time}</span>
        </div>
        <p class="thought-text">${escapeHtml(t.text)}</p>
        <div class="thought-actions">
          <button class="thought-like ${t.liked ? 'liked' : ''}" onclick="toggleLike(${i})">
            <span class="thought-like-icon">${t.liked ? '♥' : '♡'}</span>
            <span>${t.likes}</span>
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

  // default mood selection
  document.querySelector('.mood-btn[data-mood="✨"]').classList.add('active');