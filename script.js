// Harbour Pools - Summer Quest Passport
const LS_KEY = 'harbour_passport_v1';

const pools = [
  { id: "woolwich",   name: "Woolwich Baths",     coords: [-33.83914, 151.16943], source:{name:"Mapcarta (OSM)", url:"https://mapcarta.com/W108737537"} },
  { id: "northbridge",name: "Northbridge Baths",  coords: [-33.80637, 151.22233], source:{name:"Mapcarta (OSM)", url:"https://mapcarta.com/W264247021"} },
  { id: "greenwich",  name: "Greenwich Baths",    coords: [-33.84102, 151.18341], source:{name:"Tripexpress", url:"https://www.tripexpress.org/attraction-greenwich-baths-11139450/"} },
  { id: "dawnfraser", name: "Dawn Fraser Baths",  coords: [-33.85354, 151.17325], source:{name:"Mapcarta (OSM)", url:"https://mapcarta.com/W30270530"} },
  { id: "clontarf",   name: "Clontarf Beach Baths", coords: [-33.806800842,151.251205444], source:{name:"Geodata", url:"https://www.geodata.us/australia_names_maps/aumaps.php?f=49&fid=49497"} }
];

let currentIndex = 0;
const listEl = document.getElementById('poolList');
const srcLink = document.getElementById('srcLink');
const btnUp = document.getElementById('btnUp');
const btnDown = document.getElementById('btnDown');
const btnVisited = document.getElementById('btnVisited');
const visitMeta = document.getElementById('visitMeta');
const poolNameEl = document.getElementById('poolName');
const progressEl = document.getElementById('progress');

const btnPassport = document.getElementById('btnPassport');
const passport = document.getElementById('passport');
const btnClosePassport = document.getElementById('btnClosePassport');
const stampGrid = document.getElementById('stampGrid');
const btnReset = document.getElementById('btnReset');

// ---------- Storage helpers ----------
function loadState(){
  try{
    const raw = localStorage.getItem(LS_KEY);
    if(!raw) return {};
    return JSON.parse(raw);
  }catch(e){ return {}; }
}
function saveState(state){ localStorage.setItem(LS_KEY, JSON.stringify(state)); }
let state = loadState(); // { [poolId]: {visited:true, date:"2025-10-21"} }

// ---------- Build list ----------
function renderList(){
  listEl.innerHTML = '';
  pools.forEach((p, i) => {
    const li = document.createElement('li');
    li.className = 'pool-item';
    li.dataset.index = i;
    const isVisited = !!state[p.id];
    li.innerHTML = `<div>
        <div class="name">${p.name}</div>
        <div class="sub">${p.coords[0].toFixed(5)}, ${p.coords[1].toFixed(5)}</div>
      </div>
      <span class="badge ${isVisited?'visited':''}">${isVisited?'Visited':'Not yet'}</span>`;
    li.addEventListener('click', () => focusPool(i, true));
    listEl.appendChild(li);
  });
}

// ---------- Map ----------
const map = L.map('map', { zoomControl: true });
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: '&copy; OpenStreetMap contributors'
}).addTo(map);
const marker = L.marker([0,0]).addTo(map);

// ---------- Focus ----------
function focusPool(idx, panList = false){
  currentIndex = (idx + pools.length) % pools.length;
  const p = pools[currentIndex];
  marker.setLatLng(p.coords).bindPopup(`<b>${p.name}</b>`).openPopup();
  map.setView(p.coords, 16);

  // list highlight
  [...document.querySelectorAll('.pool-item')].forEach(el => el.classList.remove('active'));
  const active = document.querySelector(`.pool-item[data-index="${currentIndex}"]`);
  if(active){ active.classList.add('active'); if(panList){ active.scrollIntoView({block:'center'}); } }

  // meta
  poolNameEl.textContent = p.name;
  srcLink.href = p.source.url;
  srcLink.textContent = p.source.name;

  // visited button state
  const v = state[p.id];
  if(v){
    btnVisited.textContent = '✓ Visited — toggle';
    visitMeta.textContent = `Stamped on ${v.date}`;
  }else{
    btnVisited.textContent = '✓ Mark visited';
    visitMeta.textContent = '';
  }
}

// ---------- Visit toggle ----------
function toggleVisited(){
  const p = pools[currentIndex];
  if(state[p.id]){
    delete state[p.id];
  }else{
    const today = new Date();
    const ds = today.toLocaleDateString(undefined, {year:'numeric', month:'short', day:'numeric'});
    state[p.id] = { visited:true, date: ds };
  }
  saveState(state);
  renderList();
  focusPool(currentIndex);
  renderPassport();
  renderProgress();
}

// ---------- Passport ----------
function renderStampCard(p){
  const v = state[p.id];
  const visited = !!v;
  const date = v?.date ?? '—';
  // Stamp element (rubber style via CSS)
  const stampHtml = `<div class="stamp ${visited?'':'faded'}">
      <span class="small">Harbour Passport</span>
      <span class="big">${p.name}</span>
      <span class="small">${visited ? date : 'Not stamped'}</span>
    </div>`;
  const card = document.createElement('div');
  card.className = 'stamp-card';
  card.innerHTML = `<span class="label">${p.name}</span>${stampHtml}`;
  return card;
}

function renderPassport(){
  stampGrid.innerHTML = '';
  pools.forEach(p => stampGrid.appendChild(renderStampCard(p)));
}

function renderProgress(){
  const total = pools.length;
  const done = Object.keys(state).length;
  progressEl.textContent = `${done} / ${total}`;
}

// ---------- Reset ----------
function resetAll(){
  if(confirm('Clear all visited ticks and stamps?')){
    state = {};
    saveState(state);
    renderList();
    renderPassport();
    renderProgress();
    focusPool(currentIndex);
  }
}

// ---------- Events ----------
btnUp.addEventListener('click', () => focusPool(currentIndex - 1, true));
btnDown.addEventListener('click', () => focusPool(currentIndex + 1, true));
listEl.addEventListener('keydown', (e) => {
  if(e.key === 'ArrowUp'){ e.preventDefault(); focusPool(currentIndex - 1, true); }
  if(e.key === 'ArrowDown'){ e.preventDefault(); focusPool(currentIndex + 1, true); }
});
btnVisited.addEventListener('click', toggleVisited);
btnPassport.addEventListener('click', () => { passport.classList.remove('hidden'); passport.setAttribute('aria-hidden','false'); });
btnClosePassport.addEventListener('click', () => { passport.classList.add('hidden'); passport.setAttribute('aria-hidden','true'); });
btnReset.addEventListener('click', resetAll);

// ---------- Init ----------
renderList();
renderPassport();
renderProgress();
focusPool(0, true);
