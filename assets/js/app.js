// ===== Helpers (síncronos) =====
const $ = s => document.querySelector(s);
const grid = $('#grid');
const q = $('#q');
const servingsInput = $('#servings');
const reloadBtn = $('#reload');
const statusEl = $('#status');
const spinner = $('#spinner');
const modal = $('#modal');
const modalContent = $('#modalContent');
const closeModal = $('#closeModal');

function setStatus(text, colorClass='ok'){
  statusEl.innerHTML = `<span class="dot" style="background:${colorClass==='ok' ? '#22c55e' : '#f59e0b'}"></span> ${text}`;
}

// Escalado de ingredientes según porciones (síncrono)
function scaleIngredients(ings, baseServings, target){
  const factor = target / baseServings;
  return ings.map(i => ({ ...i, qty: +(i.qty * factor).toFixed(2) }));
}

// ===== Carga asíncrona =====
async function fetchRecipes(query = ''){
  spinner.classList.remove('hidden');
  try{
    const res = await fetch(`api/recipes.php?q=${encodeURIComponent(query)}`);
    const data = await res.json();
    setStatus(`Encontradas ${data.length} recetas`);
    return data;
  }catch(e){
    console.error(e);
    setStatus('Error cargando recetas', 'warn');
    return [];
  }finally{
    spinner.classList.add('hidden');
  }
}

async function toggleFavorite(id){
  try{
    const res = await fetch('api/favorites.php', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({ id })
    });
    const out = await res.json();
    return out;
  }catch(e){ console.error(e); return {ok:false}; }
}

// ===== Render =====
function cardMouseParallax(e, card){
  const r = card.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width * 100;
  const y = (e.clientY - r.top) / r.height * 100;
  card.style.setProperty('--mx', `${x}%`);
  card.style.setProperty('--my', `${y}%`);
}

function recipeCard(r){
  const wrap = document.createElement('article');
  wrap.className = 'card';
  wrap.innerHTML = `
    <button class="fav" aria-label="Marcar favorito"><span>⭐</span></button>
    <div class="thumb">
      <img src="${r.image}" alt="${r.title}">
    </div>
    <div class="title">${r.title}</div>
    <div class="meta">
      <span class="badge">⏱️ ${r.time} min</span>
      <span class="badge">🍽️ base ${r.baseServings}</span>
      <span class="badge">${r.tags.join(' • ')}</span>
    </div>
    <div class="actions">
      <button class="btn-min ver">Ver receta</button>
      <button class="btn-min add">Agregar al plan</button>
    </div>
  `;

  // Eventos del mouse
  wrap.addEventListener('mousemove', (e)=>cardMouseParallax(e, wrap));       // mousemove
  wrap.addEventListener('mousedown', ()=>wrap.style.transform='translateY(1px) scale(0.995)'); // mousedown
  wrap.addEventListener('mouseup', ()=>wrap.style.transform='');              // mouseup (reset con CSS)
  wrap.addEventListener('dblclick', async ()=>{                               // dblclick (favorito)
    const out = await toggleFavorite(r.id);
    favBtn.classList.toggle('active', !!out?.favorites?.includes(r.id));
  });
  wrap.addEventListener('contextmenu', (e)=>{                                 // contextmenu
    e.preventDefault();
    alert(`“${r.title}” agregado a tu plan de la semana 🗓️ (simulado)`);
  });

  const favBtn = wrap.querySelector('.fav');
  favBtn.addEventListener('click', async ()=>{
    const out = await toggleFavorite(r.id);
    favBtn.classList.toggle('active', !!out?.favorites?.includes(r.id));
  });

  wrap.querySelector('.ver').addEventListener('click', ()=>showModal(r));
  wrap.querySelector('.add').addEventListener('click', ()=>alert('Agregado al plan 🗓️ (simulado)'));

  // entrada animada
  requestAnimationFrame(()=>wrap.classList.add('show'));
  return wrap;
}

function render(recipes){
  grid.innerHTML = '';
  const targetServings = +servingsInput.value || 1;

  recipes.forEach(r=>{
    const node = recipeCard(r);
    grid.appendChild(node);
  });
}

// ===== Modal =====
function showModal(r){
  const targetServings = +servingsInput.value || r.baseServings;
  const ings = scaleIngredients(r.ingredients, r.baseServings, targetServings);

  modalContent.innerHTML = `
    <h3>${r.title}</h3>
    <div class="time">⏱️ ${r.time} min • 🍽️ Porciones: ${targetServings}</div>
    <h4>Ingredientes</h4>
    <ul class="ing">
      ${ings.map(i=>`<li>${i.qty} ${i.unit} ${i.name}</li>`).join('')}
    </ul>
    <h4>Pasos</h4>
    <div>${r.steps.map(s=>`<p class="step">• ${s}</p>`).join('')}</div>
  `;
  modal.showModal();
}
closeModal.addEventListener('click', ()=>modal.close());
modal.addEventListener('click', (e)=>{ if(e.target === modal) modal.close(); });

// ===== Búsqueda (con debounce) =====
let t;
q.addEventListener('input', ()=>{
  clearTimeout(t);
  t = setTimeout(async ()=>{
    const data = await fetchRecipes(q.value.trim());
    render(data);
  }, 300);
});

// Re-escala con porciones (síncrono sobre modal abierto)
servingsInput.addEventListener('change', ()=>{
  if(modal.open){
    const id = modalContent.querySelector('h3')?.textContent;
    // No recargamos; solo cerramos y pedimos que el usuario abra de nuevo para ver recalculado
    // (o podrías re-renderizar leyendo del DOM si guardas los datos en memoria)
  }
});

// Botón recargar
reloadBtn.addEventListener('click', async ()=>{
  q.value = '';
  const data = await fetchRecipes('');
  render(data);
});

// Inicial
(async function init(){
  const data = await fetchRecipes('');
  render(data);
})();
