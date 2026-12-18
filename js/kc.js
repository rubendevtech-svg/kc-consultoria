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

  /* Sobre nós: três frentes em abas; troca sozinha enquanto ninguém mexe, para no clique, no mouse e no foco */
  document.querySelectorAll("[data-frentes]").forEach((fr) => {
    const abas = [...fr.querySelectorAll(".frente-aba")], pains = [...fr.querySelectorAll(".frente-painel")];
    const TEMPO = 9000; let atual = 0, t0 = performance.now(), parado = !movimento, pausa = false, visivel = false;
    const vai = (i, foco) => {
      atual = (i + abas.length) % abas.length;
      abas.forEach((a, k) => { a.setAttribute("aria-selected", k === atual); a.tabIndex = k === atual ? 0 : -1; a.style.setProperty("--p", 0); });
      pains.forEach((p, k) => p.classList.toggle("ativo", k === atual));
      if (foco) abas[atual].focus();
      t0 = performance.now();
    };
    abas.forEach((a, k) => {
      a.addEventListener("click", () => { parado = true; vai(k); abas[k].style.setProperty("--p", 1); });
      a.addEventListener("keydown", (e) => { if (e.key === "ArrowDown" || e.key === "ArrowRight") { e.preventDefault(); parado = true; vai(atual + 1, true); } if (e.key === "ArrowUp" || e.key === "ArrowLeft") { e.preventDefault(); parado = true; vai(atual - 1, true); } });
    });
    fr.addEventListener("mouseenter", () => { pausa = true; }); fr.addEventListener("mouseleave", () => { pausa = false; t0 = performance.now() - TEMPO * (parseFloat(abas[atual].style.getPropertyValue("--p")) || 0); });
    fr.addEventListener("focusin", () => { pausa = true; }); fr.addEventListener("focusout", () => { pausa = false; });
    if ("IntersectionObserver" in window) new IntersectionObserver((es) => es.forEach((e) => { visivel = e.isIntersecting; if (visivel) t0 = performance.now() - TEMPO * (parseFloat(abas[atual].style.getPropertyValue("--p")) || 0); }), { threshold: .35 }).observe(fr);
    const quadro = (t) => {
      if (!parado && !pausa && visivel && getComputedStyle(fr.querySelector(".frentes-lista")).display !== "none") {
        const p = Math.min(1, (t - t0) / TEMPO); abas[atual].style.setProperty("--p", p);
        if (p >= 1) vai(atual + 1);
      }
      requestAnimationFrame(quadro);
    };
    vai(0); requestAnimationFrame(quadro);
  });

  /* Depoimentos: setas e "Ler completo" só quando o texto foi cortado */
  document.querySelectorAll(".depoimentos").forEach((sec) => {
    const faixa = sec.querySelector(".depo-faixa"), ant = sec.querySelector(".depo-ant"), prox = sec.querySelector(".depo-prox");
    const passo = () => (faixa.querySelector(".depo")?.getBoundingClientRect().width || 300) + 22;
    const fim = () => faixa.scrollLeft + faixa.clientWidth >= faixa.scrollWidth - 4;
    ant?.addEventListener("click", () => faixa.scrollLeft < 4 ? faixa.scrollTo({ left: faixa.scrollWidth, behavior: "smooth" }) : faixa.scrollBy({ left: -passo(), behavior: "smooth" }));
    prox?.addEventListener("click", () => fim() ? faixa.scrollTo({ left: 0, behavior: "smooth" }) : faixa.scrollBy({ left: passo(), behavior: "smooth" }));
    const confere = () => sec.querySelectorAll(".depo").forEach((d) => {
      const p = d.querySelector("blockquote p"), b = d.querySelector(".ler");
      if (!d.classList.contains("inteiro")) b.hidden = p.scrollHeight <= p.clientHeight + 2;
    });
    sec.querySelectorAll(".ler").forEach((b) => b.addEventListener("click", () => {
      const d = b.closest(".depo"), a = d.classList.toggle("inteiro");
      b.textContent = a ? b.dataset.menos : b.dataset.mais; b.setAttribute("aria-expanded", a);
    }));
    confere(); addEventListener("resize", confere); document.fonts?.ready.then(confere);

    const cards = [...faixa.querySelectorAll(".depo")], pontos = sec.querySelector(".depo-pontos");
    const porTela = () => Math.max(1, Math.round(faixa.clientWidth / passo()));
    const paradas = () => Math.max(1, cards.length - porTela() + 1);
    let botoes = [];
    const montaPontos = () => {
      if (!pontos) return; pontos.innerHTML = "";
      botoes = Array.from({ length: paradas() }, (_, i) => { const b = document.createElement("button"); b.type = "button"; b.tabIndex = -1; b.addEventListener("click", () => { faixa.scrollTo({ left: i * passo(), behavior: "smooth" }); t0 = performance.now(); }); pontos.appendChild(b); return b; });
      marca();
    };
    const indice = () => Math.min(paradas() - 1, Math.round(faixa.scrollLeft / passo()));
    const marca = () => botoes.forEach((b, i) => { b.setAttribute("aria-current", i === indice()); if (i !== indice()) b.style.setProperty("--p", 0); });
    faixa.addEventListener("scroll", marca, { passive: true }); addEventListener("resize", montaPontos); montaPontos();
    const TEMPO = 6000; let t0 = performance.now(), pausa = false, visivel = false;
    ["mouseenter", "focusin", "touchstart"].forEach((ev) => sec.addEventListener(ev, () => { pausa = true; }, { passive: true }));
    ["mouseleave", "focusout"].forEach((ev) => sec.addEventListener(ev, () => { pausa = false; t0 = performance.now(); }));
    sec.addEventListener("touchend", () => setTimeout(() => { pausa = false; t0 = performance.now(); }, 4000), { passive: true });
    [ant, prox].forEach((b) => b?.addEventListener("click", () => { t0 = performance.now(); }));
    if ("IntersectionObserver" in window) new IntersectionObserver((es) => es.forEach((e) => { visivel = e.isIntersecting; t0 = performance.now(); }), { threshold: .3 }).observe(faixa);
    const anda = (t) => {
      if (movimento && !pausa && visivel && !sec.querySelector(".depo.inteiro")) {
        const p = Math.min(1, (t - t0) / TEMPO); botoes[indice()]?.style.setProperty("--p", p);
        if (p >= 1) { const i = indice() + 1; faixa.scrollTo({ left: i >= paradas() ? 0 : i * passo(), behavior: "smooth" }); t0 = t; }
      }
      requestAnimationFrame(anda);
    };
    requestAnimationFrame(anda);
  });

  /* Entradas ao rolar */
  if (movimento && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("visto"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
    document.querySelectorAll(".revelar").forEach((el) => io.observe(el));
  } else document.querySelectorAll(".revelar").forEach((el) => el.classList.add("visto"));
})();
