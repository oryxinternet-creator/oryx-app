// Assinaturas pelo app (24/12/2026) — DEMONSTRAÇÃO: nada é cobrado nem enviado ao SGP.
// Só iPhone e só no contrato de teste (ver App.jsx). Para funcionar de verdade faltam os planos no SGP e o servidor.
import { useState, useRef } from "react";

const SITE = "https://oryxinternet.com.br/assets/apps/";
const NIVEIS = [
  ["Premium", 34.9, [["Disney+ Padrão", "disney-padrao", 39.9], ["HBO Max", "hbo-max"], ["Kaspersky Plus (5 lic.)", "kaspersky-plus-5-lic"], ["Queima Diária", "queima-diaria"], ["Zenwellness", "zenwellness"], ["Smart Content", "smart-content"]]],
  ["Advanced", 14.9, [["Deezer", "deezer", 19.9], ["Sky+ Light com Globo", "sky-light-com-globo-sva"], ["HotGo", "hotgo"], ["Curta!On", "curta-on"], ["Kaspersky Standard (3 lic.)", "kaspersky-standard-3-lic"], ["Docway", "docway"], ["Kiddle Pass Padrão", "kiddle-pass-padrao"], ["O Jornalista", "o-jornalista"]]],
  ["Standard", 9.9, [["Looke", "looke"], ["Exitlag", "exitlag"], ["PlayKids+", "playkids"], ["Ubook+", "ubook"], ["Sky+ Light", "sky-light-sva"], ["Kaspersky (1 lic.)", "kaspersky-internet-security-1-lic"], ["Estuda+", "estuda"], ["Playlist", "playlist"], ["Revistaria", "revistaria"], ["Kiddle Pass", "kiddle-pass"], ["Pequenos Leitores", "pequenos-leitores"], ["Hub Vantagens", "hub-vantagens"], ["Qnutri", "qnutri"], ["Fluid", "fluid"]]],
];
const DIAS = [[3, 39.9], [7, 49.9], [15, 64.9], [30, 89.9]];
const rs = v => "R$ " + v.toFixed(2).replace(".", ",");

function Assinatura({ C, onMuda }) {
  const ref = useRef(null); const risco = useRef(null);
  const pos = e => { const r = ref.current.getBoundingClientRect(), t = e.touches ? e.touches[0] : e; return [(t.clientX - r.left) * 600 / r.width, (t.clientY - r.top) * 200 / r.height]; };
  const ini = e => { ref.current.setPointerCapture?.(e.pointerId); risco.current = { p: pos(e), n: risco.current?.n || 0 }; };
  const move = e => { const a = risco.current; if (!a?.p) return; const x = ref.current.getContext("2d"), p = pos(e); x.lineWidth = 3; x.lineCap = "round"; x.strokeStyle = "#1a1830"; x.beginPath(); x.moveTo(...a.p); x.lineTo(...p); x.stroke(); a.n += Math.hypot(p[0] - a.p[0], p[1] - a.p[1]); a.p = p; if (a.n > 120) onMuda(true); };
  const fim = () => { if (risco.current) risco.current.p = null; };
  const limpa = () => { ref.current.getContext("2d").clearRect(0, 0, 600, 200); risco.current = null; onMuda(false); };
  return <div>
    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: C.s, marginBottom: 4 }}><span>Assine com o dedo</span><button onClick={limpa} style={{ background: "none", border: "none", color: C.s, textDecoration: "underline", fontSize: 13, fontFamily: "inherit" }}>Apagar</button></div>
    <canvas ref={ref} width={600} height={200} onPointerDown={ini} onPointerMove={move} onPointerUp={fim} onPointerCancel={fim} aria-label="Campo de assinatura" style={{ width: "100%", height: 110, background: "#fff", border: `1.5px dashed ${C.line2}`, borderRadius: 12, touchAction: "none", display: "block" }} />
  </div>;
}

