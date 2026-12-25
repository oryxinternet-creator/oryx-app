// Assinaturas pelo app (24/12/2026) — EM TESTE: o pedido cai no painel para o atendente ativar; nada vai ao SGP nem é cobrado.
// Só iPhone e só no contrato de teste (ver App.jsx e APP_PEDIDO_TESTE no painel).
import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";

const SITE = "https://oryxinternet.com.br/assets/apps/";
const NIVEIS = [
  ["Premium", 34.9, [["Disney+ Padrão", "disney-padrao", 39.9], ["HBO Max", "hbo-max"], ["Kaspersky Plus (5 lic.)", "kaspersky-plus-5-lic"], ["Queima Diária", "queima-diaria"], ["Zenwellness", "zenwellness"], ["Smart Content", "smart-content"]]],
  ["Advanced", 14.9, [["Deezer", "deezer", 19.9], ["Sky+ Light com Globo", "sky-light-com-globo-sva"], ["HotGo", "hotgo"], ["Curta!On", "curta-on"], ["Kaspersky Standard (3 lic.)", "kaspersky-standard-3-lic"], ["Docway", "docway"], ["Kiddle Pass Padrão", "kiddle-pass-padrao"], ["O Jornalista", "o-jornalista"]]],
  ["Standard", 9.9, [["Looke", "looke"], ["Exitlag", "exitlag"], ["PlayKids+", "playkids"], ["Ubook+", "ubook"], ["Sky+ Light", "sky-light-sva"], ["Kaspersky (1 lic.)", "kaspersky-internet-security-1-lic"], ["Estuda+", "estuda"], ["Playlist", "playlist"], ["Revistaria", "revistaria"], ["Kiddle Pass", "kiddle-pass"], ["Pequenos Leitores", "pequenos-leitores"], ["Hub Vantagens", "hub-vantagens"], ["Qnutri", "qnutri"], ["Fluid", "fluid"]]],
];
const DIAS = [[3, 39.9], [7, 49.9], [15, 64.9], [30, 89.9]];
const rs = v => "R$ " + v.toFixed(2).replace(".", ",");
// cópia do que o servidor devolveu, só para a tela "Meus Apps"
const chave = c => "oryx_assin_" + (c && c.contratoId);
export const lerAssinaturas = cliente => { try { return (JSON.parse(localStorage.getItem(chave(cliente))) || []).filter(m => m.status !== "recusado" && (!m.cancelaTs || m.cancelaTs > Date.now())); } catch (e) { return []; } };
const dataBR = ts => new Date(ts).toLocaleDateString("pt-BR");
function proximoVencimento(cliente) {
  const h = new Date(), dia = Math.min(28, Math.max(1, parseInt(cliente && cliente.vencimento, 10) || 10));
  const d = new Date(h.getFullYear(), h.getMonth(), dia, 23, 59);
  if (d.getTime() <= h.getTime()) d.setMonth(d.getMonth() + 1);
  return { ts: d.getTime(), dias: Math.max(1, Math.ceil((d.getTime() - h.getTime()) / 86400000)) };
}

function Assinatura({ C, onMuda, firma }) {
  const ref = useRef(null); const risco = useRef(null);
  const pos = e => { const r = ref.current.getBoundingClientRect(), t = e.touches ? e.touches[0] : e; return [Math.max(2, Math.min(598, (t.clientX - r.left) * 600 / r.width)), Math.max(2, Math.min(198, (t.clientY - r.top) * 200 / r.height))]; };
  const ini = e => { ref.current.setPointerCapture?.(e.pointerId); risco.current = { p: pos(e), n: risco.current?.n || 0 }; };
  const move = e => { const a = risco.current; if (!a?.p) return; const x = ref.current.getContext("2d"), p = pos(e); x.lineWidth = 3; x.lineCap = "round"; x.strokeStyle = "#1a1830"; x.beginPath(); x.moveTo(...a.p); x.lineTo(...p); x.stroke(); a.n += Math.hypot(p[0] - a.p[0], p[1] - a.p[1]); a.p = p; if (a.n > 120) onMuda(true); };
  const fim = () => { if (risco.current) risco.current.p = null; if (ref.current) firma.current = ref.current.toDataURL("image/png"); };
  const limpa = () => { ref.current.getContext("2d").clearRect(0, 0, 600, 200); risco.current = null; onMuda(false); };
  return <div>
    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: C.s, marginBottom: 4 }}><span>Assine com o dedo</span><button onClick={limpa} style={{ background: "none", border: "none", color: C.s, textDecoration: "underline", fontSize: 13, fontFamily: "inherit" }}>Apagar</button></div>
    <canvas ref={ref} width={600} height={200} onPointerDown={ini} onPointerMove={move} onPointerUp={fim} onPointerCancel={fim} aria-label="Campo de assinatura" style={{ width: "100%", height: 110, background: "#fff", border: `1.5px dashed ${C.line2}`, borderRadius: 12, touchAction: "none", display: "block" }} />
  </div>;
}

