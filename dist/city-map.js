(() => {
  'use strict';

  const WIDTH = 900;
  const HEIGHT = 500;
  const SECTORS = {
    docks: [103, 355], rail: [104, 224], mirror: [213, 142], dojo: [356, 111], core: [420, 261],
    foundry: [525, 363], ossuary: [598, 226], reactor: [740, 124], trench: [791, 294], eclipse: [761, 420],
    starlock:[111,303], moonwell:[278,121], jadevault:[443,268], ashrail:[632,343], dawncore:[767,130],
    skyport: [147, 332], glassgrove: [288, 167], skyreef: [498, 295],
    solarfurnace: [644, 139], auroracrown: [790, 267],
  };
  const BENDS = [
    [[138, 310], [120, 270]], [[128, 191], [178, 179]], [[265, 153], [313, 116]],
    [[385, 144], [377, 197], [415, 225]], [[457, 282], [467, 330]], [[556, 326], [566, 278]],
    [[641, 206], [667, 154], [709, 151]], [[772, 163], [772, 215], [803, 252]], [[814, 345], [796, 383]],
  ];
  const WEST_SHORE = [
    [23, 355], [56, 314], [43, 259], [62, 202], [83, 196], [68, 150], [120, 112], [172, 104],
    [194, 80], [253, 99], [292, 73], [335, 83], [378, 48], [433, 62], [455, 107], [503, 120],
    [492, 163], [527, 199], [565, 204], [592, 177], [625, 189], [638, 229], [610, 256], [594, 294],
    [550, 318], [562, 365], [541, 405], [497, 415], [455, 395], [430, 368], [380, 365], [349, 326],
    [296, 319], [252, 358], [213, 354], [184, 397], [123, 404], [88, 383], [45, 389],
  ];
  const EAST_SHORE = [
    [636, 97], [677, 73], [717, 85], [749, 53], [803, 68], [819, 113], [857, 133], [868, 177],
    [847, 209], [818, 215], [781, 194], [752, 214], [698, 198], [670, 171], [646, 166],
  ];
  const THRONE_SHORE = [
    [667, 432], [698, 401], [728, 404], [754, 381], [803, 391], [836, 418],
    [817, 450], [751, 471], [711, 464], [695, 444],
  ];
  const RESERVOIRS = [
    [[150, 272], [211, 236], [231, 252], [224, 278], [179, 300], [157, 326], [139, 308]],
    [[303, 92], [329, 106], [321, 131], [283, 148], [267, 131]],
    [[446, 316], [464, 305], [484, 326], [504, 323], [508, 350], [479, 364], [449, 349]],
    [[704, 101], [727, 83], [750, 89], [746, 101], [720, 115]],
  ];
  const SKY_ISLANDS = [
    { color: '#1b4059', shore: [[60, 320], [104, 277], [164, 289], [189, 325], [217, 341], [166, 374], [116, 367], [83, 348]] },
    { color: '#234b50', shore: [[205, 152], [248, 102], [304, 103], [347, 132], [369, 174], [329, 210], [268, 220], [227, 193]] },
    { color: '#224151', shore: [[412, 264], [463, 232], [506, 243], [558, 266], [585, 317], [539, 357], [491, 350], [441, 324]] },
    { color: '#4e373f', shore: [[562, 126], [603, 95], [650, 78], [694, 104], [714, 152], [690, 183], [634, 194], [596, 180]] },
    { color: '#343a61', shore: [[708, 255], [741, 212], [792, 207], [846, 230], [866, 268], [848, 310], [809, 333], [758, 329], [731, 294]] },
  ];
  const SKY_BENDS = [
    [[179, 270], [230, 239]], [[355, 200], [406, 241]],
    [[552, 247], [576, 210]], [[702, 171], [746, 216]],
  ];
  const REGIONS = [{ id: 'city', name: '临渊城' }, { id: 'sky', name: '天空之域' }, { id: 'stars', name: '星海边境' }];

  const html = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]);
  const ordinal = (index) => String(index + 1).padStart(2, '0');
  const limit = (index, count) => Math.min(Math.max(0, Math.floor(Number(index)) || 0), count - 1);
  const zoneColor = (level) => /^#[\da-f]{6}$/i.test(level.color) ? level.color : '#6bffe2';
  const sectorPoint = (level, index) => SECTORS[level.id] ?? [80 + (index % 5) * 185, 150 + Math.floor(index / 5) * 200];
  const regionOf = (level) => level.region ?? (level.skyTheme ? 'sky' : 'city');

  function mapRegions(levels) {
    return REGIONS.map((region) => ({
      ...region, entries: levels.map((level, index) => ({ level, index })).filter(({ level }) => regionOf(level) === region.id),
    })).filter(({ entries }) => entries.length);
  }

  function record(index, current, reached) {
    if (index === current) return { key: 'current', title: '当前位置' };
    if (index < reached) return { key: 'clear', title: '已突破' };
    return { key: 'ahead', title: '待抵达' };
  }

  function render({ levels, current = 0, reached = 0, cycle = 1 }) {
    const selected = limit(current, levels.length);
    const active = levels[selected];
    const activeRegion = regionOf(active);
    const regions = mapRegions(levels);
    const state = record(selected, current, reached);
    const pin = ({ level, index }) => {
      const [x, y] = sectorPoint(level, index);
      const item = record(index, current, reached);
      return `<button type="button" class="city-map-pin" data-map-stage="${index}" data-status="${item.key}"
        aria-controls="city-map-detail" aria-pressed="${index === selected}" ${index === current ? 'aria-current="step"' : ''}
        style="--pin-x:${x / WIDTH * 100}%;--pin-y:${y / HEIGHT * 100}%"
        aria-label="第 ${index + 1} 关，${html(level.name)}，${item.title}">
        <span class="city-map-number">${ordinal(index)}</span>
        <span class="city-map-tooltip" aria-hidden="true">${html(level.name)}</span>
      </button>`;
    };
    const charts = regions.map(({ id, name, entries }) => `
      <div class="city-map-chart" data-map-chart="${id}" id="city-map-chart-${id}" role="group"
        aria-label="${name}关卡地图"${id === activeRegion ? '' : ' hidden'}>
        <canvas width="${WIDTH}" height="${HEIGHT}" aria-hidden="true"></canvas>
        ${entries.map(pin).join('')}
      </div>`).join('');
    const tabs = regions.length > 1 ? `
      <div class="city-map-regions" role="group" aria-label="地图区域">
        ${regions.map(({ id, name, entries }) => `<button type="button" data-map-region="${id}"
          aria-controls="city-map-chart-${id}" aria-pressed="${id === activeRegion}">
          <strong>${name}</strong><span>${ordinal(entries[0].index)}–${ordinal(entries.at(-1).index)}</span>
        </button>`).join('')}
      </div>` : '';
    return `
      <div class="city-map" data-city-map>
        <div class="city-map-layout">
          <figure class="city-map-figure">
            ${tabs}
            ${charts}
            <figcaption class="city-map-legend">
              <span data-status="current">当前位置</span>
              <span data-status="clear">已突破</span>
              <span data-status="ahead">待抵达</span>
            </figcaption>
          </figure>
          <section class="city-map-detail" id="city-map-detail" style="--zone:${zoneColor(active)}" aria-label="战区详情">
            <div class="city-map-overview" aria-live="polite" aria-atomic="true">
              <div class="city-map-detail-row">
                <span data-map-field="chapter">第 ${selected + 1} 关</span>
                <span data-map-field="status" data-status="${state.key}">${state.title}</span>
              </div>
              <h3 data-map-field="name">${html(active.name)}</h3>
              <span class="city-map-en" data-map-field="en">${html(active.en)}</span>
              <p class="city-map-location" data-map-field="location">${html(active.location)}</p>
              <p class="city-map-brief" data-map-field="brief">${html(active.brief)}</p>
            </div>
            <div class="city-map-detail-bottom">
              <span>第 ${html(cycle)} 周目</span>
              <span data-map-field="wave">${active.waves.length} 波守军 · 首领战</span>
            </div>
            <div class="city-map-nav" aria-label="切换战区详情">
              <button type="button" data-map-step="-1"${selected === 0 ? ' disabled' : ''}>前一区</button>
              <button type="button" data-map-step="1"${selected === levels.length - 1 ? ' disabled' : ''}>后一区</button>
            </div>
          </section>
        </div>
      </div>`;
  }

  function trace(ctx, points, closed = false) {
    ctx.beginPath();
    points.forEach(([x, y], index) => {
      if (index) ctx.lineTo(x, y);
      else ctx.moveTo(x, y);
    });
    if (closed) ctx.closePath();
  }

  function stroke(ctx, points, color, width = 1, closed = false) {
    trace(ctx, points, closed);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  function terrain(ctx, shore, color) {
    ctx.save();
    trace(ctx, shore, true);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.clip();
    const center = shore.reduce(([a, b], [x, y]) => [a + x / shore.length, b + y / shore.length], [0, 0]);
    for (const scale of [0.29, 0.39, 0.51, 0.62, 0.74, 0.83, 0.92]) {
      const points = shore.map(([x, y]) => [
        center[0] + (x - center[0]) * scale + Math.sin(y * 0.024) * 6,
        center[1] + (y - center[1]) * scale + Math.cos(x * 0.023) * 5,
      ]);
      stroke(ctx, points, '#4c8c956b', .75, true);
    }
    ctx.restore();
    stroke(ctx, shore, '#69adab86', 1.3, true);
  }

  function district(ctx, x, y, rotation, laneSize) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    for (let row = -2; row <= 2; row += 1) {
      for (let column = -3; column <= 3; column += 1) {
        const offsetX = column * laneSize;
        const offsetY = row * laneSize;
        const scale = ((row * row + column * column) % 4) / 5;
        ctx.fillStyle = (row + column) % 3 ? '#469d9f30' : '#83cab34c';
        ctx.fillRect(offsetX + 1.5, offsetY + 1.5, laneSize * (0.58 + scale * 0.3), laneSize * (0.53 + scale * 0.35));
      }
    }
    ctx.restore();
  }

  function drawRoute(ctx, region, current, reached) {
    const bends = region.id === 'stars' ? [] : region.id === 'sky' ? SKY_BENDS : BENDS;
    region.entries.slice(1).forEach(({ level, index }, offset) => {
      const prior = region.entries[offset];
      const path = [sectorPoint(prior.level, prior.index), ...(bends[offset] || []), sectorPoint(level, index)];
      const complete = index < reached;
      const frontier = index === current;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      stroke(ctx, path, '#070f1c', 6);
      ctx.setLineDash(complete || frontier ? [] : [5, 6]);
      stroke(ctx, path, frontier ? '#ff917b' : complete ? '#78edcb' : '#7da7bf', frontier ? 2.8 : 1.8);
      ctx.setLineDash([]);
    });
  }

  function drawSky(ctx) {
    for (let line = 0; line < 7; line += 1) {
      const altitude = 44 + line * 64;
      const wind = Array.from({ length: 18 }, (_, index) => [
        index * 54 - 7, altitude + Math.sin(index * 0.67 + line) * (7 + line * 1.7),
      ]);
      stroke(ctx, wind, line % 2 ? '#b8a2ed29' : '#86ced12f', 1.4);
    }
    for (const { shore, color } of SKY_ISLANDS) {
      terrain(ctx, shore.map(([x, y]) => [x + 4, y + 14]), '#10162a');
      terrain(ctx, shore, color);
    }
    for (const [x, y, rotation, size] of [
      [144, 328, -.52, 10], [286, 146, .18, 9], [496, 307, -.25, 11], [641, 125, .42, 9], [780, 278, -.36, 9],
    ]) district(ctx, x, y, rotation, size);
    ctx.setLineDash([2, 8]);
    stroke(ctx, [[27, 377], [113, 402], [215, 393], [330, 361], [390, 387]], '#78d9efa0');
    stroke(ctx, [[460, 77], [545, 66], [638, 55], [726, 60], [817, 85]], '#b8c4ff85');
    ctx.setLineDash([]);
    ctx.font = '600 15px sans-serif';
    ctx.fillStyle = '#a5cdde';
    ctx.fillText('上行航道', 40, 413);
    ctx.fillText('极昼云脊', 707, 72);
    ctx.fillText('倒悬云海', 425, 400);
    ctx.font = '700 13px monospace';
    ctx.fillStyle = '#bed6f7';
    ctx.fillText('N', 846, 28);
    stroke(ctx, [[844, 46], [851, 35], [858, 46], [851, 43], [851, 59]], '#bed6f7', 1);
  }

  function plot(canvas, region, current, reached) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = WIDTH * dpr;
    canvas.height = HEIGHT * dpr;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(dpr, dpr);
    const sky = region.id === 'sky';
    const sea = ctx.createLinearGradient(0, 0, WIDTH, HEIGHT);
    sea.addColorStop(0, sky ? '#101637' : '#070e20');
    sea.addColorStop(.58, sky ? '#173450' : '#0b1c2a');
    sea.addColorStop(1, sky ? '#262044' : '#101226');
    ctx.fillStyle = sea;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    for (let x = 24; x < WIDTH; x += 23) stroke(ctx, [[x, 0], [x, HEIGHT]], '#50677e2b', .7);
    for (let y = 20; y < HEIGHT; y += 22) stroke(ctx, [[0, y], [WIDTH, y]], '#50677e2b', .7);
    if (region.id === 'stars') {
      for (let i=0;i<240;i++) {
        ctx.fillStyle = i%5 ? '#c9c1ff61' : '#ffe8c9c9';
        ctx.fillRect((i*177.3)%WIDTH,(i*i*23.7)%HEIGHT,1+i%2,1+i%2);
      }
      for (const {level,index} of region.entries) {
        const [x,y] = sectorPoint(level,index);
        const haze = ctx.createRadialGradient(x,y,0,x,y,96);
        haze.addColorStop(0,level.color+'aa');
        haze.addColorStop(1,level.color+'00');
        ctx.fillStyle=haze;
        ctx.fillRect(x-96,y-96,192,192);
        ctx.strokeStyle=level.color+'99';
        ctx.beginPath();
        ctx.ellipse(x,y,82,30,-.5,0,Math.PI*2);
        ctx.stroke();
      }
      drawRoute(ctx,region,current,reached);
      return;
    }
    if (sky) {
      drawSky(ctx);
      drawRoute(ctx, region, current, reached);
      return;
    }

    terrain(ctx, WEST_SHORE, '#122836');
    terrain(ctx, EAST_SHORE, '#17293f');
    terrain(ctx, THRONE_SHORE, '#2c2238');
    for (const polygon of RESERVOIRS) {
      trace(ctx, polygon, true);
      ctx.fillStyle = '#0a1e2d';
      ctx.fill();
      stroke(ctx, polygon, '#6ca6aa7d', .8, true);
    }
    for (const [x, y, rotation, size] of [
      [110, 328, -.51, 13], [118, 157, -.43, 12], [222, 192, .2, 12], [380, 96, -.31, 13],
      [439, 197, .31, 14], [315, 267, -.19, 12], [514, 266, -.64, 13], [575, 226, .24, 10],
      [733, 149, -.25, 11], [803, 132, .36, 10], [757, 421, -.17, 11],
    ]) district(ctx, x, y, rotation, size);

    ctx.setLineDash([2, 11]);
    stroke(ctx, [[16, 422], [266, 429], [360, 460], [580, 447], [637, 393]], '#77b4c64d');
    stroke(ctx, [[623, 66], [605, 106], [625, 148], [616, 182]], '#77b4c64d');
    ctx.setLineDash([]);
    for (const offset of [0, 13, 27]) {
      stroke(ctx, [[619 + offset, 308], [649 + offset, 329], [711 + offset, 340], [753 + offset, 315], [815 + offset, 331]], '#62c1ca38');
    }
    stroke(ctx, [[32, 357], [91, 320], [142, 321], [183, 286], [206, 230], [219, 196], [304, 210], [372, 177], [443, 194], [485, 247], [552, 221], [603, 226]], '#67b1bc79', 1.1);
    stroke(ctx, [[92, 119], [169, 133], [205, 113], [270, 123], [363, 88], [407, 106], [455, 164]], '#67b1bc79', 1.1);
    stroke(ctx, [[666, 132], [720, 115], [753, 158], [821, 200]], '#67b1bc79', 1.1);

    ctx.font = '600 15px sans-serif';
    ctx.fillStyle = '#8eb7c6a8';
    ctx.fillText('北部工业线', 166, 63);
    ctx.fillText('临渊内海', 273, 411);
    ctx.fillText('东部外海', 660, 294);
    ctx.fillText('深海断层', 617, 368);
    ctx.font = '700 13px monospace';
    ctx.fillStyle = '#9dc6d0';
    ctx.fillText('N', 846, 28);
    stroke(ctx, [[844, 46], [851, 35], [858, 46], [851, 43], [851, 59]], '#9dc6d0', 1);

    drawRoute(ctx, region, current, reached);
  }

  function bind(container, { levels, current = 0, reached = 0 }) {
    const map = container.matches('[data-city-map]') ? container : container.querySelector('[data-city-map]');
    if (!map) return;
    const markers = [...map.querySelectorAll('[data-map-stage]')];
    const charts = [...map.querySelectorAll('[data-map-chart]')];
    const tabs = [...map.querySelectorAll('[data-map-region]')];
    const regions = mapRegions(levels);
    const detail = map.querySelector('.city-map-detail');
    const fields = Object.fromEntries([...detail.querySelectorAll('[data-map-field]')]
      .map((field) => [field.dataset.mapField, field]));
    const [previous, next] = detail.querySelectorAll('[data-map-step]');
    let selected = limit(current, levels.length);
    const visited = new Map([[regionOf(levels[selected]), selected]]);

    function select(index) {
      selected = limit(index, levels.length);
      const level = levels[selected];
      const region = regionOf(level);
      const state = record(selected, current, reached);
      visited.set(region, selected);
      for (const chart of charts) chart.hidden = chart.dataset.mapChart !== region;
      for (const tab of tabs) tab.setAttribute('aria-pressed', String(tab.dataset.mapRegion === region));
      detail.style.setProperty('--zone', zoneColor(level));
      fields.chapter.textContent = '第 ' + (selected + 1) + ' 关';
      fields.status.textContent = state.title;
      fields.status.dataset.status = state.key;
      fields.name.textContent = level.name;
      fields.en.textContent = level.en;
      fields.location.textContent = level.location;
      fields.brief.textContent = level.brief;
      fields.wave.textContent = level.waves.length + ' 波守军 · 首领战';
      for (const marker of markers) marker.setAttribute('aria-pressed', String(Number(marker.dataset.mapStage) === selected));
      previous.disabled = selected === 0;
      next.disabled = selected === levels.length - 1;
    }

    for (const tab of tabs) {
      tab.addEventListener('click', () => {
        const id = tab.dataset.mapRegion;
        const first = regions.find((region) => region.id === id).entries[0].index;
        select(visited.get(id) ?? first);
      });
    }
    for (const marker of markers) {
      marker.addEventListener('click', () => select(Number(marker.dataset.mapStage)));
      marker.addEventListener('keydown', (event) => {
        const index = Number(marker.dataset.mapStage);
        const target = { ArrowLeft: index - 1, ArrowUp: index - 1, ArrowRight: index + 1, ArrowDown: index + 1, Home: 0, End: levels.length - 1 }[event.key];
        if (target === undefined) return;
        event.preventDefault();
        select(target);
        markers.find((item) => Number(item.dataset.mapStage) === selected).focus({ preventScroll: true });
      });
    }
    previous.addEventListener('click', () => select(selected - 1));
    next.addEventListener('click', () => select(selected + 1));
    for (const chart of charts) {
      const region = regions.find((item) => item.id === chart.dataset.mapChart);
      plot(chart.querySelector('canvas'), region, current, reached);
    }
  }

  window.NeonCityMap = { render, bind };
})();
