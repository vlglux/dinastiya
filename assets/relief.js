// А5. Отдельные планы рельефа строим один раз при изменении размеров.
(() => {
  const canvas = document.querySelector('.tags canvas');
  const output = canvas.getContext('2d');
  if (!output) return;
  const layers = Array.from({length: 5}, () => document.createElement('canvas'));
  const accent = getComputedStyle(canvas).getPropertyValue('--accent').trim();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const links = [...document.querySelectorAll('.tags a')];
  const bell = x => Math.exp(-x * x);
  const {sin, cos} = Math;
  const clamp = x => Math.max(0, Math.min(1, x));
  let width, height, scale, traces, narrow, frame;
  let time = 0, last = 0, active = -1, start = 0;
  let paused = reduced.matches, visible = true;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'motion';
  button.innerHTML = '<svg aria-hidden="true" viewBox="0 0 20 20"><path class="pause" d="M4 2h4v16H4zM12 2h4v16h-4z"/><path class="play" d="M4 2l14 8-14 8z"/></svg>';
  document.querySelector('.hero').append(button);

  function drawRelief() {
    const rect = canvas.getBoundingClientRect();
    narrow = matchMedia('(max-width: 680px) and (orientation: portrait), (max-width: 680px) and (min-height: 511px)').matches;
    const ratio = Math.min(2, devicePixelRatio, Math.sqrt(1700000 / (rect.width * rect.height)));
    for (const layer of [canvas, ...layers]) {
      layer.width = Math.round(rect.width * ratio);
      layer.height = Math.round(rect.height * ratio);
    }
    width = canvas.width;
    height = canvas.height;
    scale = Math.max(ratio * .85, width / 1440);
    const spread = narrow ? 1.8 : 1;
    const rows = narrow ? 85 : 138;
    const cols = narrow ? 270 : 520;
    let seed = 71;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const light = output.createLinearGradient(0, 0, width, 0);
    light.addColorStop(0, '#7a8896');
    light.addColorStop(.44, '#eef5ff');
    light.addColorStop(.5, '#ffffe9');
    light.addColorStop(.57, accent);
    light.addColorStop(1, '#b4dd22');

    // Два гребня на одной поверхности, в перспективе дальние ряды короче.
    function project(u, z) {
      const x = .5 + (u - .5) * (.77 + z * .52);
      const ridge = .448 + .073 * sin(7 * z - 1.95);
      const crest = .57 + .116 * cos(5 * z + .24);
      const lift = .48 * bell((x - ridge) / .08) * bell((z - .24) / .24)
        + .51 * bell((x - crest) / .072) * bell((z - .68) / .26)
        + .35 * bell((x - .64 + z * .09) / .09) * bell((z - .2) / .28)
        + .115 * sin(35 * x - z * 6) * sin(8 * z + x * 16)
        + .035 * cos(58 * x + 9 * z);
      return {
        x: (.5 + (x - .5) * spread) * width,
        y: (.535 + z * .45 - lift) * height,
        intensity: Math.min(1, .29 + Math.max(0, lift) * 1.42)
      };
    }
    traces = [];
    let previous;
    for (let row = 0; row <= rows; row++) {
      const layer = Math.floor(row * layers.length / (rows + 1));
      const pen = layers[layer].getContext('2d');
      const z = row / rows;
      const points = Array.from({length: cols + 1}, (_, i) => project(.08 + .84 * i / cols, z));
      const edge = new Path2D();
      points.forEach(p => edge.lineTo(p.x, p.y));
      const face = new Path2D(edge);
      face.lineTo(points[cols].x, height);
      face.lineTo(points[0].x, height);
      pen.globalAlpha = .31;
      pen.fillStyle = '#080808';
      pen.fill(face);
      pen.strokeStyle = light;
      pen.lineWidth = scale * .85;
      pen.globalAlpha = row % 4 === 0 ? .74 : .16;
      pen.stroke(edge);
      if (row % 4 === 0) traces.push({points, layer});
      pen.fillStyle = light;
      for (let i = 0; i <= cols; i++) {
        const p = points[i];
        const t = i / cols;
        if (t < .53 && previous && i % 5 === 0) {
          pen.globalAlpha = p.intensity * Math.min(1, (.53 - t) * 14);
          pen.beginPath();
          pen.moveTo(previous[i].x, previous[i].y);
          pen.lineTo(p.x, p.y);
          pen.stroke();
          if (row % 4 === 0) {
            const size = scale * (random() < .08 ? 4 : 1.8);
            pen.globalAlpha = Math.min(1, pen.globalAlpha * 1.6);
            pen.fillRect(p.x - size / 2, p.y - size / 2, size, size);
          }
        }
        if (t < .41 || random() > (t - .41) * 10) continue;
        const size = scale * (.55 + 1.5 * random());
        pen.globalAlpha = p.intensity * (.65 + random() * .35);
        pen.fillRect(p.x, p.y, size, size);
        if (random() < .16) {
          pen.globalAlpha = random();
          const spark = size * (random() < .06 ? 2.1 : 1);
          pen.fillRect(p.x + random() * 12 * scale, p.y - random() ** 3 * height * .21, spark, spark);
        }
      }
      previous = points;
    }
    for (const layer of layers) mask(layer.getContext('2d'));
    paint();
    sync();
  }

  function mask(pen) {
    pen.globalAlpha = 1;
    pen.globalCompositeOperation = 'destination-in';
    function fade(gradient, stops) {
      for (const [at, alpha] of stops) gradient.addColorStop(at, 'rgba(0,0,0,' + alpha + ')');
      pen.fillStyle = gradient;
      pen.fillRect(0, 0, width, height);
    }
    fade(pen.createLinearGradient(0, 0, width, 0), narrow
      ? [[0,.2],[.2,1],[.8,1],[1,.2]]
      : [[0,0],[.19,.06],[.28,.18],[.37,1],[.64,1],[.76,.15],[.87,.03],[1,0]]);
    fade(pen.createLinearGradient(0, 0, 0, height), [[0,0],[.045,1],[.68,1],[.98,0]]);

  }

  // Фигурки и цифры рисуются первыми, поэтому гребни закрывают их естественно.
  function backdrop() {
    output.save();
    const unit = Math.min(scale * (narrow ? .78 : 1), height / 174);
    output.font = '500 ' + 13 * unit + 'px monospace';
    output.fillStyle = '#d9e7f4';
    const columns = narrow ? 4 : 6;
    for (let i = 0; i < columns; i++) {
      const x = width * (narrow ? .06 + .065*i : .261 + .021*i);
      const phase = (time * (.083 + i*.006) + .39*i + .12) % 1;
      const y = phase * height * .72;
      for (let j = 0; j < 4; j++) {
        const pos = y - j * 16 * unit;
        if (pos <= 0) continue;
        output.globalAlpha = (.54 - j*.12) * clamp(pos / (30*unit)) * clamp((.57-pos/height)*5);
        output.fillText((i+j+Math.floor(phase*6))%3 === 0 ? '1' : '0', x, pos);
      }
    }
    for (let lane=0; lane<2; lane++) {
      const track = p => {
        const x = (narrow ? .99 : .747) - p * (narrow ? .405 : .186);
        const y = .44 - .28*p - .13*sin(Math.PI*p) + lane*.113;
        return [width*x,height*y];
      };
      const [right] = track(0), [left] = track(1);
      const light = output.createLinearGradient(left,0,right,0);
      light.addColorStop(0,accent+'00');
      light.addColorStop(.5,accent+'73');
      light.addColorStop(1,accent+'00');
      output.strokeStyle = light;
      output.lineWidth = unit;
      output.globalAlpha = .64;
      output.beginPath();
      for(let i=0; i<=60; i++) output.lineTo(...track(i/60));
      output.stroke();
      const count = narrow ? 3 : 5;
      for (let i=0; i<count; i++) {
        const p = (time*(.087+lane*.019) + (i+.32+lane*.47)/count + .035*cos(i*4))%1;
        const opacity = clamp(p*10) * clamp((1-p)*7) * (lane ? .58 : .83);
        runner(...track(p), unit*(.94+.1*cos(i*2)-p*.32), time*(8.4+i*.31)+i*2, opacity);
      }
    }
    output.restore();
  }

  function runner(x,y,size,phase,opacity) {
    output.save();
    output.translate(x,y);
    output.scale(size,size);
    output.lineCap = output.lineJoin = 'round';
    const swing = sin(phase);
    const hip = -10 - Math.abs(swing)*1.45;
    const limb = (points,weight,color) => {
      output.strokeStyle = color;
      output.lineWidth = weight;
      output.beginPath();
      for (const point of points) output.lineTo(...point);
      output.stroke();
    };
    output.globalAlpha = opacity;
    output.fillStyle = '#f6ffc2';
    output.beginPath();
    output.arc(-3,hip-10,2.25,0,Math.PI*2);
    output.fill();
    limb([[0,hip],[-2,hip-6]],4,'#f6ffc2');
    for (const side of [-1,1]) {
      const k = swing * side;
      const lift = Math.max(0,cos(phase)*side);
      const color = side > 0 ? '#f6ffc2' : '#b4c668';
      limb([[0,hip],[k*4-2,hip+5-Math.max(0,-k)*3],[k*6+lift*5,-lift*6]],2.1,color);
      limb([[-2,hip-6],[-2-k*4,hip-3],[-5-k*5,hip-4-k*3]],1.75,color);
    }
    output.restore();
  }

  function position(layer) {
    const phase = time*.83 + layer*.65;
    const amplitude = .75;
    const shear = amplitude * .04 * height / width * sin(phase);
    const dy = amplitude * height * (.016*sin(time*.92) + .009*cos(phase));
    output.setTransform(1,shear,0,1,amplitude*scale*2*sin(phase*.72),dy - shear*width/2);
  }

  function paint() {
    output.resetTransform();
    output.clearRect(0,0,width,height);
    backdrop();
    layers.forEach((layer,i) => {
      position(i);
      output.drawImage(layer,0,0);
    });
    if (active >= 0) highlight();
    output.resetTransform();
  }

  function highlight() {
    const progress = paused ? 1 : Math.min(1,(time-start)/1.55);
    const pulse = width * (.5 + (active<3 ? 1 : -1)*(progress-.5)*.88);
    const center = Math.round((.21 + active%3*.23)*traces.length);
    for (let k=-2;k<=2;k++) {
      const {points,layer} = traces[center+k];
      position(layer);
      output.beginPath();
      for (const p of points) {
        if (p.x > width*.27 && p.x < width*.73) output.lineTo(p.x,p.y);
      }
      if (k===0) {
        const light = output.createLinearGradient(width*.27,0,width*.73,0);
        light.addColorStop(0,accent+'00');
        light.addColorStop(.16,accent);
        light.addColorStop(.84,accent);
        light.addColorStop(1,accent+'00');
        output.lineWidth = scale*1.8;
        output.strokeStyle = light;
        output.stroke();
      }
      if (progress < 1) {
        const shine = output.createLinearGradient(pulse-width*.12,0,pulse+width*.12,0);
        shine.addColorStop(0,'#ffffff00');
        shine.addColorStop(.5,'#ffffffed');
        shine.addColorStop(1,'#ffffff00');
        output.strokeStyle = shine;
        output.lineWidth = scale*(1.4-Math.abs(k)*.3);
        output.stroke();
      }
    }
  }

  function tick(now) {
    if (now-last>=32) {
      time += Math.min(.085,(now-last)/1000);
      last = now;
      paint();
    }
    frame = requestAnimationFrame(tick);
  }

  function sync() {
    cancelAnimationFrame(frame);
    button.dataset.paused = String(paused);
    button.title = paused ? 'Включить анимацию' : 'Приостановить анимацию';
    button.setAttribute('aria-label',button.title);
    if (width && visible && !paused && !document.hidden) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }
  for (const link of links) {
    for (const event of ['pointerenter','pointerleave','focus','blur']) {
      link.addEventListener(event, () => {
        active = links.findIndex(a => a.matches(':hover,:focus-visible'));
        start = time;
        if (width) paint();
      });
    }
  }
  button.addEventListener('click',()=>{ paused = !paused; sync(); });
  reduced.addEventListener('change',()=>{ paused = reduced.matches; sync(); });
  document.addEventListener('visibilitychange',sync);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();}).observe(canvas);
  new ResizeObserver(drawRelief).observe(canvas);
})();
