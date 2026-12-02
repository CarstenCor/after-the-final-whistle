(() => {
  'use strict';

  const id = name => document.getElementById(name);
  const data = window.STORY_DATA;
  const green = '#17643b';
  const black = '#111';
  const format = new Intl.NumberFormat('en-US');
  const number = n => format.format(n);
  const pct = n => n.toFixed(1) + '%';
  const sign = n => n < 0 ? '−' : n > 0 ? '+' : '';
  const signed = n => sign(n) + number(Math.abs(n));
  const change = row => row.after - row.before;
  const origins = data.origins;
  const totalChange = origins.reduce((sum, row) => sum + change(row), 0);
  const share = row => 100 * change(row) / totalChange;
  const originPct = value => value.toFixed(2) + '%';
  const label = { all: 'All origins', europe: 'Europe', scandi: 'Scandinavia', na: 'North America' };
  const selected = { region: 'all', iso: 'DEU' };

  function buttons(group, action) {
    const controls = Array.from(document.querySelectorAll('button[data-' + group + ']'));
    controls.forEach(button => {
      button.addEventListener('click', () => {
        controls.forEach(other => other.setAttribute('aria-pressed', String(other === button)));
        action(button.dataset[group]);
      });
    });
  }

  buttons('host', year => {
    document.querySelectorAll('.host-panel').forEach(panel => {
      panel.classList.toggle('current', panel.id === 'host-' + year);
    });
  });

  const observations = new Map(data.cases.map(observation => [observation.year, observation]));
  function drawSpotlight(metric) {
    const percent = metric === 'percent';
    const value = d => percent ? d.pct : d.delta;
    const scale = d3.scaleLinear().domain([0, d3.max(data.cases, value)]).range([0, 100]);
    d3.select('#spot-rows').selectAll('details[data-case]').each(function () {
      const entry = observations.get(this.dataset.case);
      const item = d3.select(this);
      item.select('svg rect').attr('width', scale(value(entry)));
      item.select('.metric').text(percent ? '+' + pct(entry.pct) : signed(entry.delta));
    });
    id('spot-caption').textContent = (percent ? 'Percentage change' : 'Additional arrivals') +
      ' by tournament edition. Select a team for the two annual counts.';
  }
  buttons('metric', drawSpotlight);
  drawSpotlight('percent');

  function inRegion(row) {
    if (selected.region === 'europe') return row.region === 'Europe';
    if (selected.region === 'na') return row.region === 'North America';
    if (selected.region === 'scandi') return row.scandi;
    return true;
  }
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  const map = L.map('visitor-map', {
    zoomSnap: 0.25, zoomDelta: 0.75, minZoom: 1, maxZoom: 8, zoomAnimation: false,
    fadeAnimation: false, markerZoomAnimation: false, scrollWheelZoom: false, attributionControl: false
  });
  const destination = [45.45, 16.11];
  const byCountry = new Map(origins.map(row => [row.iso, row]));
  const shapes = new Map();
  const baseStyle = { color: black, weight: 0.75, opacity: 0.5, fillColor: '#fff', fillOpacity: 1 };
  L.geoJSON(window.WORLD_GEOJSON, {
    style: baseStyle,
    onEachFeature(feature, layer) {
      const row = byCountry.get(feature.id);
      layer.options.interactive = Boolean(row);
      if (!row) return;
      shapes.set(row.iso, layer);
      layer.on('click', () => { if (inRegion(row)) lookAt(row, false); });
    }
  }).addTo(map);
  const star = L.divIcon({
    className: 'croatia-marker',
    html: '<svg viewBox="0 0 24 32" width="22" height="28" aria-hidden="true"><path d="M12 31 5 19a10 10 0 1 1 14 0Z" fill="#fff" stroke="#111" stroke-width="1.8"/><path d="m12 4 2 4.3 4.8.6-3.5 3.3.9 4.8-4.2-2.3-4.2 2.3.9-4.8-3.5-3.3 4.8-.6Z" fill="#17643b"/></svg>',
    iconSize: [22,28], iconAnchor: [11,28]
  });
  L.marker(destination, {icon: star, keyboard: false, interactive: false, title: 'Croatia · destination', zIndexOffset: 500}).addTo(map);
  const markers = L.layerGroup().addTo(map);
  const layers = new Map();
  const radius = d3.scaleSqrt().domain([0, d3.max(origins, r => Math.abs(change(r)))]).range([3, 11]);

  function highlight(iso) {
    if (!layers.has(iso)) return;
    const layer = layers.get(iso);
    const active = iso === selected.iso;
    layer.setStyle({ color: active ? black : green, weight: active ? 2.8 : 1.4 });
    if (active) layer.bringToFront();
  }
  function lookAt(row, pan) {
    const prev = selected.iso;
    selected.iso = row.iso;
    highlight(prev);
    highlight(row.iso);
    if (pan && !map.getBounds().pad(-0.08).contains([row.lat, row.lon])) {
      map.panTo([row.lat, row.lon], { animate: false });
    }
    const detail = id('origin-detail');
    detail.textContent = '';
    detail.append(el('h4', '', row.country), el('p', '', number(row.before) + ' arrivals in 2017 and ' +
      number(row.after) + ' in 2019. Change of ' + signed(change(row)) + ', or ' +
      (share(row) < 0 ? '−' : '') + originPct(Math.abs(share(row))) + ' of the measured growth.'));
  }
  function drawRanking(rows) {
    const leading = rows.filter(row => change(row) > 0).slice(0, 5);
    const max = d3.max(leading, change) || 1;
    const root = id('origin-rank');
    root.textContent = '';
    leading.forEach(row => {
      const item = el('li', 'rank-line');
      const b = el('button', 'rank-select', row.country);
      b.type = 'button';
      b.addEventListener('click', () => lookAt(row, true));
      const track = el('span', 'track');
      track.setAttribute('aria-hidden', 'true');
      const fill = el('i');
      fill.style.width = (100 * change(row) / max) + '%';
      track.appendChild(fill);
      item.append(b, track, el('span', 'right', originPct(share(row))));
      root.appendChild(item);
    });
  }
  function frame(rows) {
    const area = L.latLngBounds(rows.map(row => [row.lat, row.lon]));
    area.extend(destination);
    map.fitBounds(area, { animate: false, paddingTopLeft: [16,32], paddingBottomRight: [16,14], maxZoom: 5 });
  }
  function drawOrigins(key) {
    selected.region = key;
    const rows = origins.filter(inRegion);
    frame(rows);
    const delta = d3.sum(rows, change);
    const regionLabel = label[key];
    id('origin-total').textContent = regionLabel + ' · ' + number(delta) + ' additional arrivals · ' +
      pct(100 * delta / totalChange) + ' of the measured increase.';

    const allowed = new Set(rows.map(row => row.iso));
    shapes.forEach((layer, iso) => {
      const path = layer.getElement();
      path.classList.toggle('filtered-country', !allowed.has(iso));
      path.setAttribute('data-map-country', iso);
    });
    document.querySelectorAll('[data-origin-row]').forEach(tr => { tr.hidden = !allowed.has(tr.dataset.originRow); });
    id('table-label').textContent = 'See all ' + rows.length + ' countries and both annual counts';
    drawRanking(rows);

    markers.clearLayers();
    layers.clear();
    rows.slice().sort((a, b) => Math.abs(change(b)) - Math.abs(change(a))).forEach(row => {
      const point = L.circleMarker([row.lat, row.lon], { radius: radius(Math.abs(change(row))),
        color: green, weight: 1.4, fillColor: change(row) >= 0 ? green : '#fff', fillOpacity: 1 });
      point.bindTooltip(row.country + ' · ' + signed(change(row)) + ' arrivals',
        { direction: 'auto', opacity: 1, className: 'market-tip' });
      point.on('click', () => lookAt(row, false));
      point.addTo(markers);
      layers.set(row.iso, point);
    });
    layers.forEach((point, iso) => { point.getElement().setAttribute('data-origin-dot', iso); });
    lookAt(rows.find(row => row.iso === selected.iso) || rows[0], false);
  }
  document.querySelectorAll('[data-country]').forEach(button => {
    button.addEventListener('click', () => lookAt(byCountry.get(button.dataset.country), true));
  });
  buttons('region', drawOrigins);
  drawOrigins('all');
  let lastMapWidth = id('visitor-map').clientWidth;
  function resizeMap() {
    const width = id('visitor-map').clientWidth;
    if (width === lastMapWidth) return;
    lastMapWidth = width;
    map.invalidateSize({ animate: false, pan: false });
    frame(origins.filter(inRegion));
  }
  if (window.ResizeObserver) new ResizeObserver(resizeMap).observe(id('visitor-map'));
  else window.addEventListener('resize', resizeMap);
})();
