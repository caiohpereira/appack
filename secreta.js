{
  // A chave vem depois do # no link. O navegador nunca envia essa parte ao servidor.
  const recado = document.getElementById("recado");
  const b64 = t => Uint8Array.from(atob(t.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
  const ler = () => { const [k, v] = location.hash.slice(1).split("/"); return { k: /^[\w-]{22}$/.test(k) ? k : "", v: v || "" }; };
  const guarda = k => { try { localStorage.setItem("appack-chave", k); } catch {} };
  const guardada = () => { try { return localStorage.getItem("appack-chave") || ""; } catch { return ""; } };
  const abre = async (arq, k) => {
    const r = await fetch(arq, { cache: arq === "loja.bin" ? "no-cache" : "default" });
    if (!r.ok) throw new Error("rede");
    const d = new Uint8Array(await r.arrayBuffer());
    const c = await crypto.subtle.importKey("raw", b64(k), "AES-GCM", false, ["decrypt"]);
    return crypto.subtle.decrypt({ name: "AES-GCM", iv: d.slice(0, 12) }, c, d.slice(12));
  };
  let chave = ler().k || guardada();
  const mostra = () => {
    const { k, v } = ler();
    if (k && k !== chave) return location.reload();
    const alvo = document.getElementById("v-" + v) || document.getElementById("v-inicio");
    for (const m of document.querySelectorAll("main")) m.hidden = m !== alvo;
    const app = alvo.id === "v-inicio" ? "" : "/" + alvo.id.slice(2);
    document.querySelector("[data-compartilhar]").dataset.compartilhar = location.pathname + "#" + chave + app;
    scrollTo(0, 0);
  };
  const inicia = async () => {
    if (!chave) { recado.textContent = "Esta loja é só para convidados. Abra pelo link completo que você recebeu."; return; }
    try {
      const html = new TextDecoder().decode(await abre("loja.bin", chave));
      guarda(chave);
      if (!ler().k) history.replaceState(null, "", "#" + chave);
      document.body.innerHTML = html;
      mostra();
      addEventListener("hashchange", mostra);
    } catch (e) {
      recado.textContent = e.message === "rede" || e instanceof TypeError
        ? "Não consegui carregar. Confira a internet e abra o link de novo."
        : "Este link não vale mais ou está incompleto. Peça um novo para quem te convidou.";
    }
  };
  addEventListener("click", async e => {
    const a = e.target.closest("a[href^='#']"), b = e.target.closest("[data-apk]");
    if (a) { e.preventDefault(); const v = a.getAttribute("href").slice(1); location.hash = chave + (v === "inicio" ? "" : "/" + v); }
    if (b && !b.disabled) {
      const t = b.textContent; b.disabled = true; b.textContent = "Baixando…";
      try {
        const u = URL.createObjectURL(new Blob([await abre(b.dataset.apk, chave)], { type: "application/vnd.android.package-archive" }));
        const l = Object.assign(document.createElement("a"), { href: u, download: b.dataset.nome });
        document.body.append(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000);
        b.textContent = "Baixado";
      } catch { b.textContent = "Não baixou, tente de novo"; }
      setTimeout(() => { b.disabled = false; b.textContent = t; }, 3000);
    }
  });
  inicia();
}
