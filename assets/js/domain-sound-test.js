/* Sound preview only. */
(function () {
  if (["#original-zoom", "#dots-test", "#logo-test"].includes(location.hash) || !Element.prototype.animate) return;
  const screen = document.getElementById("intro-screen");
  if (!screen) return;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const extensions = ["dev","org","com","net","com.my","io","co","tech","xyz","net.my","app","me","cloud","ai","org.my","site","asia","dev","com","com.my","my","io","net","app"];
  const last = extensions.indexOf("my");
  const node = (parent, text, styles) => {
    const span = document.createElement("span");
    span.textContent = text;
    Object.assign(span.style, styles);
    parent.append(span);
    return span;
  };
  const stage = document.createElement("div");
  stage.setAttribute("aria-hidden","true");
  Object.assign(stage.style, {
    position:"absolute", inset:"0", display:"grid", placeItems:"center", zIndex:"2",
    fontFamily:"Inter, sans-serif", fontWeight:"800", fontSize:"min(11.2vw, 12vh, 106px)",
    lineHeight:"1.24", letterSpacing:"-.065em", color:"#f5faff"
  });
  const logo = node(stage,"",{display:"flex",alignItems:"center",whiteSpace:"nowrap"});
  node(logo,"D-Doss",{textShadow:"0 0 .32em #bce5ff38"});
  const slot = node(logo,"",{position:"relative",width:"3.95em",height:"1.24em"});
  const rows = extensions.map(ext => node(slot,"."+ext,{
    position:"absolute",top:"0",left:"0",color:ext==="my"?"#a9e2ff":"#f5faff",
    transformOrigin:"left center", opacity:"0"
  }));
  // Run the domain timer independently of the shorter standard intro.
  screen.id = "domain-preview";
  screen.setAttribute("aria-label","D-Doss.my");
  screen.replaceChildren(stage);
  const caption = document.createElement("div");
  caption.className = "intro-caption";
  caption.innerHTML = "COMPUTER SYSTEMS <i>·</i> NETWORKING <i>·</i> TECHNOLOGY";
  Object.assign(caption.style, {
    position:"absolute", top:"calc(50% + min(10vw, 11vh, 94px))",
    animation:"none", opacity:"0", transform:"none", fontWeight:"500", textAlign:"center"
  });
  screen.append(caption);
  const audio = new Audio("/assets/audio/soft-ticks.mp3");
  audio.preload = "auto";
  const retry = document.createElement("button");
  retry.type = "button";
  retry.textContent = "Replay with sound";
  Object.assign(retry.style, {
    position:"fixed", bottom:"max(25px,env(safe-area-inset-bottom))", left:"50%",
    transform:"translateX(-50%)", zIndex:"100001", borderRadius:"32px", cursor:"pointer",
    padding:"14px 24px", font:"600 15px Inter, sans-serif", whiteSpace:"nowrap",
    border:"1px solid #84afc2", background:"#102331", color:"white"
  });
  let start, timer, animation, run = 0;
  function finish() {
    screen.remove();
    audio.pause();
  }
  function begin() {
    const token = ++run;
    clearTimeout(timer);
    cancelAnimationFrame(animation);
    retry.remove();
    if (!screen.isConnected) document.body.prepend(screen);
    screen.classList.remove("is-leaving");
    screen.getAnimations({subtree:true}).forEach(a=>a.cancel());
    caption.style.opacity = "0";
    start = performance.now();
    audio.currentTime = 0;
    audio.play().then(()=>{
      if (run === token) start = performance.now() - audio.currentTime*1000;
    }).catch(()=>{
      if (run === token) document.body.append(retry);
    });
    if (reduced) {
      rows[last].style.opacity = "1";
      center();
      caption.style.opacity = "1";
      timer = setTimeout(finish,5300);
      return;
    }
    animation = requestAnimationFrame(frame);
  }
  retry.addEventListener("click",begin);
  // A tap anywhere on the intro can restart the full track if autoplay failed.
  screen.addEventListener("click", () => {
    if (retry.isConnected && audio.paused) begin();
  });
  function center() {
    logo.style.transform = "translateX(" + (slot.offsetWidth - rows[last].offsetWidth)/2 + "px)";
  }
  const ease = t => t*t*(3-2*t);
  const bound = t => Math.max(0,Math.min(1,t));
  // Travel quickly through the middle, easing down over the last few names.
  const stops = [[0,2],[380,2],[880,4],[2390,16],[2930,18],[3450,19],[4030,20]];
  function position(ms) {
    if (ms >= 4030) return last;
    let j = 1;
    while (ms > stops[j][0]) j++;
    const [a,x] = stops[j-1], [b,y] = stops[j];
    const t = bound((ms-a)/(b-a));
    const speed = [0,0,.007,.006,.0024,.002,0];
    return x+(y-x)*ease(t)+(b-a)*t*(1-t)*((1-t)*speed[j-1]-t*speed[j]);
  }
  function frame(now) {
    if (!screen.isConnected) return;
    const ms = Math.max(0,now-start);
    const index = position(ms);
    const settle = ease(bound((ms-4010)/470));
    const shift = (slot.offsetWidth-rows[last].offsetWidth)*.5*settle;
    logo.style.transform = "translateX("+shift+"px)";
    rows.forEach((row,i)=>{
      const d = i-index, dist = Math.abs(d);
      if (dist>2.8) { row.style.opacity="0"; return; }
      const focus = 1-ease(bound(dist));
      const strength = .38*Math.pow(1-dist/2.8,1.2)+.62*focus;
      row.style.opacity = i===last ? strength : strength*(1-settle);
      row.style.transform = "translateY("+(d*100)+"%) scale("+(.81+.19*focus)+")";
    });
    if (ms<4480) { animation = requestAnimationFrame(frame); return; }
    caption.animate([{opacity:0,transform:"translateY(9px)"},{opacity:1,transform:"none"}],
      {duration:480,easing:"ease-out",fill:"forwards"});
    timer = setTimeout(zoom,1350);
  }
  function zoom() {
    center();
    caption.animate([{opacity:1},{opacity:0}],{duration:210,fill:"forwards"});
    screen.classList.add("is-leaving");
    stage.animate([{transform:"scale(1)"},{transform:"scale(7)"}],
      {duration:1030,easing:"cubic-bezier(.65,0,.25,1)",fill:"forwards"});
    timer = setTimeout(finish,1080);
  }
  begin();
})();
