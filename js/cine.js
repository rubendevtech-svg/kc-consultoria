/* KC — demo v5. Sem biblioteca: rolagem lida em um único rAF, tudo por variáveis CSS. */
(() => {
  "use strict";
  const raiz = document.documentElement;
  window.__kcOk = true; raiz.classList.add("js"); /* o script carregou: vale o modo animado (ver o <head>; sem temporizador, para não desligar em aparelho lento) */
  /* Movimento: respeita a preferência do aparelho; ?movimento=1 liga e ?movimento=0 desliga (escolha do visitante). */
  const forcar = !/[?&]movimento=0/.test(location.search);
  const desliga = /[?&]movimento=0/.test(location.search);
  const pedeCalma = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (forcar) raiz.classList.add("forcar");
  const calmo = desliga || (pedeCalma && !forcar);
  if (calmo) raiz.classList.add("calmo");
  const fino = matchMedia("(pointer: fine)").matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const limita = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  /* ── WhatsApp com mensagem pronta ─────────────────────────────────────── */
  $$("a[data-whats]").forEach((a) => {
    a.href = `https://wa.me/5511915208337?text=${encodeURIComponent(a.dataset.whats)}`;
    a.target = "_blank";
    a.rel = "noopener";
  });

  /* ── Aviso e chave de animação ────────────────────────────────────────── */
  const escolha = forcar ? "movimento=1" : desliga ? "movimento=0" : "";
  if (escolha) $$('a[href*=".html"]').forEach((a) => {
    const h = a.getAttribute("href"); if (/^https?:/.test(h)) return;
    const [pag, ancora] = h.split("#");
    a.setAttribute("href", pag + "?" + escolha + (ancora ? "#" + ancora : ""));
  });
  if (pedeCalma && !forcar && !desliga) {
    const aviso = document.createElement("div");
    aviso.className = "aviso-mov"; aviso.setAttribute("role", "region"); aviso.setAttribute("aria-label", "Animações da página");
    aviso.innerHTML = '<p>Este aparelho está com as animações desligadas, então a página abriu parada.</p><a href="?movimento=1">Ligar animações</a><button type="button" aria-label="Fechar aviso">×</button>';
    $("button", aviso).addEventListener("click", () => { aviso.hidden = true; });
    document.body.appendChild(aviso);
  }
  const legal = $(".rodape-legal");
  if (legal) {
    legal.insertAdjacentHTML("beforeend", calmo
      ? '<br><a class="chave-mov" href="?movimento=1">Ligar animações</a>'
      : '<br><a class="chave-mov" href="?movimento=0">Reduzir animações</a>');
  }

  /* ── Cortina de entrada ───────────────────────────────────────────────── */
  const abrir = () => raiz.classList.add("pronto");
  if (calmo) abrir();
  else {
    const minimo = new Promise((r) => setTimeout(r, 1350));
    const heroImg = $(".hero-img");
    const imagem = new Promise((r) => {
      if (!heroImg || heroImg.complete) return r();
      heroImg.addEventListener("load", r, { once: true });
      heroImg.addEventListener("error", r, { once: true });
    });
    Promise.race([Promise.all([minimo, imagem]), new Promise((r) => setTimeout(r, 3200))]).then(abrir);
  }

  /* ── Vídeos (abertura e seções): a foto é a capa; o vídeo entra por cima só quando a seção aparece.
        "funde": ao terminar, o vídeo some devagar, volta ao início (que é a própria foto) e recomeça. ── */
  const vivos = $$("video[data-vivo]");
  if (!calmo && vivos.length && "IntersectionObserver" in window) {
    const estreito = matchMedia("(max-width: 860px)").matches;
    const prepara = (v) => {
      if (v.dataset.pronto) return;
      v.dataset.pronto = "1";
      v.src = (estreito && v.dataset.movelSrc) || v.dataset.src;
      v.addEventListener("playing", () => v.classList.add("tocando"));
      if (v.dataset.vivo === "funde") v.addEventListener("ended", () => {
        v.classList.remove("tocando");
        setTimeout(() => { v.currentTime = 0; if (v.dataset.visivel === "1") v.play().catch(() => {}); }, 1500);
      });
    };
    const ioV = new IntersectionObserver((itens) => itens.forEach((i) => {
      const v = i.target;
      v.dataset.visivel = i.isIntersecting ? "1" : "0";
      if (i.isIntersecting) { prepara(v); v.play().catch(() => {}); }
      else if (v.dataset.pronto) v.pause();
    }), { rootMargin: "15% 0px", threshold: 0.05 });
    vivos.forEach((v) => ioV.observe(v));
  }

  /* ── Menu no celular ──────────────────────────────────────────────────── */
  const botaoMenu = $(".menu-botao");
  const menuMovel = $("#menu-movel");
  if (botaoMenu && menuMovel) {
    const fecha = () => { menuMovel.hidden = true; botaoMenu.setAttribute("aria-expanded", "false"); };
    botaoMenu.addEventListener("click", () => {
      const abre = menuMovel.hidden;
      menuMovel.hidden = !abre;
      botaoMenu.setAttribute("aria-expanded", String(abre));
    });
    $$("a", menuMovel).forEach((a) => a.addEventListener("click", fecha));
    addEventListener("keydown", (e) => e.key === "Escape" && fecha());
  }

  /* ── Manifesto: uma palavra por vez ───────────────────────────────────── */
  const manifesto = $("[data-palavras]");
  let palavras = [];
  if (manifesto) {
    const texto = manifesto.textContent.trim().split(/\s+/);
    manifesto.setAttribute("aria-label", texto.join(" "));
    manifesto.innerHTML = texto.map((p) => `<span class="p" aria-hidden="true">${p}</span>`).join(" ");
    palavras = $$(".p", manifesto);
  }

  /* ── Esteiras (logos e setores): duplica o conteúdo e anda com a rolagem ─ */
  const telaLarga = matchMedia("(min-width: 1081px)");
  const esteiras = $$("[data-esteira]").map((el) => {
    const faixa = $(".esteira-faixa", el);
    const largura = faixa.scrollWidth;
    const copias = Math.max(2, Math.ceil((innerWidth * 2) / Math.max(largura, 1)) + 1);
    const original = faixa.innerHTML;
    for (let i = 1; i < copias; i++) faixa.insertAdjacentHTML("beforeend", original);
    $$("img", faixa).forEach((img) => { img.loading = "eager"; });
    /* v7: em tela larga as marcas ficam em grade (CSS), sem faixa; `grade` desliga o movimento e o arrasto lá */
    const e = { faixa, largura, copias, vel: parseFloat(el.dataset.esteira), x: 0, arrasta: false, imp: 0, grade: !!el.closest(".clientes") };
    if (el.hasAttribute("data-arrasta")) {
      /* arrastar com o mouse ou o dedo; ao soltar, a faixa segue com o impulso e volta ao ritmo */
      let px = 0;
      el.addEventListener("pointerdown", (ev) => {
        if (e.grade && telaLarga.matches) return;
        if (ev.pointerType === "mouse" && ev.button !== 0) return;
        e.arrasta = true; e.imp = 0; px = ev.clientX; el.classList.add("pegou");
        try { el.setPointerCapture(ev.pointerId); } catch (_) {}
      });
      el.addEventListener("pointermove", (ev) => { if (!e.arrasta) return; const d = ev.clientX - px; px = ev.clientX; e.x += d; e.imp = d; });
      const larga = () => { e.arrasta = false; el.classList.remove("pegou"); };
      el.addEventListener("pointerup", larga); el.addEventListener("pointercancel", larga);
      el.addEventListener("dragstart", (ev) => ev.preventDefault());
    }
    return e;
  });
  const remede = () => esteiras.forEach((e) => { e.largura = e.faixa.scrollWidth / e.copias; });
  addEventListener("load", remede);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(remede);

  /* ── Revelar ao entrar na tela ────────────────────────────────────────── */
  const alvos = $$(".revelar, .socio, .fio, .frente, .passagem-quadro");
  if (calmo || !("IntersectionObserver" in window)) alvos.forEach((el) => el.classList.add("visto"));
  else {
    const io = new IntersectionObserver((itens) => {
      itens.filter((i) => i.isIntersecting).forEach((i, n) => {
        i.target.style.setProperty("--ordem", n);
        i.target.classList.add("visto");
        io.unobserve(i.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    alvos.forEach((el) => io.observe(el));
  }

  /* ── Contadores ───────────────────────────────────────────────────────── */
  const contas = $$("[data-conta]");
  if (!calmo && "IntersectionObserver" in window) {
    const ioC = new IntersectionObserver((itens) => {
      itens.filter((i) => i.isIntersecting).forEach((i) => {
        /* v7: cada algarismo rola numa coluna própria até parar no valor (o número em si não muda: vem do HTML) */
        const el = i.target; const fim = String(el.dataset.conta);
        ioC.unobserve(el);
        el.innerHTML = `<span class="so-leitor">${fim}</span>` + [...fim].map((d, n) => {
          const seq = "0123456789" + "0123456789".slice(0, +d + 1);
          return `<span class="rola" aria-hidden="true"><span class="rola-fita" style="--n:${seq.length - 1};--i:${n}">${[...seq].map((c) => `<span>${c}</span>`).join("")}</span></span>`;
        }).join("");
        requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add("rolou")));
      });
    }, { threshold: 0.6 });
    contas.forEach((el) => ioC.observe(el));
  }

  /* ── Luz que segue o cursor nos cartões ───────────────────────────────── */
  if (fino) {
    $$(".foco, .botao").forEach((el) => el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - r.left}px`);
      el.style.setProperty("--my", `${e.clientY - r.top}px`);
    }));
    /* v7: nos cartões das frentes a imagem acompanha o ponteiro de leve (o texto fica parado, para não perder nitidez) */
    if (!calmo) $$(".frente-cartao").forEach((c) => {
      const img = $(".frente-midia img", c); if (!img) return;
      c.addEventListener("pointermove", (e) => {
        const r = c.getBoundingClientRect();
        img.style.setProperty("--hx", `${(((e.clientX - r.left) / r.width - 0.5) * -14).toFixed(1)}px`);
        img.style.setProperty("--hy", `${(((e.clientY - r.top) / r.height - 0.5) * -10).toFixed(1)}px`);
      });
      c.addEventListener("pointerleave", () => { img.style.setProperty("--hx", "0px"); img.style.setProperty("--hy", "0px"); });
    });
    /* botões com leve atração */
    if (!calmo) $$(".botao").forEach((b) => {
      b.addEventListener("pointermove", (e) => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px, ${(e.clientY - r.top - r.height / 2) * 0.28}px)`;
      });
      b.addEventListener("pointerleave", () => { b.style.transform = ""; });
    });
  }

  /* ── Depoimentos: a faixa anda sozinha. Passar o cursor pausa; clicar ou tocar num depoimento segura
        a faixa nele até o próximo clique. Dá para arrastar. Sem movimento, fica a rolagem comum. ── */
  const trilhoVoz = $(".vozes-trilho");
  let vozes = null;
  if (trilhoVoz && !calmo) {
    const faixa = $(".vozes-faixa", trilhoVoz);
    const dica = $(".vozes-dica");
    const dicaTxt = dica && $("span", dica);
    const textoAnda = fino ? "Passe o cursor para pausar · clique num depoimento para ler com calma" : "Toque num depoimento para pausar e ler";
    const textoPara = fino ? "Pausado · clique de novo para continuar" : "Pausado · toque de novo para continuar";
    if (dicaTxt) dicaTxt.textContent = textoAnda;
    trilhoVoz.classList.add("anda");
    const original = faixa.innerHTML;
    const um = faixa.scrollWidth;
    const copias = Math.max(2, Math.ceil((innerWidth * 2) / Math.max(um, 1)) + 1);
    for (let n = 1; n < copias; n++) faixa.insertAdjacentHTML("beforeend", original);
    [...faixa.children].slice(faixa.children.length / copias).forEach((c) => c.setAttribute("aria-hidden", "true"));
    vozes = { faixa, copias, periodo: um, x: 0, v: 0, ritmo: 0.55, sobre: false, fixo: false, arrasta: false, teclado: false, alvo: null };
    const V = vozes;
    const mede = () => { V.periodo = faixa.scrollWidth / copias; };
    addEventListener("load", mede); addEventListener("resize", mede);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(mede);
    const solta = () => {
      V.fixo = false; V.alvo = null; trilhoVoz.classList.remove("pausado");
      $$(".voz.lendo", faixa).forEach((c) => c.classList.remove("lendo"));
      if (dica) { dica.classList.remove("pausa"); dicaTxt.textContent = textoAnda; }
    };
    const segura = (cartao) => {
      $$(".voz.lendo", faixa).forEach((c) => c.classList.remove("lendo"));
      cartao.classList.add("lendo");
      V.fixo = true; trilhoVoz.classList.add("pausado");
      const t = trilhoVoz.getBoundingClientRect(), c = cartao.getBoundingClientRect();
      V.alvo = V.x + (t.left + t.width / 2) - (c.left + c.width / 2);
      if (dica) { dica.classList.add("pausa"); dicaTxt.textContent = textoPara; }
    };
    let x0 = 0, xIni = 0, andou = 0;
    trilhoVoz.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") V.sobre = true; });
    trilhoVoz.addEventListener("pointerleave", () => { V.sobre = false; });
    trilhoVoz.addEventListener("pointerdown", (e) => {
      if (e.button) return;
      V.arrasta = true; x0 = e.clientX; xIni = V.x; andou = 0; V.alvo = null;
      trilhoVoz.setPointerCapture(e.pointerId);
    });
    trilhoVoz.addEventListener("pointermove", (e) => {
      if (!V.arrasta) return;
      const dx = e.clientX - x0; andou = Math.max(andou, Math.abs(dx));
      if (andou > 6) { V.x = xIni + dx; trilhoVoz.classList.add("arrasta"); }
    });
    const fim = (e) => {
      if (!V.arrasta) return;
      V.arrasta = false; trilhoVoz.classList.remove("arrasta");
      if (e.type !== "pointerup" || andou > 6) return;
      const el = document.elementFromPoint(e.clientX, e.clientY);
      const cartao = el && el.closest(".voz");
      if (V.fixo && (!cartao || cartao.classList.contains("lendo"))) solta();
      else if (cartao) segura(cartao);
    };
    trilhoVoz.addEventListener("pointerup", fim);
    trilhoVoz.addEventListener("pointercancel", fim);
    document.addEventListener("pointerdown", (e) => { if (V.fixo && !trilhoVoz.contains(e.target)) solta(); });
    trilhoVoz.addEventListener("focus", () => { V.teclado = trilhoVoz.matches(":focus-visible"); });
    trilhoVoz.addEventListener("blur", () => { V.teclado = false; });
    trilhoVoz.addEventListener("keydown", (e) => {
      const passo = Math.min(478, innerWidth * 0.84 + 18);
      if (e.key === "ArrowRight") { V.alvo = (V.alvo ?? V.x) - passo; e.preventDefault(); }
      else if (e.key === "ArrowLeft") { V.alvo = (V.alvo ?? V.x) + passo; e.preventDefault(); }
      else if (e.key === "Escape" && V.fixo) solta();
    });
    if ("IntersectionObserver" in window) new IntersectionObserver(([i]) => { if (!i.isIntersecting && V.fixo) solta(); }).observe(trilhoVoz);
  }

  /* ── Poeira dourada na abertura ───────────────────────────────────────── */
  const hero = $(".hero");
  const tela = $(".hero-poeira");
  let poeiraViva = false;
  if (tela && !calmo) {
    const ctx = tela.getContext("2d");
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    let w = 0, h = 0, graos = [];
    const mede = () => {
      w = tela.clientWidth; h = tela.clientHeight;
      tela.width = w * dpr; tela.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(70, (w * h) / 21000));
      graos = Array.from({ length: n }, () => novo(true));
    };
    const novo = (espalha) => {
      const fundo = Math.random();
      return { x: Math.random() * w, y: espalha ? Math.random() * h : h + 30, r: 1 + fundo * fundo * 26, vy: 0.08 + Math.random() * 0.32, vx: (Math.random() - 0.35) * 0.22, a: 0.05 + Math.random() * 0.22, f: Math.random() * 6.28, fundo };
    };
    const desenha = (t) => {
      if (!poeiraViva) return;
      ctx.clearRect(0, 0, w, h);
      for (const g of graos) {
        g.y -= g.vy; g.x += g.vx + Math.sin(t / 2600 + g.f) * 0.12;
        if (g.y < -40 || g.x < -40 || g.x > w + 40) Object.assign(g, novo(false));
        const brilho = g.a * (0.6 + 0.4 * Math.sin(t / 900 + g.f));
        const grad = ctx.createRadialGradient(g.x, g.y, 0, g.x, g.y, g.r);
        grad.addColorStop(0, `rgba(255, 214, 130, ${brilho})`);
        grad.addColorStop(g.r > 8 ? 0.7 : 0.3, `rgba(244, 179, 47, ${brilho * (g.r > 8 ? 0.55 : 0.4)})`);
        grad.addColorStop(1, "rgba(244, 179, 47, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.arc(g.x, g.y, g.r, 0, 6.2832); ctx.fill();
      }
      requestAnimationFrame(desenha);
    };
    mede();
    addEventListener("resize", mede);
    new IntersectionObserver(([i]) => {
      const antes = poeiraViva; poeiraViva = i.isIntersecting;
      if (poeiraViva && !antes) requestAnimationFrame(desenha);
    }).observe(tela);
  }

  /* ── Paralaxe do cursor na abertura ───────────────────────────────────── */
  const heroFixo = $(".hero-fixo");
  let alvoX = 0, alvoY = 0, curX = 0, curY = 0;
  if (heroFixo && fino && !calmo) {
    heroFixo.addEventListener("pointermove", (e) => {
      alvoX = (e.clientX / innerWidth - 0.5) * 2; alvoY = (e.clientY / innerHeight - 0.5) * 2;
    });
  }

  /* ── Laço de rolagem ──────────────────────────────────────────────────── */
  const topo = $(".topo");
  const barra = $(".progresso span");
  const zap = $(".zap");
  const frentes = $$(".frente");
  const paralaxes = $$("[data-paralaxe]");
  const trilho = $("[data-trilho]");
  const abres = $$("[data-abre]");
  const passos = $$(".passo");
  let yAntes = scrollY, velSuave = 0, ultimoY = -1;

  const quadro = () => {
    const y = scrollY, vh = innerHeight;
    const mudou = y !== ultimoY;
    const vel = y - yAntes; yAntes = y;
    velSuave += (vel - velSuave) * 0.12;

    /* cursor (suavizado) */
    curX += (alvoX - curX) * 0.06; curY += (alvoY - curY) * 0.06;
    if (heroFixo && y < vh * 1.8) { heroFixo.style.setProperty("--px", curX.toFixed(4)); heroFixo.style.setProperty("--py", curY.toFixed(4)); }

    /* esteiras andam sempre; aceleram e invertem com a rolagem */
    for (const e of esteiras) {
      if (e.grade && telaLarga.matches) continue;
      /* sem movimento a faixa fica parada, mas ainda obedece ao arrasto */
      if (calmo && !e.arrasta && e.imp === 0 && !e.mexeu) continue;
      if (!e.arrasta) {
        e.imp *= 0.94; if (Math.abs(e.imp) < 0.05) e.imp = 0;
        e.x += e.imp - (calmo ? 0 : e.vel * (1 + Math.min(Math.abs(velSuave), 60) * 0.12) * (velSuave < -0.5 ? -1 : 1));
        e.mexeu = false;
      } else e.mexeu = true;
      if (e.largura > 0) { while (e.x <= -e.largura) e.x += e.largura; while (e.x > 0) e.x -= e.largura; }
      e.faixa.style.transform = `translate3d(${e.x.toFixed(2)}px,0,0)`;
    }

    /* depoimentos: anda devagar, freia ao pausar e centraliza o depoimento escolhido */
    if (vozes) {
      const V = vozes;
      const parado = V.sobre || V.fixo || V.arrasta || V.teclado || V.alvo !== null;
      V.v += ((parado ? 0 : V.ritmo) - V.v) * 0.08;
      if (!V.arrasta) {
        if (V.alvo !== null) { V.x += (V.alvo - V.x) * 0.12; if (Math.abs(V.alvo - V.x) < 0.5 && !V.fixo && !V.teclado) V.alvo = null; }
        else V.x -= V.v;
      }
      if (V.periodo > 0) {
        while (V.x <= -V.periodo) { V.x += V.periodo; if (V.alvo !== null) V.alvo += V.periodo; }
        while (V.x > 0) { V.x -= V.periodo; if (V.alvo !== null) V.alvo -= V.periodo; }
      }
      V.faixa.style.transform = `translate3d(${V.x.toFixed(2)}px,0,0)`;
    }

    if (mudou) {
      ultimoY = y;
      const total = document.documentElement.scrollHeight - vh;
      if (barra) barra.parentElement.style.setProperty("--p", limita(y / Math.max(total, 1)).toFixed(4));
      if (topo) { topo.classList.toggle("rolou", y > 40); topo.classList.toggle("some", y > vh && vel > 4 && menuMovel.hidden); if (vel < -2) topo.classList.remove("some"); }
      if (zap) zap.classList.toggle("mostra", y > vh * 0.8);

      if (!calmo) {
        /* abertura: 0 → 1 enquanto a seção alta passa */
        if (hero) { const hp = limita(y / Math.max(hero.offsetHeight - vh * 0.5, 1)); heroFixo.style.setProperty("--hp", hp.toFixed(4)); }

        /* manifesto: palavras acendem conforme o bloco sobe */
        if (palavras.length) {
          const r = manifesto.getBoundingClientRect();
          const prog = limita((vh * 0.82 - r.top) / (r.height + vh * 0.42));
          const n = palavras.length;
          palavras.forEach((p, i) => p.style.setProperty("--o", limita(prog * (n + 6) - i).toFixed(2)));
        }

        /* pilha das frentes: o cartão de trás encolhe e escurece */
        if (innerWidth > 860) frentes.forEach((f, i) => {
          const prox = frentes[i + 1]; if (!prox) return;
          const k = limita(1 - (prox.getBoundingClientRect().top - f.getBoundingClientRect().top) / (f.offsetHeight * 0.9));
          f.firstElementChild.style.setProperty("--k", k.toFixed(3));
        });

        /* paralaxe das imagens */
        for (const img of paralaxes) {
          const r = img.parentElement.getBoundingClientRect();
          if (r.bottom < -100 || r.top > vh + 100) continue;
          const centro = (r.top + r.height / 2 - vh / 2) / vh;
          img.parentElement.style.setProperty("--y", `${(-centro * parseFloat(img.dataset.paralaxe) * r.height).toFixed(1)}px`);
        }

        /* passagem: o quadro abre até ocupar a tela inteira conforme chega ao centro */
        for (const q of abres) {
          const r = q.getBoundingClientRect();
          if (r.bottom < -100 || r.top > vh + 100) continue;
          q.style.setProperty("--e", limita((vh - r.top) / (vh * 0.5 + r.height * 0.5)).toFixed(3));
        }

        /* método: a linha dourada avança e acende cada passo */
        if (trilho && innerWidth > 860) {
          const r = trilho.getBoundingClientRect();
          const t = limita((vh * 0.78 - r.top) / (vh * 0.5));
          trilho.style.setProperty("--t", t.toFixed(3));
          passos.forEach((p, i) => p.style.setProperty("--a", limita(t * 3.2 - i).toFixed(2)));
        }
      }
    }
    requestAnimationFrame(quadro);
  };
  requestAnimationFrame(quadro);
})();
