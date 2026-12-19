/* Optional opening sequence for the dots preview link only. */
(function () {
  "use strict";
  if (location.hash !== "#dots-test" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const intro = document.getElementById("intro-screen");
  const word = intro.querySelector(".intro-wordmark");
  const layer = document.createElement("canvas");
  const ctx = layer.getContext("2d");
  if (!ctx || !word.animate) return;
  layer.setAttribute("aria-hidden", "true");
  Object.assign(layer.style, { position:"absolute", inset:"0", pointerEvents:"none", zIndex:"2" });
  intro.append(layer);
  // Let the normal CSS zoom take over once the dots have merged.
  word.animate([
    { opacity:0, transform:"none", offset:0 },
    { opacity:0, transform:"none", offset:0.81 },
    { opacity:1, transform:"none", offset:1 }
  ], {duration:2040, easing:"linear"});
  const clamp = n => Math.min(1, Math.max(0,n));
  const smooth = n => clamp(n) ** 2 * (3 - 2 * clamp(n));
  let points = [], cx, cy, unit, width, height, loaded = false;
  const start = performance.now();

  function layout() {
    width = intro.clientWidth;
    height = intro.clientHeight;
    const ratio = Math.min(2, devicePixelRatio || 1);
    layer.width = width * ratio;
    layer.height = height * ratio;
    layer.style.width = width + "px";
    layer.style.height = height + "px";
    ctx.setTransform(ratio,0,0,ratio,0,0);
    const box = word.getBoundingClientRect();
    const style = getComputedStyle(word);
    const em = parseFloat(style.fontSize);
    unit = em / 14;
    cx = box.left + box.width / 2;
    cy = box.top + box.height / 2;

    // Sample the actual letters so font swaps and small screens stay aligned.
    const mask = document.createElement("canvas");
    mask.width = Math.ceil(box.width * 2);
    mask.height = Math.ceil(box.height * 2);
    const pen = mask.getContext("2d");
    pen.scale(2,2);
    for (const part of word.children) {
      const font = getComputedStyle(part);
      const probe = document.createElement("i");
      probe.style.display = "inline-block";
      part.append(probe);
      const baseline = probe.getBoundingClientRect().top - box.top;
      probe.remove();
      const x = part.getBoundingClientRect().left - box.left + parseFloat(font.paddingLeft);
      pen.font = font.fontWeight + " " + font.fontSize + " " + font.fontFamily;
      let advance = 0;
      for (const letter of part.textContent) {
        pen.fillText(letter, x + advance, baseline);
        advance += pen.measureText(letter).width + (parseFloat(font.letterSpacing) || 0);
      }
    }
    const data = pen.getImageData(0,0,mask.width,mask.height).data;
    points = [];
    for (let row=-7;row<=7;row++) {
      for (let col=-32;col<=32;col++) {
        const x = col * unit, y = row * unit;
        const px = Math.round(box.width + 2*x), py = Math.round(box.height + 2*y);
        if (px<0 || py<0 || px>=mask.width || py>=mask.height) continue;
        if (data[4*(py*mask.width+px)+3] > 96) points.push({x,y});
      }
    }
    points.sort((a,b)=>Math.atan2(a.y,a.x)-Math.atan2(b.y,b.x));
  }

  document.fonts.ready.then(()=>{ loaded = true; });
  function frame(now) {
    const ms = now-start;
    if (ms >= 2060 || !intro.isConnected || intro.classList.contains("is-leaving")) {
      layer.remove();
      return;
    }
    if (loaded || width!==intro.clientWidth || height!==intro.clientHeight) {
      layout();
      loaded = false;
    }
    ctx.clearRect(0,0,width,height);
    const fade = 1-smooth((ms-1660)/375);
    ctx.fillStyle = "#e6f5ff";
    points.forEach(({x,y},i)=>{
      const t = i/points.length;
      const band = i%4;
      const move = smooth((ms-395-band*46-130*(1+Math.sin(6.28*t)))/865);
      const a = (t-.5)*2*Math.PI + (ms*.00135-1.65)*(1-move) + band*.045;
      const r = unit*(5.4+band*2.65)*(.6+.4*smooth(ms/450));
      const dx = cx + x*move + Math.cos(a)*r*(1-move);
      const dy = cy + y*move + Math.sin(a)*r*(1-move);
      ctx.globalAlpha = fade*smooth((ms-band*50-t*125)/220)*(.53+.47*move+.14*Math.sin(i)*(1-move));
      ctx.beginPath();
      ctx.arc(dx,dy,unit*(.28+.12*move+.34*smooth((ms-1510)/420)),0,2*Math.PI);
      ctx.fill();
    });
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
