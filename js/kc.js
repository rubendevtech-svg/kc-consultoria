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
    /* o vídeo da abertura toca uma vez só por visita; quando acaba, a abertura passa ao próximo slide */
    let tocou = false, falhou = !video;
    const daFita = () => atual === 0 && !tocou && !falhou;
    const vai = (i, foco) => {
      if (iniciado) ab.classList.add("trocou");
      atual = (i + slides.length) % slides.length;
      slides.forEach((s, k) => { s.classList.toggle("ativo", k === atual); s.setAttribute("aria-hidden", k !== atual); s.inert = k !== atual; });
      abas.forEach((a, k) => { a.setAttribute("aria-selected", k === atual); a.tabIndex = k === atual ? 0 : -1; a.style.setProperty("--p", "0%"); });
      if (foco) abas[atual].focus();
      if (video) {
        if (daFita()) { video.currentTime = 0; video.play().catch(() => { falhou = true; }); }
        else { video.pause(); if (atual === 0 && tocou) video.currentTime = Math.min(6.5, video.duration || 6.5); } /* já tocou: fica parado na cena */
      }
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
    if (video) {
      video.loop = false;
      video.addEventListener("ended", () => { tocou = true; if (atual === 0) vai(1); });
      video.addEventListener("error", () => { falhou = true; });
    }
    vai(0); iniciado = true;
    if (movimento) {
      const passo = (t) => {
        if (daFita()) { /* o vídeo segue mesmo com o mouse em cima: toca uma vez e passa */
          if (video.paused && !video.ended && !document.hidden) video.play().catch(() => { falhou = true; });
          abas[0].style.setProperty("--p", (video.duration ? Math.min(100, video.currentTime / video.duration * 100) : 0) + "%");
          inicio = t;
        } else if (!pausado && !document.hidden) {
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

  /* Sobre nós: a seção fica parada na tela e as três etapas passam conforme a rolagem.
     No computador cada etapa cabe inteira; no celular o texto da etapa sobe com a rolagem e, quando acaba, entra a próxima. */
  document.querySelectorAll("[data-frentes]").forEach((fr) => {
    const passos = [...fr.querySelectorAll(".frente-passo")], pains = [...fr.querySelectorAll(".frente-painel")];
    const palcoEl = fr.querySelector(".frentes-palco");
    const n = pains.length; let atual = -1, modo = "", seg = [], larg = 0;
    const qual = () => !movimento ? "" : innerWidth > 960 ? (innerHeight >= 660 ? "fixa" : "") : "rola";
    const marca = (i) => {
      if (i === atual) return; atual = i;
      pains.forEach((p, k) => p.classList.toggle("ativo", k === i));
      passos.forEach((b, k) => k === i ? b.setAttribute("aria-current", "step") : b.removeAttribute("aria-current"));
    };
    const mede = () => { /* celular: quanto cada texto passa da janela e quanto rolar em cada etapa */
      const palco = palcoEl.offsetHeight; let ini = 0;
      seg = pains.map((p) => {
        const jan = p.querySelector(".frente-janela"), tx = p.querySelector(".frente-texto");
        const sobra = Math.max(0, tx.scrollHeight - jan.clientHeight);
        const tam = palco * .55 + sobra * 1.35, s = { ini, tam, sobra, tx };
        ini += tam; return s;
      });
      fr.style.height = palco + ini + "px";
    };
    const progresso = () => {
      if (!modo) return;
      const r = fr.getBoundingClientRect(), palco = palcoEl.offsetHeight;
      if (modo === "fixa") {
        const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - palco)));
        passos.forEach((b, k) => b.style.setProperty("--p", Math.min(1, Math.max(0, p * n - k))));
        marca(Math.min(n - 1, Math.floor(p * n)));
        return;
      }
      const total = seg[n - 1].ini + seg[n - 1].tam, s = Math.min(total - .5, Math.max(0, -r.top));
      const k = Math.max(0, seg.findIndex((g) => s < g.ini + g.tam));
      seg.forEach((g, j) => {
        const local = j < k ? 1 : j > k ? 0 : (s - g.ini) / g.tam;
        passos[j].style.setProperty("--p", local);
        g.tx.style.setProperty("--rola", -g.sobra * Math.min(1, Math.max(0, (local - .12) / .8)) + "px");
      });
      marca(k);
    };
    const arruma = () => {
      modo = qual(); larg = innerWidth;
      fr.classList.toggle("frentes--fixa", !!modo); fr.classList.toggle("frentes--rola", modo === "rola");
      fr.style.height = ""; pains.forEach((p) => p.querySelector(".frente-texto").style.removeProperty("--rola"));
      atual = -1;
      if (!modo) { pains.forEach((p) => p.classList.add("ativo")); return; }
      if (modo === "rola") mede();
      progresso();
    };
    passos.forEach((b, k) => b.addEventListener("click", () => {
      const topo = fr.getBoundingClientRect().top + scrollY, palco = palcoEl.offsetHeight;
      const alvo = modo === "rola" ? seg[k].ini + 2 : (fr.offsetHeight - palco) * ((k + .5) / n);
      scrollTo({ top: topo + alvo, behavior: "smooth" });
    }));
    /* no celular a barra do navegador muda a altura ao rolar: só refaz a medida quando a largura muda */
    addEventListener("scroll", progresso, { passive: true });
    addEventListener("resize", () => { if (innerWidth !== larg || modo === "fixa" || qual() !== modo) arruma(); });
    arruma();
    if (document.fonts) document.fonts.ready.then(() => { if (modo === "rola") { mede(); progresso(); } });
  });

  /* Depoimentos: "Ler completo" só quando o texto foi cortado; com movimento, viram uma esteira contínua */
  document.querySelectorAll(".depoimentos").forEach((sec) => {
    const est = sec.querySelector(".depo-esteira"), faixa = sec.querySelector(".depo-faixa");
    if (movimento && est && faixa) {
      const orig = [...faixa.children];
      orig.forEach((li) => { const c = li.cloneNode(true); c.setAttribute("aria-hidden", "true"); c.querySelectorAll("button,a").forEach((b) => (b.tabIndex = -1)); faixa.appendChild(c); });
      faixa.removeAttribute("tabindex"); est.classList.add("anda");
      est.style.setProperty("--dur", orig.length * 7 + "s");
      let solta;
      est.addEventListener("touchstart", () => { est.classList.add("parada"); clearTimeout(solta); solta = setTimeout(() => est.classList.remove("parada"), 5000); }, { passive: true });
    }
    const confere = () => sec.querySelectorAll(".depo").forEach((d) => {
      const p = d.querySelector("blockquote p"), b = d.querySelector(".ler");
      if (!d.classList.contains("inteiro")) b.hidden = p.scrollHeight <= p.clientHeight + 2;
    });
    sec.addEventListener("click", (e) => {
      const b = e.target.closest(".ler"); if (!b) return;
      const d = b.closest(".depo"), a = d.classList.toggle("inteiro");
      b.textContent = a ? b.dataset.menos : b.dataset.mais; b.setAttribute("aria-expanded", a);
      est?.classList.toggle("parada", !!sec.querySelector(".depo.inteiro"));
    });
    confere(); addEventListener("resize", confere); document.fonts?.ready.then(confere);
  });

  /* Títulos das seções entram palavra por palavra */
  if (movimento) document.querySelectorAll(".revelar .titulo, .revelar.titulo").forEach((t) => {
    if (t.children.length) return;
    const palavras = t.textContent.trim().split(/\s+/);
    t.setAttribute("aria-label", t.textContent.trim());
    t.innerHTML = palavras.map((w, k) => `<span class="palavra" aria-hidden="true"><span style="--w:${k}">${w}</span></span>`).join(" ");
  });

  /* Entradas ao rolar */
  if (movimento && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("visto"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
    document.querySelectorAll(".revelar").forEach((el) => io.observe(el));
  } else document.querySelectorAll(".revelar").forEach((el) => el.classList.add("visto"));
})();