export default function Assinaturas({ C, Back, goBack, cliente, api, alvo }) {
  const nova = !!alvo && alvo.cam === "nova";   // pedir uma câmera a mais
  const aba = alvo ? "camera" : "apps";   // cada área vende só o que é dela: Meus Apps = aplicativos, Câmeras = gravação
  const [cams, setCams] = useState(null);
  const [camId, setCamId] = useState(alvo ? alvo.cam : null);
  const buscaCams = () => api("/appcam/lista", { contrato: cliente.contratoId }).then(d => setCams(d.cameras || [])).catch(() => setCams(L => L || []));
  useEffect(() => { buscaCams(); }, []);
  const [meus, setMeus] = useState(() => lerAssinaturas(cliente));
  const [indo, setIndo] = useState(false);
  // o servidor é quem manda: a lista se atualiza sozinha quando o atendente ativa
  async function servidor(acao, dados = {}) {
    const r = await api("/appcam/assin", { contrato: cliente.contratoId, acao, ...dados });
    const L = r.itens || []; setMeus(L); try { localStorage.setItem(chave(cliente), JSON.stringify(L.map(({ assinatura, ...m }) => m))); } catch (e) {}
    return L;
  }
  const faz = async (acao, dados, ok) => { setIndo(true); setAviso(""); try { await servidor(acao, dados); buscaCams(); if (ok) setAviso(ok); } catch (e) { setAviso(e.message); } setIndo(false); };
  useEffect(() => { servidor("lista").catch(e => setAviso(e.message)); const t = setInterval(() => servidor("lista").catch(() => {}), 8000); return () => clearInterval(t); }, []);
  const [envio, setEnvio] = useState(null);      // passo do envio (0..2)
  const [recibo, setRecibo] = useState(null);
  const [pedindoDias, setPedindoDias] = useState(false);
  const venc = proximoVencimento(cliente);
  const firma = useRef("");
  const [pede, setPede] = useState(null);        // {id, nome, valor, detalhe}
  const [cancela, setCancela] = useState(null);
  const [ciente, setCiente] = useState(false);
  const [assinou, setAssinou] = useState(false);
  const [aviso, setAviso] = useState("");
  const tem = id => meus.some(m => m.item_id === id && m.status !== "recusado");
  const abre = item => { setCiente(false); setAssinou(false); setAviso(""); setPede(item); };
  const contrata = async () => {
    const item = pede; setPedindoDias(item.id.startsWith("dias:")); setPede(null); setAviso(""); setEnvio(0);
    const passo = setTimeout(() => setEnvio(1), 700);
    try {
      const L = await servidor("pedir", { item_id: item.id, nome: item.nome, valor: item.valor, assinatura: firma.current, cliente: cliente.nome });
      clearTimeout(passo); buscaCams(); setEnvio(2); setTimeout(() => { setEnvio(null); setRecibo(L.find(m => (m.item_id === item.id || m.item_id.startsWith(item.id + ":")) && (m.status === "aguardando" || m.status === "ativo")) || L[0]); }, 800);
    } catch (e) { clearTimeout(passo); setEnvio(null); setAviso(e.message); }
  };
  const diasDe = c => {
    const L = meus.filter(m => m.item_id.startsWith("dias:") && m.item_id.includes(`:cam${c.id}:`));
    const at = L.find(m => m.status === "ativo");
    const base = at ? +at.item_id.split("base")[1] : (c.dias || 3);
    return { base, at, atual: at ? +at.item_id.split(":")[1] : base, pedido: L.find(m => m.status === "aguardando") };
  };
  const card = { background: C.card, border: `1px solid ${C.line}`, borderRadius: 16 };
  const botao = (cheio) => ({ background: cheio ? C.y : "transparent", color: cheio ? C.navy : C.t, border: `1.5px solid ${cheio ? C.y : C.line2}`, borderRadius: 999, minHeight: 38, padding: "0 14px", fontSize: 14, fontWeight: 800, fontFamily: "inherit", cursor: "pointer", whiteSpace: "nowrap", flex: "none" });
  const linha = (item, icone, sub) => <div key={item.id} style={{ ...card, display: "flex", alignItems: "center", gap: 12, padding: 10 }}>
    {icone}
    <span style={{ flex: 1, minWidth: 0 }}><b style={{ display: "block", color: C.t, fontSize: 14, lineHeight: 1.25 }}>{item.nome}</b><span style={{ color: C.s, fontSize: 13 }}>{sub}</span></span>
    {(() => { const m = meus.find(x => x.item_id === item.id && x.status !== "recusado");
      if (!m) return <button onClick={() => abre(item)} style={botao(true)}>Contratar</button>;
      if (m.status === "aguardando") return <button disabled={indo} onClick={() => faz("desistir", { id: m.id }, "Pedido retirado. Nada será cobrado.")} style={botao(false)}>Desistir</button>;
      return m.cancelaTs ? <button disabled={indo} onClick={() => faz("desfazer", { id: m.id }, `${m.nome} continua ativo.`)} style={botao(false)}>Desfazer</button>
        : <button onClick={() => setCancela(m)} style={{ ...botao(false), color: C.r, borderColor: C.r }}>Cancelar</button>; })()}
  </div>;
  const quadro = txt => <span style={{ width: 46, height: 46, borderRadius: 12, background: `rgba(${C.yRgb},0.16)`, display: "flex", alignItems: "center", justifyContent: "center", flex: "none", fontSize: 15, fontWeight: 800, color: C.t }}>{txt}</span>;
  const folha = (filhos) => createPortal(<div style={{ fontFamily: "system-ui,-apple-system,'Segoe UI',Roboto,sans-serif", position: "fixed", inset: 0, zIndex: 9999, background: "rgba(0,0,0,.5)", display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
    <div style={{ background: C.bg, width: "100%", maxWidth: 520, maxHeight: "92%", overflowY: "auto", borderRadius: "22px 22px 0 0", padding: "20px 16px calc(20px + env(safe-area-inset-bottom))", display: "flex", flexDirection: "column", gap: 12, boxSizing: "border-box" }}>{filhos}</div></div>, document.body);

  const daArea = meus.filter(m => /^(dias|novacam):/.test(m.item_id) === (aba === "camera"));
  const esperandoNova = meus.find(m => m.item_id.startsWith("novacam:") && m.status === "aguardando");
  const contratados = daArea.length > 0 && <><h3 style={{ color: C.t, fontSize: 16, margin: "4px 0 0" }}>Contratado pelo app</h3>
      {daArea.map(m => { const [rot, cor, fundo] = m.status === "aguardando" ? [m.item_id.startsWith("novacam") ? "Aguardando instalação" : "Aguardando ativação", "#92600a", "rgba(245,194,0,.22)"] : m.status === "recusado" ? ["Não ativado", "#b91c1c", "rgba(220,38,38,.12)"] : m.cancelaTs ? ["Cancela " + dataBR(m.cancelaTs).slice(0, 5), "#c2410c", "rgba(234,88,12,.15)"] : ["Ativo", "#15803d", "rgba(22,163,74,.15)"];
        return <div key={m.id} style={{ ...card, padding: 12, display: "flex", flexDirection: "column", gap: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ flex: 1, minWidth: 0 }}><b style={{ display: "block", color: C.t, fontSize: 14 }}>{m.nome}</b><span style={{ color: C.s, fontSize: 13 }}>{m.status === "recusado" ? "Fale com o atendimento." : `+ ${rs(m.valor)} por mês · ${dataBR(m.desde)}`}</span></span>
          <span style={{ fontSize: 12, fontWeight: 800, borderRadius: 999, padding: "4px 10px", background: fundo, color: cor, flex: "none", maxWidth: 130, textAlign: "center" }}>{rot}</span></div>
        {m.status !== "recusado" && <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", flexWrap: "wrap" }}>
          <button onClick={() => setRecibo(m)} style={botao(false)}>Comprovante</button>
          {m.status === "aguardando" ? <button disabled={indo} onClick={() => faz("desistir", { id: m.id }, "Pedido retirado. Nada será cobrado.")} style={botao(false)}>Desistir</button>
            : m.cancelaTs ? <button disabled={indo} onClick={() => faz("desfazer", { id: m.id }, `${m.nome} continua ativo.`)} style={botao(true)}>Desfazer</button>
            : <button onClick={() => setCancela(m)} style={botao(false)}>Cancelar</button>}</div>}</div>; })}
      <div style={{ ...card, padding: 12, display: "flex", justifyContent: "space-between", color: C.t, fontSize: 14 }}><span>A mais na fatura, por mês</span><b>{rs(daArea.filter(m => m.status === "ativo" && !m.cancelaTs).reduce((n, m) => n + m.valor, 0))}</b></div></>;

  return <div style={{ padding: "20px 16px 24px", display: "flex", flexDirection: "column", gap: 14 }}>
    <Back onClick={goBack} />
    <h2 style={{ color: C.t, fontSize: 20, fontWeight: 800, margin: 0 }}>{nova ? "Outra câmera" : aba === "camera" ? "Dias de gravação" : "Aplicativos"}</h2>
    <div style={{ background: `rgba(${C.yRgb},0.18)`, borderRadius: 12, padding: "10px 12px", color: C.t, fontSize: 13 }}><b>Modo teste.</b> Nada é cobrado. {nova ? "O pedido chega na nossa equipe." : aba === "camera" ? "A gravação das câmeras muda de verdade." : "Os apps são ativados pela nossa equipe."}</div>
    {!alvo && contratados}
    {aviso && <p style={{ color: C.t, fontSize: 13, margin: 0 }}>{aviso}</p>}

    {aba === "apps" && NIVEIS.map(([nivel, preco, apps]) => <div key={nivel} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <h3 style={{ color: C.t, fontSize: 16, margin: "6px 0 0" }}>{nivel}</h3>
      {apps.map(([nome, img, p]) => linha({ id: "app:" + img, nome, valor: p || preco }, <img src={SITE + img + ".png"} alt="" loading="lazy" style={{ width: 46, height: 46, borderRadius: 12, objectFit: "contain", background: "#fff", border: `1px solid ${C.line}`, flex: "none" }} />, rs(p || preco) + " por mês"))}
    </div>)}

    {nova && <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {esperandoNova ? <p style={{ color: C.t, fontSize: 14, margin: 0 }}>Recebemos o seu pedido. A nossa equipe vai falar com você para marcar o dia da instalação.</p> : <>
        <b style={{ color: C.t, fontSize: 15 }}>Quantos dias de gravação você quer?</b>
        {DIAS.map(([n, v]) => <div key={n} style={{ ...card, display: "flex", alignItems: "center", gap: 12, padding: 10 }}>{quadro(n + "d")}
          <span style={{ flex: 1, minWidth: 0 }}><b style={{ display: "block", color: C.t, fontSize: 14 }}>{n} dias de gravação</b><span style={{ color: C.s, fontSize: 13 }}>{rs(v)} por mês</span></span>
          <button onClick={() => abre({ id: `novacam:${n}`, nome: `Câmera nova · ${n} dias de gravação`, valor: v })} style={botao(true)}>Escolher</button></div>)}
        <p style={{ color: C.s, fontSize: 13, margin: 0 }}>Depois do pedido, a nossa equipe fala com você para marcar a instalação.</p></>}
    </div>}

    {aba === "camera" && !nova && <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {cams === null ? <p style={{ color: C.s, fontSize: 14 }}>Carregando suas câmeras…</p> : !cams.length ? <p style={{ color: C.s, fontSize: 14 }}>Você não tem câmeras neste contrato.</p> : <>
        <b style={{ color: C.t, fontSize: 15 }}>1. Escolha a câmera</b>
        {cams.map(c => <button key={c.id} onClick={() => setCamId(c.id)} aria-pressed={c.id === camId} style={{ ...card, border: `2px solid ${c.id === camId ? C.y : C.line}`, display: "flex", justifyContent: "space-between", gap: 10, padding: "12px 14px", textAlign: "left", fontFamily: "inherit", color: C.t, fontSize: 14, fontWeight: 700 }}><span>{c.id === camId ? "● " : "○ "}{c.nome}</span><span style={{ color: C.s, fontWeight: 400, flex: "none" }}>{diasDe(c).atual} dias</span></button>)}
        {cams.filter(c => c.id === camId).map(c => { const { atual, base, pedido, at } = diasDe(c); const vai = at && at.cancelaTs ? at.para || base : null; return <div key={c.id} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <b style={{ color: C.t, fontSize: 15, marginTop: 6 }}>2. Quantos dias guardar em {c.nome}</b>
          {pedido && <p style={{ color: C.s, fontSize: 13, margin: 0 }}>Há um pedido esperando para esta câmera.</p>}
          {DIAS.filter(([d]) => d >= base).map(([d, v]) => { const mais = v - (DIAS.find(x => x[0] === base) || DIAS[0])[1];
            return <div key={d} style={{ ...card, display: "flex", alignItems: "center", gap: 12, padding: 10 }}>{quadro(d + "d")}
              <span style={{ flex: 1, minWidth: 0 }}><b style={{ display: "block", color: C.t, fontSize: 14 }}>{d} dias de gravação</b><span style={{ color: C.s, fontSize: 13 }}>{d === atual ? "o que esta câmera tem hoje" : d === vai ? "passa a valer em " + dataBR(at.cancelaTs) : d === base ? "seu plano de antes" : "+ " + rs(mais) + " por mês"}</span></span>
              {d === atual ? <span style={{ ...botao(false), display: "flex", alignItems: "center", cursor: "default", opacity: .6 }}>✓ Atual</span>
                : d < atual ? (d === vai
                  ? <button disabled={indo} onClick={() => faz("desfazer", { id: at.id }, `${c.nome} continua com ${atual} dias.`)} style={botao(false)}>Desfazer</button>
                  : <button onClick={() => setCancela({ ...at, para: d })} style={{ ...botao(false), color: C.r, borderColor: C.r }}>Voltar</button>)
                : <button disabled={!!pedido} onClick={() => abre({ id: `dias:${d}:cam${c.id}`, nome: `Gravação ${d} dias · ${c.nome}`, valor: mais, detalhe: `A gravação da câmera ${c.nome} passa de ${atual} para ${d} dias.` })} style={{ ...botao(true), opacity: pedido ? .45 : 1 }}>Contratar</button>}
            </div>; })}
          {base > 3 && <p style={{ color: C.s, fontSize: 13, margin: 0 }}>Os {base} dias fazem parte do seu contrato. Para menos que isso, fale com o atendimento.</p>}
        </div>; })}
        {!camId && <p style={{ color: C.s, fontSize: 13, margin: 0 }}>Cada câmera tem o seu plano.</p>}
      </>}
    </div>}

    {alvo && contratados}
    {meus.length > 0 && <button onClick={() => faz("zerar", {}, "Teste zerado.")} style={{ background: "none", border: "none", color: C.s, textDecoration: "underline", fontSize: 13, fontFamily: "inherit" }}>Zerar o teste</button>}
    {envio !== null && folha(<div style={{ display: "flex", flexDirection: "column", gap: 14, padding: "10px 0" }} role="status">
      <b style={{ color: C.t, fontSize: 18 }}>{pedindoDias ? "Ativando…" : "Enviando pedido…"}</b>
      {["Registrando sua assinatura", pedindoDias ? "Mudando a gravação da câmera" : "Enviando para a nossa equipe", "Gerando o protocolo"].map((x, i) => <div key={x} style={{ color: i <= envio ? C.t : C.s, fontSize: 15, opacity: i <= envio ? 1 : .5 }}>{i < envio ? "✅" : i === envio ? "⏳" : "○"} {x}</div>)}
    </div>)}
    {recibo && folha(<>
      <div style={{ textAlign: "center" }}><div style={{ fontSize: 44 }}>{recibo.status === "ativo" ? "✅" : "📨"}</div><b style={{ color: C.t, fontSize: 19 }}>{recibo.nome}</b><div style={{ color: C.s, fontSize: 14 }}>{recibo.status === "ativo" ? "Ativado" : recibo.item_id.startsWith("novacam") ? "Pedido enviado. Nossa equipe vai falar com você para marcar a instalação." : "Pedido enviado. Nossa equipe vai ativar no horário de atendimento."}</div></div>
      <div style={{ ...card, padding: 14, color: C.t, fontSize: 14, lineHeight: 1.9 }}>
        <div>Protocolo: <b>{recibo.protocolo}</b></div><div>Data: <b>{new Date(recibo.desde).toLocaleString("pt-BR")}</b></div><div>Valor: <b>{rs(recibo.valor)} por mês</b></div><div>Contrato: <b>{cliente.contratoId}</b></div>
        {recibo.assinatura && <img src={recibo.assinatura} alt="Sua assinatura" style={{ width: "100%", height: 80, objectFit: "contain", background: "#fff", borderRadius: 10, marginTop: 8 }} />}</div>
      <button onClick={() => setRecibo(null)} style={{ ...botao(true), minHeight: 50, fontSize: 16 }}>Concluir</button>
    </>)}
    {pede && folha(<>
      <b style={{ color: C.t, fontSize: 18 }}>Confirmar contratação</b>
      <div style={{ ...card, padding: 14 }}><b style={{ color: C.t, fontSize: 15 }}>{pede.nome}</b><span style={{ display: "block", color: C.t, fontSize: 22, fontWeight: 800, marginTop: 4 }}>+ {rs(pede.valor)} <small style={{ fontSize: 13, color: C.s }}>por mês</small></span>
        <span style={{ display: "block", color: C.s, fontSize: 13, marginTop: 6 }}>{pede.id.startsWith("dias:") ? "Ativa na hora." : pede.id.startsWith("novacam") ? "Nossa equipe fala com você para marcar a instalação." : "Nossa equipe ativa e o aviso aparece aqui."} <b style={{ color: C.t }}>Depois de {pede.id.startsWith("novacam") ? "instalada" : "ativado"}, o primeiro mês é cobrado inteiro, mesmo que você cancele antes.</b>{pede.detalhe ? " " + pede.detalhe : ""}</span></div>
      <label style={{ display: "flex", gap: 10, alignItems: "flex-start", color: C.t, fontSize: 14 }}><input type="checkbox" checked={ciente} onChange={e => setCiente(e.target.checked)} style={{ width: 22, height: 22, flex: "none" }} />Estou ciente de que vou pagar {rs(pede.valor)} a mais por mês e de que, depois de {pede.id.startsWith("novacam") ? "instalada a câmera" : "ativado"}, o primeiro mês é cobrado mesmo se eu cancelar. Autorizo a cobrança.</label>
      <Assinatura C={C} firma={firma} onMuda={setAssinou} />
      <button onClick={contrata} disabled={!ciente || !assinou} style={{ ...botao(true), minHeight: 50, fontSize: 16, opacity: ciente && assinou ? 1 : .45 }}>Assinar e contratar</button>
      <button onClick={() => setPede(null)} style={{ ...botao(false), minHeight: 46 }}>Voltar</button>
    </>)}
    {cancela && folha(<>
      <b style={{ color: C.t, fontSize: 18 }}>{cancela.item_id.startsWith("dias:") ? `Voltar para ${cancela.para || cancela.item_id.split("base")[1]} dias?` : `Cancelar ${cancela.nome}?`}</b>
      <p style={{ color: C.s, fontSize: 14, margin: 0 }}>O que já foi ativado é cobrado: <b style={{ color: C.t }}>o mês de {rs(cancela.valor)} continua na sua fatura.</b> Você usa até {dataBR(Math.max(venc.ts, cancela.desde + 30 * 86400000))} {cancela.item_id.startsWith("dias:") ? ` e depois a câmera volta para ${cancela.para || cancela.item_id.split("base")[1]} dias. As gravações mais antigas que isso são apagadas.` : " e depois não é mais cobrado."}</p>
      <button onClick={() => { const m = cancela; setCancela(null); faz("cancelar", { id: m.id, dia: cliente.vencimento, para: m.para }, m.item_id.startsWith("dias:") ? "Redução marcada." : `Cancelamento pedido: ${m.nome}.`); }} style={{ ...botao(false), minHeight: 48, color: C.r, borderColor: C.r }}>{cancela.item_id.startsWith("dias:") ? "Sim, voltar" : "Sim, cancelar"}</button>
      <button onClick={() => setCancela(null)} style={{ ...botao(true), minHeight: 48 }}>Manter</button>
    </>)}
  </div>;
}