export default function Assinaturas({ C, Back, goBack, cliente }) {
  const [aba, setAba] = useState("apps");
  const [meus, setMeus] = useState([]);          // contratados nesta demonstração
  const [pede, setPede] = useState(null);        // {id, nome, valor, detalhe}
  const [cancela, setCancela] = useState(null);
  const [ciente, setCiente] = useState(false);
  const [assinou, setAssinou] = useState(false);
  const [aviso, setAviso] = useState("");
  const tem = id => meus.some(m => m.id === id);
  const abre = item => { setCiente(false); setAssinou(false); setAviso(""); setPede(item); };
  const contrata = () => { setMeus(L => [...L.filter(m => !(pede.grupo && m.grupo === pede.grupo)), pede]); setAviso(`Demonstração: ${pede.nome} apareceria como contratado. Nada foi cobrado.`); setPede(null); };
  const card = { background: C.card, border: `1px solid ${C.line}`, borderRadius: 16 };
  const botao = (cheio) => ({ background: cheio ? C.y : "transparent", color: cheio ? C.navy : C.t, border: `1.5px solid ${cheio ? C.y : C.line2}`, borderRadius: 999, minHeight: 38, padding: "0 14px", fontSize: 14, fontWeight: 800, fontFamily: "inherit", cursor: "pointer", whiteSpace: "nowrap", flex: "none" });
  const linha = (item, icone, sub) => <div key={item.id} style={{ ...card, display: "flex", alignItems: "center", gap: 12, padding: 10 }}>
    {icone}
    <span style={{ flex: 1, minWidth: 0 }}><b style={{ display: "block", color: C.t, fontSize: 14, lineHeight: 1.25 }}>{item.nome}</b><span style={{ color: C.s, fontSize: 13 }}>{sub}</span></span>
    {tem(item.id) ? <span style={{ ...botao(false), display: "flex", alignItems: "center", cursor: "default", opacity: .6 }}>✓ Seu</span> : <button onClick={() => abre(item)} style={botao(true)}>Contratar</button>}
  </div>;
  const quadro = txt => <span style={{ width: 46, height: 46, borderRadius: 12, background: `rgba(${C.yRgb},0.16)`, display: "flex", alignItems: "center", justifyContent: "center", flex: "none", fontSize: 15, fontWeight: 800, color: C.t }}>{txt}</span>;
  const folha = (filhos) => <div style={{ position: "fixed", inset: 0, zIndex: 9999, background: "rgba(0,0,0,.5)", display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
    <div style={{ background: C.bg, width: "100%", maxWidth: 520, maxHeight: "92%", overflowY: "auto", borderRadius: "22px 22px 0 0", padding: "20px 16px calc(20px + env(safe-area-inset-bottom))", display: "flex", flexDirection: "column", gap: 12, boxSizing: "border-box" }}>{filhos}</div></div>;

  return <div style={{ padding: "20px 16px 24px", display: "flex", flexDirection: "column", gap: 14 }}>
    <Back onClick={goBack} />
    <h2 style={{ color: C.t, fontSize: 20, fontWeight: 800, margin: 0 }}>Assinaturas</h2>
    <div style={{ background: `rgba(${C.yRgb},0.18)`, borderRadius: 12, padding: "10px 12px", color: C.t, fontSize: 13 }}><b>Demonstração.</b> Nada é cobrado nem contratado de verdade.</div>
    <div style={{ ...card, padding: 14 }}><span style={{ color: C.s, fontSize: 12 }}>Seu plano hoje</span><b style={{ display: "block", color: C.t, fontSize: 15, marginTop: 2 }}>{cliente.plano || "—"}</b><span style={{ color: C.s, fontSize: 12 }}>Para mudar o que já faz parte do contrato, fale com o atendimento.</span></div>

    {meus.length > 0 && <><h3 style={{ color: C.t, fontSize: 16, margin: "4px 0 0" }}>Contratado pelo app</h3>
      {meus.map(m => <div key={m.id} style={{ ...card, display: "flex", alignItems: "center", gap: 12, padding: 12 }}>
        <span style={{ flex: 1, minWidth: 0 }}><b style={{ display: "block", color: C.t, fontSize: 14 }}>{m.nome}</b><span style={{ color: C.s, fontSize: 13 }}>+ {rs(m.valor)} por mês</span></span>
        <button onClick={() => setCancela(m)} style={botao(false)}>Cancelar</button></div>)}</>}
    {aviso && <p style={{ color: C.t, fontSize: 13, margin: 0 }}>{aviso}</p>}

    <div style={{ position: "sticky", top: 0, zIndex: 20, background: C.bg, padding: "4px 0" }}><div style={{ display: "flex", background: C.surf2, borderRadius: 14, padding: 4, gap: 4 }}>
      {[["apps", "Apps"], ["camera", "Gravações"], ["net", "Internet"]].map(([k, n]) => <button key={k} onClick={() => setAba(k)} style={{ flex: 1, border: "none", borderRadius: 11, padding: "10px 4px", fontSize: 14, fontWeight: 700, fontFamily: "inherit", background: aba === k ? C.card : "transparent", color: aba === k ? C.t : C.s }}>{n}</button>)}
    </div></div>

    {aba === "apps" && NIVEIS.map(([nivel, preco, apps]) => <div key={nivel} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <h3 style={{ color: C.t, fontSize: 16, margin: "6px 0 0" }}>{nivel}</h3>
      {apps.map(([nome, img, p]) => linha({ id: "app:" + img, nome, valor: p || preco }, <img src={SITE + img + ".png"} alt="" loading="lazy" style={{ width: 46, height: 46, borderRadius: 12, objectFit: "contain", background: "#fff", border: `1px solid ${C.line}`, flex: "none" }} />, rs(p || preco) + " por mês"))}
    </div>)}

    {aba === "camera" && <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <p style={{ color: C.s, fontSize: 13, margin: 0 }}>Quantos dias de gravação você quer guardar, por câmera.</p>
      {DIAS.map(([d, v]) => linha({ id: "dias:" + d, grupo: "dias", nome: `Gravação de ${d} dias`, valor: v, detalhe: "Ao diminuir os dias, as gravações mais antigas são apagadas." }, quadro(d + "d"), rs(v) + " por mês"))}
    </div>}

    {aba === "net" && <div style={{ ...card, padding: 18, textAlign: "center", color: C.s, fontSize: 14 }}><b style={{ color: C.t, display: "block", marginBottom: 6 }}>Mudança de internet</b>Em breve. Por enquanto, fale com o atendimento.</div>}

    {pede && folha(<>
      <b style={{ color: C.t, fontSize: 18 }}>Confirmar contratação</b>
      <div style={{ ...card, padding: 14 }}><b style={{ color: C.t, fontSize: 15 }}>{pede.nome}</b><span style={{ display: "block", color: C.t, fontSize: 22, fontWeight: 800, marginTop: 4 }}>+ {rs(pede.valor)} <small style={{ fontSize: 13, color: C.s }}>por mês</small></span>
        <span style={{ display: "block", color: C.s, fontSize: 13, marginTop: 6 }}>Libera na hora. A cobrança entra na próxima fatura, proporcional aos dias de uso.{pede.detalhe ? " " + pede.detalhe : ""}</span></div>
      <label style={{ display: "flex", gap: 10, alignItems: "flex-start", color: C.t, fontSize: 14 }}><input type="checkbox" checked={ciente} onChange={e => setCiente(e.target.checked)} style={{ width: 22, height: 22, flex: "none" }} />Estou ciente de que minha fatura terá {rs(pede.valor)} a mais por mês e autorizo a cobrança.</label>
      <Assinatura C={C} onMuda={setAssinou} />
      <button onClick={contrata} disabled={!ciente || !assinou} style={{ ...botao(true), minHeight: 50, fontSize: 16, opacity: ciente && assinou ? 1 : .45 }}>Assinar e contratar</button>
      <button onClick={() => setPede(null)} style={{ ...botao(false), minHeight: 46 }}>Voltar</button>
    </>)}
    {cancela && folha(<>
      <b style={{ color: C.t, fontSize: 18 }}>Cancelar {cancela.nome}?</b>
      <p style={{ color: C.s, fontSize: 14, margin: 0 }}>Você continua usando até o próximo vencimento. Depois disso os {rs(cancela.valor)} saem da fatura.</p>
      <button onClick={() => { setMeus(L => L.filter(m => m.id !== cancela.id)); setAviso(`Demonstração: ${cancela.nome} seria cancelado.`); setCancela(null); }} style={{ ...botao(false), minHeight: 48, color: C.r, borderColor: C.r }}>Sim, cancelar</button>
      <button onClick={() => setCancela(null)} style={{ ...botao(true), minHeight: 48 }}>Manter</button>
    </>)}
  </div>;
}
