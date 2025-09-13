// js/app.js
const API_URL = 'https://japceibal.github.io/japflix_api/movies-data.json';

// DOM
const inputBuscar = document.getElementById('inputBuscar');
const btnBuscar   = document.getElementById('btnBuscar');
const lista       = document.getElementById('lista');

// Offcanvas + campos
const canvasEl       = document.getElementById('movieCanvas');
const offcanvas      = new bootstrap.Offcanvas(canvasEl);
const canvasTitle    = document.getElementById('movieCanvasLabel');
const canvasOverview = document.getElementById('movieOverview');
const canvasGenres   = document.getElementById('movieGenres');
const infoYear       = document.getElementById('infoYear');
const infoRuntime    = document.getElementById('infoRuntime');
const infoBudget     = document.getElementById('infoBudget');
const infoRevenue    = document.getElementById('infoRevenue');

let movies = [];

// ---------- Utils
const toYear = (dateStr) => (dateStr ? new Date(dateStr).getFullYear() : '—');

const formatMoney = (n) => (
  typeof n === 'number'
    ? n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
    : '—'
);

const starIcons = (voteAverage) => {
  const filled = Math.round((Number(voteAverage) || 0) / 2); // 0..10 -> 0..5
  let html = '';
  for (let i = 1; i <= 5; i++) {
    html += `<span class="fa ${i <= filled ? 'fa-star checked' : 'fa-star-o'}"></span>`;
  }
  return html;
};

const matchesQuery = (movie, q) => {
  const query = q.trim().toLowerCase();
  if (!query) return false;

  const haystack = [
    movie.title,
    movie.tagline,
    movie.overview,
    ...(Array.isArray(movie.genres) ? movie.genres.map(g => g.name) : [])
  ]
  .filter(Boolean)
  .map(String)
  .join(' | ')
  .toLowerCase();

  return haystack.includes(query);
};

// ---------- Render
const renderList = (items) => {
  lista.innerHTML = '';

  if (!items.length) {
    lista.innerHTML = `
      <li class="list-group-item list-group-item-dark text-center">
        <span class="text-muted">No se encontraron resultados.</span>
      </li>`;
    return;
  }

  const frag = document.createDocumentFragment();

  items.forEach(movie => {
    const li = document.createElement('li');
    li.className = 'list-group-item list-group-item-action bg-dark text-white';
    li.style.cursor = 'pointer';
    li.innerHTML = `
      <div class="d-flex w-100 justify-content-between align-items-center">
        <h5 class="mb-1">${movie.title}</h5>
        <div>${starIcons(movie.vote_average)}</div>
      </div>
      <small class="text-secondary">${movie.tagline || ''}</small>
    `;
    li.addEventListener('click', () => openDetails(movie));
    frag.appendChild(li);
  });

  lista.appendChild(frag);
};

const openDetails = (movie) => {
  canvasTitle.textContent    = movie.title;
  canvasOverview.textContent = movie.overview || 'Sin descripción disponible.';
  canvasGenres.textContent   = (movie.genres || []).map(g => g.name).join(', ') || '—';

  infoYear.textContent    = toYear(movie.release_date);
  infoRuntime.textContent = movie.runtime ? `${movie.runtime} min` : '—';
  infoBudget.textContent  = formatMoney(movie.budget);
  infoRevenue.textContent = formatMoney(movie.revenue);

  offcanvas.show();
};

// ---------- App init
(async function init() {
  try {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    movies = await res.json();
  } catch (err) {
    console.error('Error cargando películas:', err);
    lista.innerHTML = `
      <li class="list-group-item list-group-item-danger">
        No se pudo cargar el catálogo. Intenta nuevamente.
      </li>`;
  }
})();

// ---------- Events
btnBuscar.addEventListener('click', () => {
  const q = inputBuscar.value;
  if (!q.trim()) { lista.innerHTML = ''; return; }
  renderList(movies.filter(m => matchesQuery(m, q)));
});

inputBuscar.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') btnBuscar.click();
});