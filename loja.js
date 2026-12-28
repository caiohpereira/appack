{
  // Aviso para quem abre fora do Android
  if (!/Android/i.test(navigator.userAgent)) document.documentElement.classList.add("nao-android");
  const diz = (b, t) => { const a = b.dataset.t ||= b.textContent; b.textContent = t; setTimeout(() => b.textContent = a, 2200); };
  let som;
  addEventListener("click", async e => {
    const c = e.target.closest("[data-compartilhar]"), s = e.target.closest("[data-som]");
    if (c) {
      const url = new URL(c.dataset.compartilhar || ".", location.href).href;
      if (navigator.share) {
        try { return await navigator.share({ title: c.dataset.titulo, url }); }
        catch (x) { if (x.name === "AbortError") return; }
      }
      try { await navigator.clipboard.writeText(url); diz(c, "Link copiado"); }
      catch { diz(c, "Copie o link do navegador"); }
    }
    if (s) { som?.pause(); som = new Audio(s.dataset.som); som.play().catch(() => diz(s, "Não consegui tocar")); }
  });
}
