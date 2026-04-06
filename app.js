/* ─── Creator Intelligence Engine v5.0 (Research-Backed Pricing) ──── */
let posts = JSON.parse(localStorage.getItem('creater_intel_pro_v5')) || [];
let globalAvgER = 0;
let pieChart = null;

/* ─── Helpers ─── */
function calcER(l, c, f) { return f > 0 ? ((l + c) / f) * 100 : 0; }

function getRating(er) {
  if (er < 1.0) return { label: 'Low Intensity', slug: 'tier-5' };
  if (er < 2.5) return { label: 'Operational Standard', slug: 'tier-4' };
  if (er < 5.0) return { label: 'Strong Community', slug: 'tier-3' };
  if (er < 8.0) return { label: 'High Performance', slug: 'tier-2' };
  return { label: 'Pure Viral Alpha', slug: 'tier-1' };
}

function save() { localStorage.setItem('creater_intel_pro_v5', JSON.stringify(posts)); }

/* ─── Navigation ─── */
const navItems = document.querySelectorAll('.nav-item');
const pages = document.querySelectorAll('.page');
const sidebarEl = document.getElementById('sidebar');
const overlayEl = document.getElementById('overlay');
const body = document.body;

function navigateTo(pageId) {
  navItems.forEach(n => n.classList.toggle('active', n.getAttribute('data-page') === pageId));
  pages.forEach(p => p.classList.toggle('active', p.id === `page-${pageId}`));
  
  const titles = {
    calc: 'Engagement Rate',
    track: 'Performance Tracker',
    price: 'Pricing Calculator'
  };
  document.getElementById('pageTitle').textContent = titles[pageId];
  if (pageId === 'price') handleAutoFill();
  closeMobileMenu();
}

navItems.forEach(item => {
  item.addEventListener('click', e => { e.preventDefault(); navigateTo(item.getAttribute('data-page')); });
});

function openMobileMenu() { sidebarEl.classList.add('open'); body.classList.add('menu-open'); }
function closeMobileMenu() { sidebarEl.classList.remove('open'); body.classList.remove('menu-open'); }
document.getElementById('mobileMenuBtn').addEventListener('click', (e) => { e.stopPropagation(); openMobileMenu(); });
overlayEl.addEventListener('click', closeMobileMenu);

/* ─── 1. Engagement Calculator ─── */
function calculateEngagement() {
  const l = parseFloat(document.getElementById('calcLikes').value) || 0;
  const c = parseFloat(document.getElementById('calcComments').value) || 0;
  const f = parseFloat(document.getElementById('calcFollowers').value) || 0;

  if (f === 0) return alert("Followers count needs to be more than zero.");

  const er = calcER(l, c, f);
  const rating = getRating(er);

  document.getElementById('calcErPercent').textContent = er.toFixed(1) + '%';
  document.getElementById('calcRating').textContent = `Rating: ${rating.label}`;

  const msg = er >= 5.0 
    ? "Top-tier content performance. Strong audience resonance."
    : er >= 2.0
    ? "Balanced community engagement. Operational metrics are healthy."
    : "Engagement below benchmark. Strategic realignment recommended.";
  
  document.getElementById('calcInsight').textContent = msg;
}

/* ─── 2. Performance Tracker ─── */
function addPost() {
  const nameInput = document.getElementById('postName'), lInput = document.getElementById('postLikes'), cInput = document.getElementById('postComments'), fInput = document.getElementById('postFollowers'), tInput = document.getElementById('postType');
  const name = nameInput.value, l = parseInt(lInput.value) || 0, c = parseInt(cInput.value) || 0, f = parseInt(fInput.value) || 0, t = tInput.value;

  if (f === 0) return alert("Followers count cannot be zero.");
  if (!name) return alert("Identification name required.");

  const er = calcER(l, c, f);
  posts.unshift({ id: Date.now(), name, l, c, f, type: t, er });
  save();
  nameInput.value = ''; lInput.value = ''; cInput.value = ''; fInput.value = '';
  renderTracker();
}

function deletePost(id) { posts = posts.filter(p => p.id !== id); save(); renderTracker(); }

function renderTracker() {
  const tbody = document.getElementById('postsTableBody'), results = document.getElementById('trackerResults');
  if (posts.length === 0) { tbody.innerHTML = ''; results.style.display = 'none'; globalAvgER = 0; updatePie(null); return; }

  results.style.display = 'grid';
  tbody.innerHTML = posts.map(p => `
    <tr>
      <td style="font-weight:700;">${p.name}</td>
      <td><span class="type-chip ${p.type.toLowerCase()}">${p.type}</span></td>
      <td>${p.l.toLocaleString()}</td>
      <td>${p.c.toLocaleString()}</td>
      <td style="font-weight:900; color:var(--peach);">${p.er.toFixed(1)}%</td>
      <td onclick="deletePost(${p.id})" style="cursor:pointer; color:#d8d2cc;">&times;</td>
    </tr>
  `).join('');

  globalAvgER = posts.reduce((s, p) => s + p.er, 0) / posts.length;
  document.getElementById('avgERDisplay').textContent = globalAvgER.toFixed(2) + '%';

  if (posts.length > 0) {
    const top = posts.reduce((a, b) => a.er > b.er ? a : b);
    document.getElementById('topPostDisplay').textContent = `${top.name.substring(0, 15)} (${top.er.toFixed(1)}%)`;
  }
  updatePieAnalytics();
}

