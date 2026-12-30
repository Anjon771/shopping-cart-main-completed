// All the movement on the page. Everything still works with animations turned off.
{
  const $ = (id) => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = $("hero"), top = document.querySelector(".top"), make = $("make");
  const clamp = (n) => Math.min(1, Math.max(0, n)), part = (p, a, b) => clamp((p - a) / (b - a));

  // Things that rise into view
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: 0.15 });
  const watch = () => document.querySelectorAll(".rise,.item,.word").forEach((el) => {
    if (el.classList.contains("item")) el.style.setProperty("--n", [...el.parentNode.children].indexOf(el) % 3);
    seen.observe(el);
  });
  document.addEventListener("listed", watch); watch();

  const steps = [...document.querySelectorAll("#steps li")]; let step = -1;
  // The tiles slide one after the other until the picture is whole, then the last tile drops in
  const ti = [...document.querySelectorAll(".ti")], S0 = [1, 5, 2, 4, 3, 8, 6, 7, 0], MV = [[4, 3, 0], [3, 4, 3], [1, 5, 4], [5, 8, 5], [7, 7, 8], [6, 6, 7], [3, 3, 6], [4, 0, 3], [0, 1, 0], [1, 4, 1], [4, 3, 4], [3, 6, 3], [6, 7, 6], [7, 8, 7]], XY = (n) => [27 + (n % 3) * 182, 27 + Math.floor(n / 3) * 182];
  function scene(p) {
    const k = part(p, 0.05, 0.83) * MV.length, at = S0.map(XY);
    MV.forEach(([t, a, b], i) => { const q = part(k, i + 0.15, i + 0.85), A = XY(a), Z = XY(b); if (q > 0) at[t] = [A[0] + (Z[0] - A[0]) * q, A[1] + (Z[1] - A[1]) * q]; });
    ti.forEach((g, i) => { if (i < 8) g.setAttribute("transform", `translate(${at[i][0]} ${at[i][1]})`); });
    const l = part(p, 0.84, 0.92), Z = XY(8); ti[8].setAttribute("transform", `translate(${Z[0] + (1 - l) * 60} ${Z[1] - (1 - l) * 90}) rotate(${(1 - l) * 24} 91 91) scale(${1 + (1 - l) * 0.15})`); ti[8].style.opacity = Math.min(1, l * 4);
    $("done9").style.opacity = Math.sin(part(p, 0.915, 0.97) * Math.PI) * 0.3;
  }
  const AT = [0, 0.27, 0.54, 0.84]; // where each step starts, from 0 to 1
  function play(p) {
    scene(p);
    const n = AT.filter((a) => p >= a).length - 1;
    if (n !== step) { step = n; steps.forEach((s, i) => s.classList.toggle("on", i === n)); make.dataset.step = n; }
  }
  function scrolled() {
    if (!still) hero.style.setProperty("--p", clamp(scrollY / (hero.offsetHeight - innerHeight > 9 ? hero.offsetHeight - innerHeight : innerHeight)).toFixed(3));
    top.classList.toggle("solid", scrollY > hero.offsetHeight - 80);
    const r = make.getBoundingClientRect(); play(clamp(-r.top / (r.height - innerHeight)));
  }
  addEventListener("scroll", scrolled, { passive: true }); addEventListener("resize", scrolled); scrolled();

  // Small things follow the pointer a little
  if (!still) hero.addEventListener("pointermove", (e) => {
    hero.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
    hero.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
  });

  // The product flies to the order
  document.addEventListener("added", ({ detail: img }) => {
    const open = $("open");
    open.classList.remove("bump"); void open.offsetWidth; open.classList.add("bump");
    if (still || !img) return;
    const a = img.getBoundingClientRect(), b = open.getBoundingClientRect(), f = img.cloneNode();
    f.className = "fly"; f.removeAttribute("loading");
    f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(f);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    f.animate([{ transform: "none" }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 120}px) rotate(180deg) scale(.7)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) rotate(360deg) scale(.1)`, opacity: 0.4 }], { duration: 750, easing: "ease-in-out" }).onfinish = () => f.remove();
  });
}
