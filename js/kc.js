/* KC Consultoria em Gestão · v8. Sem dependências.
   Movimento ligado por padrão (demonstração); ?movimento=0 no endereço desliga carrossel automático, faixa e entradas. */
(() => {
  const raiz = document.documentElement;
  const movimento = !/[?&]movimento=0/.test(location.search);
  if (movimento) raiz.classList.add("movimento");
  window.__kcOk = true;

  /* Topo: fica azul ao rolar */
  const topo = document.querySelector(".topo");
  if (topo && !topo.classList.contains("topo--solido")) {
    const marca = () => topo.classList.toggle("rolou", scrollY > 40);
    marca(); addEventListener("scroll", marca, { passive: true });
  }

  /* Submenu "Sobre nós": abre no hover (CSS), no foco e no clique/toque */
  document.querySelectorAll(".menu-grupo").forEach((g) => {
    const b = g.querySelector("button");
    b.addEventListener("click", () => { const a = !g.classList.contains("aberto"); g.classList.toggle("aberto", a); b.setAttribute("aria-expanded", a); });
    document.addEventListener("click", (e) => { if (!g.contains(e.target)) { g.classList.remove("aberto"); b.setAttribute("aria-expanded", "false"); } });
    g.addEventListener("keydown", (e) => { if (e.key === "Escape") { g.classList.remove("aberto"); b.setAttribute("aria-expanded", "false"); b.focus(); } });
    g.querySelectorAll(".submenu a").forEach((a) => a.addEventListener("click", () => { g.classList.remove("aberto"); b.setAttribute("aria-expanded", "false"); a.blur(); }));
  });

  /* Menu do celular */
  const mb = document.querySelector(".menu-botao"), mm = document.getElementById("menu-movel");
  if (mb && mm) {
    const fecha = () => { mb.setAttribute("aria-expanded", "false"); mm.hidden = true; document.body.style.overflow = ""; };
    mb.addEventListener("click", () => { const a = mm.hidden; mm.hidden = !a; mb.setAttribute("aria-expanded", a); document.body.style.overflow = a ? "hidden" : ""; });
    mm.querySelectorAll("a").forEach((a) => a.addEventListener("click", fecha));
    addEventListener("keydown", (e) => { if (e.key === "Escape" && !mm.hidden) { fecha(); mb.focus(); } });
  }

  /* WhatsApp com mensagem pronta */
  document.querySelectorAll("[data-whats]").forEach((a) => { a.href = "https://wa.me/5511915208337?text=" + encodeURIComponent(a.dataset.whats); });

  /* Carrossel de abertura: 5 slides, abas com progresso, setas, teclado e arrasto */
  const ab = document.querySelector(".abertura");
  if (ab) {
    const slides = [...ab.querySelectorAll(".slide")], abas = [...ab.querySelectorAll(".aba")];
    let iniciado = false;
    const TEMPO = 7500; let atual = 0, inicio = performance.now(), pausado = false, decorrido = 0;
    const video = ab.querySelector("video");
    const vai = (i, foco) => {
      if (iniciado) ab.classList.add("trocou");
      atual = (i + slides.length) % slides.length;
      slides.forEach((s, k) => { s.classList.toggle("ativo", k === atual); s.setAttribute("aria-hidden", k !== atual); s.inert = k !== atual; });
      abas.forEach((a, k) => { a.setAttribute("aria-selected", k === atual); a.tabIndex = k === atual ? 0 : -1; a.style.setProperty("--p", "0%"); });
      if (foco) abas[atual].focus();
      if (video) { if (atual === 0) { video.play().catch(() => {}); } }
      inicio = performance.now(); decorrido = 0;
    };
    abas.forEach((a, k) => {
      a.addEventListener("click", () => vai(k));
      a.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight") { e.preventDefault(); vai(atual + 1, true); }
        if (e.key === "ArrowLeft") { e.preventDefault(); vai(atual - 1, true); }
      });
    });
    ab.querySelector(".anterior")?.addEventListener("click", () => vai(atual - 1));
    ab.querySelector(".proximo")?.addEventListener("click", () => vai(atual + 1));
    ab.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") pausado = true; });
    ab.addEventListener("pointerleave", () => { pausado = false; inicio = performance.now() - decorrido; });
    ab.addEventListener("focusin", () => { pausado = true; });
    ab.addEventListener("focusout", () => { pausado = false; inicio = performance.now() - decorrido; });
    let x0 = null;
    ab.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    ab.addEventListener("touchend", (e) => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) vai(atual + (dx < 0 ? 1 : -1)); x0 = null; });
    vai(0); iniciado = true;
    if (movimento) {
      const passo = (t) => {
        if (!pausado && !document.hidden) {
          decorrido = t - inicio;
          abas[atual].style.setProperty("--p", Math.min(100, decorrido / TEMPO * 100) + "%");
          if (decorrido >= TEMPO) vai(atual + 1);
        } else inicio = t - decorrido;
        requestAnimationFrame(passo);
      };
      requestAnimationFrame(passo);
    } else abas.forEach((a) => a.style.setProperty("--p", "100%"));
    /* links do rodapé e do menu para um serviço abrem o slide dele */
    const abreHash = () => { const s = slides.findIndex((s) => "#" + s.id === location.hash); if (s >= 0) { vai(s); scrollTo({ top: 0, behavior: "smooth" }); } };
    addEventListener("hashchange", abreHash); abreHash();
  }

  /* Faixa de logos (abaixo de 1280 px): anda sozinha e aceita arrasto com impulso */
  document.querySelectorAll(".esteira").forEach((est) => {
    const ul = est.querySelector("ul"); ul.innerHTML += ul.innerHTML;
    ul.querySelectorAll("li").forEach((li, i) => { if (i >= ul.children.length / 2) li.setAttribute("aria-hidden", "true"); });
    let x = 0, v = 0, pegando = false, ultX = 0, ultT = 0; const vel = movimento ? 0.45 : 0;
    const meio = () => ul.scrollWidth / 2;
    const quadro = () => {
      if (!pegando) { v *= 0.94; x -= vel + v; }
      const m = meio(); if (m > 0) { if (x <= -m) x += m; if (x > 0) x -= m; }
      ul.style.transform = `translate3d(${x}px,0,0)`;
      if (est.offsetParent !== null || pegando) requestAnimationFrame(quadro); else setTimeout(() => requestAnimationFrame(quadro), 400);
    };
    est.addEventListener("pointerdown", (e) => { pegando = true; est.classList.add("pegando"); est.setPointerCapture(e.pointerId); ultX = e.clientX; ultT = performance.now(); v = 0; });
    est.addEventListener("pointermove", (e) => { if (!pegando) return; const dx = e.clientX - ultX, t = performance.now(); x += dx; v = -dx / Math.max(1, t - ultT) * 16; ultX = e.clientX; ultT = t; });
    const solta = () => { pegando = false; est.classList.remove("pegando"); };
    est.addEventListener("pointerup", solta); est.addEventListener("pointercancel", solta);
    requestAnimationFrame(quadro);
  });

  /* Depoimentos: setas e "Ler completo" só quando o texto foi cortado */
  document.querySelectorAll(".depoimentos").forEach((sec) => {
    const faixa = sec.querySelector(".depo-faixa"), ant = sec.querySelector(".depo-ant"), prox = sec.querySelector(".depo-prox");
    const passo = () => (faixa.querySelector(".depo")?.getBoundingClientRect().width || 300) + 22;
    ant?.addEventListener("click", () => faixa.scrollBy({ left: -passo(), behavior: "smooth" }));
    prox?.addEventListener("click", () => faixa.scrollBy({ left: passo(), behavior: "smooth" }));
    const estado = () => { if (!ant) return; ant.disabled = faixa.scrollLeft < 4; prox.disabled = faixa.scrollLeft + faixa.clientWidth >= faixa.scrollWidth - 4; };
    faixa.addEventListener("scroll", estado, { passive: true }); addEventListener("resize", estado); estado();
    const confere = () => sec.querySelectorAll(".depo").forEach((d) => {
      const p = d.querySelector("blockquote p"), b = d.querySelector(".ler");
      if (!d.classList.contains("inteiro")) b.hidden = p.scrollHeight <= p.clientHeight + 2;
    });
    sec.querySelectorAll(".ler").forEach((b) => b.addEventListener("click", () => {
      const d = b.closest(".depo"), a = d.classList.toggle("inteiro");
      b.textContent = a ? b.dataset.menos : b.dataset.mais; b.setAttribute("aria-expanded", a);
    }));
    confere(); addEventListener("resize", confere); document.fonts?.ready.then(confere);
  });

  /* Entradas ao rolar */
  if (movimento && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("visto"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
    document.querySelectorAll(".revelar").forEach((el) => io.observe(el));
  } else document.querySelectorAll(".revelar").forEach((el) => el.classList.add("visto"));
})();
