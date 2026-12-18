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

  /* Sobre nós: no computador a seção fica parada na tela e as três etapas trocam conforme a rolagem.
     No celular o texto rola normal e as etapas ficam presas no topo, marcando onde a pessoa está. */
  document.querySelectorAll("[data-frentes]").forEach((fr) => {
    const passos = [...fr.querySelectorAll(".frente-passo")], pains = [...fr.querySelectorAll(".frente-painel")];
    const palcoEl = fr.querySelector(".frentes-palco"), topoEl = fr.querySelector(".frentes-topo");
    const n = pains.length; let atual = -1, modo = "";
    const qual = () => !movimento ? "" : innerWidth > 960 ? (innerHeight >= 660 ? "fixa" : "") : "guia";
    const marca = (i) => {
      if (i === atual) return; atual = i;
      if (modo === "fixa") pains.forEach((p, k) => p.classList.toggle("ativo", k === i));
      passos.forEach((b, k) => k === i ? b.setAttribute("aria-current", "step") : b.removeAttribute("aria-current"));
    };
    const progresso = () => {
      if (!modo) return;
      if (modo === "fixa") {
        const r = fr.getBoundingClientRect(), palco = palcoEl.offsetHeight;
        const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - palco)));
        passos.forEach((b, k) => b.style.setProperty("--p", Math.min(1, Math.max(0, p * n - k))));
        marca(Math.min(n - 1, Math.floor(p * n)));
        return;
      }
      /* guia: a linha de leitura fica logo abaixo das etapas presas no topo */
      const linha = Math.max(topoEl.getBoundingClientRect().bottom + 40, innerHeight * .45); /* a etapa muda quando a próxima já ocupa a metade de cima da tela */
      let k = 0;
      pains.forEach((p, j) => {
        const r = p.getBoundingClientRect();
        const local = Math.min(1, Math.max(0, (linha - r.top) / Math.max(1, r.height)));
        passos[j].style.setProperty("--p", local);
        if (r.top <= linha) k = j;
      });
      marca(k);
    };
    const arruma = () => {
      modo = qual(); atual = -1;
      fr.classList.toggle("frentes--fixa", modo === "fixa"); fr.classList.toggle("frentes--guia", modo === "guia");
      if (modo !== "fixa") pains.forEach((p) => p.classList.add("ativo"));
      progresso();
    };
    passos.forEach((b, k) => b.addEventListener("click", () => {
      if (modo === "guia") { pains[k].scrollIntoView({ behavior: "smooth", block: "start" }); return; }
      const topo = fr.getBoundingClientRect().top + scrollY, palco = palcoEl.offsetHeight;
      scrollTo({ top: topo + (fr.offsetHeight - palco) * ((k + .5) / n), behavior: "smooth" });
    }));
    addEventListener("scroll", progresso, { passive: true });
    let larg = innerWidth;
    addEventListener("resize", () => { if (innerWidth !== larg || qual() !== modo || modo === "fixa") { larg = innerWidth; arruma(); } });
    arruma();
  });

  /* Depoimentos: "Ler completo" só quando o texto foi cortado; com movimento, viram uma esteira contínua */
  document.querySelectorAll(".depoimentos").forEach((sec) => {
    const est = sec.querySelector(".depo-esteira"), faixa = sec.querySelector(".depo-faixa");
    const setas = [...sec.querySelectorAll(".depo-seta")];
    const passo = () => (faixa.firstElementChild?.offsetWidth || 360) + 22;
    if (movimento && est && faixa) {
      const orig = [...faixa.children];
      orig.forEach((li) => { const c = li.cloneNode(true); c.setAttribute("aria-hidden", "true"); c.querySelectorAll("button,a").forEach((b) => (b.tabIndex = -1)); faixa.appendChild(c); });
      faixa.removeAttribute("tabindex"); est.classList.add("anda");
      /* posição controlada aqui: anda sozinha devagar, para com o mouse em cima, e aceita arrastar e setas */
      let x = 0, alvo = null, volta = 0, emCima = false, arr = null, moveu = false, ult = performance.now();
      const VEL = 32, meio = () => faixa.scrollWidth / 2;
      const quadro = (t) => {
        const dt = Math.min(.05, (t - ult) / 1000); ult = t;
        if (!arr) {
          if (alvo !== null) { x += (alvo - x) * Math.min(1, dt * 9); if (Math.abs(alvo - x) < .5) { x = alvo; alvo = null; volta = t + 3500; } }
          else if (!emCima && t > volta && !est.classList.contains("parada") && !document.hidden) x -= VEL * dt;
        }
        const m = meio();
        if (m > 0) { while (x <= -m) { x += m; if (alvo !== null) alvo += m; if (arr) arr.x0 += m; } while (x > 0) { x -= m; if (alvo !== null) alvo -= m; if (arr) arr.x0 -= m; } }
        faixa.style.transform = `translate3d(${x}px,0,0)`;
        requestAnimationFrame(quadro);
      };
      requestAnimationFrame(quadro);
      est.addEventListener("mouseenter", () => { emCima = true; });
      est.addEventListener("mouseleave", () => { emCima = false; });
      est.addEventListener("dragstart", (e) => e.preventDefault());
      est.addEventListener("pointerdown", (e) => {
        if (e.button > 0 || e.target.closest(".ler")) return;
        arr = { id: e.pointerId, x0: x, ini: e.clientX, ux: e.clientX, ut: e.timeStamp, v: 0 }; moveu = false; alvo = null;
      });
      est.addEventListener("pointermove", (e) => {
        if (!arr || e.pointerId !== arr.id) return;
        const dx = e.clientX - arr.ini;
        if (!moveu && Math.abs(dx) > 6) { moveu = true; est.classList.add("arrastando"); try { est.setPointerCapture(e.pointerId); } catch (_) {} }
        if (moveu) { const dt = Math.max(1, e.timeStamp - arr.ut); arr.v = (e.clientX - arr.ux) / dt; arr.ux = e.clientX; arr.ut = e.timeStamp; x = arr.x0 + dx; }
      });
      const solta = (e) => {
        if (!arr || e.pointerId !== arr.id) return;
        if (moveu) { alvo = x + Math.max(-1.5, Math.min(1.5, arr.v)) * 260; volta = performance.now() + 3500; }
        arr = null; est.classList.remove("arrastando");
      };
      est.addEventListener("pointerup", solta); est.addEventListener("pointercancel", solta);
      est.addEventListener("click", (e) => { if (moveu) { e.preventDefault(); e.stopPropagation(); moveu = false; } }, true);
      setas.forEach((b) => b.addEventListener("click", () => { alvo = (alvo ?? x) - Number(b.dataset.dir) * passo(); }));
    } else if (est) {
      setas.forEach((b) => b.addEventListener("click", () => est.scrollBy({ left: Number(b.dataset.dir) * passo(), behavior: "smooth" })));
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