function updatePieAnalytics() {
  const types = ['Reel', 'Carousel', 'Static'];
  const typeAvgs = {};
  let bestT = 'None', bestV = -1;
  types.forEach(type => {
    const tp = posts.filter(p => p.type === type);
    if (tp.length > 0) {
      const avg = tp.reduce((s, p) => s + p.er, 0) / tp.length;
      typeAvgs[type] = avg;
      if (avg > bestV) { bestV = avg; bestT = type; }
    } else { typeAvgs[type] = 0; }
  });
  updatePie(typeAvgs);
}

function updatePie(dataMap) {
  const canvas = document.getElementById('typePieChart');
  if (!canvas || !dataMap) return;
  const ctx = canvas.getContext('2d');
  if (pieChart) pieChart.destroy();

  const labels = Object.keys(dataMap).filter(k => dataMap[k] > 0);
  const data = labels.map(l => dataMap[l]);
  if (labels.length === 0) return;

  pieChart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: labels,
      datasets: [{
        data: data,
        backgroundColor: ['#ff9f86', '#b9b4d1', '#ffcc99'],
        borderWidth: 0, borderRadius: 8, hoverOffset: 12
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false, cutout: '65%',
      plugins: { legend: { position: 'bottom', labels: { color: '#a8a29d', font: { family: 'Inter', size: 10, weight: '700' }, padding: 15 } } }
    }
  });
}

/* ─── 3. Pricing ENGINE v3.0 (RESEARCH-BACKED MODEL) ─── */
function handleAutoFill() {
  const erI = document.getElementById('priceER'), b = document.getElementById('autoBadge');
  if (globalAvgER > 0 && !erI.value) { erI.value = globalAvgER.toFixed(2); b.style.display = 'block'; }
}

function calculatePricing() {
  const followers = parseFloat(document.getElementById('priceFollowers').value) || 0;
  const er = parseFloat(document.getElementById('priceER').value) || 0;

  if (followers === 0) return alert("Reach metrics required.");

  document.getElementById('priceOutput').style.display = 'flex';

  /* 
    REALISTIC HYBRID PRICING MODEL v3.0
    Based on CPE (Cost Per Engagement) benchmarks and Platform-Value scaling.
    Standard CPE in 2024: ₹2.0 - ₹8.0 per engagement.
    Reach Value: ₹0.01 per raw follower (Brand Awareness).
  */

  const totalEngagements = followers * (er / 100);
  
  // Rate per engagement scales with account quality (ER)
  let cpeRate = 2.5; // Average baseline (₹2.5 per like/comment)
  let tierLabel = 'Standard';
  let tierColor = '#717171';

  if (er >= 8.0) { cpeRate = 6.0; tierLabel = 'High Velocity Alpha'; tierColor = '#ff9f86'; }
  else if (er >= 5.0) { cpeRate = 4.5; tierLabel = 'Elite Community'; tierColor = '#ff9f86'; }
  else if (er >= 2.5) { cpeRate = 3.0; tierLabel = 'Solid Performance'; tierColor = '#b9b4d1'; }
  else if (er < 1.0) { cpeRate = 1.0; tierLabel = 'Diluted Reach'; tierColor = '#a8a29d'; }

  // Base Reach Value (Awareness) + Engagement Value (Conversion)
  const reachValue = followers * 0.015; // Low friction awareness fee
  const engagementValue = totalEngagements * cpeRate;
  
  const estimatedTotal = reachValue + engagementValue;
  
  // Market Fluctuations (85% to 115% of estimated value)
  const minPrice = Math.round((estimatedTotal * 0.85) / 100) * 100;
  const maxPrice = Math.round((estimatedTotal * 1.15) / 100) * 100;

  document.getElementById('priceLow').textContent = '₹' + minPrice.toLocaleString();
  document.getElementById('priceHigh').textContent = '₹' + maxPrice.toLocaleString();
  document.getElementById('priceQuality').textContent = `Commercial Grade: ${tierLabel}`;
  document.getElementById('priceQuality').style.color = tierColor;

  const msg = er >= 5.0 
    ? "Premium pricing is supported due to high audience-conversion probability."
    : er < 1.0
    ? "Lower engagement significantly caps commercial value despite large reach."
    : "Operational metrics are consistent with current market benchmarks.";
  
  document.getElementById('priceInsight').textContent = msg;
}

renderTracker();
