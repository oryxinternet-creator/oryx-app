// Tela "Contratos": tudo o que o cliente tem contratado, só para ver. Os valores vêm do painel (/appcam/contrato),
// com a mesma conta da ficha de atendimento. Em teste: só iPhone e contrato 50.
import { useState, useEffect } from "react";

const rs = v => "R$ " + Number(v || 0).toFixed(2).replace(".", ",");
const GRUPOS = [["internet", "🌐 Internet"], ["vigia", "📷 Câmeras"], ["tv", "📺 TV e apps"], ["multimidia", "🎞 Multimídia"], ["telefonia", "☎️ Telefone"], ["outros", "📦 Outros"]];

// Cópia guardada no celular: a tela abre na hora e confere por trás; só muda se algo mudou.
// O prefixo é o do cache do app, então o "sair" apaga junto.
const chave = id => "oryx_cache_v1:contratos:" + id;
const ler = id => { try { return JSON.parse(localStorage.getItem(chave(id))); } catch (e) { return null; } };

export default function Contratos({ C, Back, goBack, cliente, api, goTo, mudarPlano }) {
  const id = cliente.contratoId;
  const [r, setR] = useState(() => ({ id, d: ler(id), erro: "" }));
  const carregar = () => {
    setR({ id, d: ler(id), erro: "" });
    api("/appcam/contrato", { contrato: id }).then(d => {
      try { localStorage.setItem(chave(id), JSON.stringify(d)); } catch (e) {}
      setR({ id, d, erro: "" });
    }).catch(e => setR(x => x.d ? x : { ...x, erro: e.message || "Não consegui carregar." }));  // com cópia guardada, falha na conferência não atrapalha
  };
  useEffect(() => { carregar(); }, [id]);
  const d = r.id === id ? r.d : null, erro = r.id === id ? r.erro : "";
  const card = { background: C.card, border: `1px solid ${C.line}`, borderRadius: 16, padding: 14 };
  const botao = { background: "none", border: `1px solid ${C.line}`, borderRadius: 12, minHeight: 44, color: C.t, fontSize: 14, fontWeight: 700, fontFamily: "inherit", cursor: "pointer", width: "100%", marginTop: 10 };
  const linha = { display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, color: C.t, fontSize: 14 };
  const acao = { internet: ["Quero mudar de plano", mudarPlano], vigia: ["Ver câmeras", () => goTo("cameras")], tv: ["Ver meus apps", () => goTo("apps")] };
  return <div style={{ padding: "20px 16px 24px", display: "flex", flexDirection: "column", gap: 14 }}>
    <Back onClick={goBack} />
    <h2 style={{ color: C.t, fontSize: 20, fontWeight: 800, margin: 0 }}>Contratos</h2>
    <p style={{ color: C.s, fontSize: 14, margin: "-8px 0 0" }}>Contrato #{cliente.contratoId}{d && d.status ? ` · ${d.status}` : ""}{d && d.vencimento ? ` · vence dia ${d.vencimento}` : ""}</p>
    {erro && <div style={card}><p style={{ color: C.t, fontSize: 14, margin: 0 }}>{erro}</p><button onClick={carregar} style={botao}>Tentar de novo</button></div>}
    {!d && !erro && <p style={{ color: C.s, fontSize: 14 }}>Carregando seu contrato…</p>}
    {d && <>
      <div style={{ ...card, background: `rgba(${C.yRgb},0.18)` }}>
        <span style={{ color: C.s, fontSize: 13 }}>Você paga por mês</span>
        <b style={{ display: "block", color: C.t, fontSize: 28 }}>{rs(d.total)}</b>
        {(d.isento > 0 || d.ajustes.length > 0) && <div style={{ display: "flex", flexDirection: "column", gap: 4, marginTop: 8 }}>
          <div style={linha}><span>Planos</span><span>{rs(d.planos)}</span></div>
          {d.isento > 0 && <div style={linha}><span>Desconto de {d.isento}%</span><span>− {rs(d.isento_valor)}</span></div>}
          {d.ajustes.map((a, i) => <div key={i} style={linha}><span>{a.valor < 0 ? "Desconto" : "Acréscimo"}{a.parcelas ? ` (${a.parcelas}x)` : ""}</span><span>{a.valor < 0 ? "−" : "+"} {rs(Math.abs(a.valor))}</span></div>)}
        </div>}
      </div>
      {[[true, "⏳ Aguardando", "Só passa a ser cobrado depois de instalado ou ativado."], [false, "✅ Ativado pelo app", "Modo teste: ainda não entra no valor acima."]].map(([esp, titulo, nota]) => { const L = (d.pedidos || []).filter(x => x.aguardando === esp); return L.length > 0 && <div key={titulo} style={{ ...card, border: `2px solid ${esp ? C.y : C.line}` }}>
        <b style={{ display: "block", color: C.t, fontSize: 15, marginBottom: 8 }}>{titulo}</b>
        {L.map((x, i) => <div key={i} style={{ ...linha, padding: "8px 0", borderTop: i ? `1px solid ${C.line}` : "none" }}>
          <span style={{ minWidth: 0 }}>{x.nome}{esp && <span style={{ display: "block", color: C.s, fontSize: 13 }}>{x.camera ? "Aguardando instalação" : "Aguardando ativação"}</span>}</span>
          <b style={{ whiteSpace: "nowrap" }}>+ {rs(x.valor)}</b></div>)}
        <p style={{ color: C.s, fontSize: 12, margin: "8px 0 0" }}>{nota}</p>
      </div>; })}
      {GRUPOS.map(([tipo, titulo]) => { const L = d.itens.filter(x => x.tipo === tipo); return L.length > 0 && <div key={tipo} style={card}>
        <b style={{ display: "block", color: C.t, fontSize: 15, marginBottom: 8 }}>{titulo}</b>
        {L.map((x, i) => <div key={i} style={{ ...linha, padding: "8px 0", borderTop: i ? `1px solid ${C.line}` : "none" }}>
          <span style={{ minWidth: 0 }}>{x.nome}{x.detalhe && <span style={{ display: "block", color: C.s, fontSize: 13 }}>{x.detalhe}</span>}</span>
          <b style={{ whiteSpace: "nowrap" }}>{x.cortesia ? "Cortesia" : x.preco ? rs(x.preco) : ""}</b></div>)}
        {acao[tipo] && <button onClick={acao[tipo][1]} style={botao}>{acao[tipo][0]} ›</button>}
      </div>; })}
      <button onClick={() => goTo("contrato")} style={{ ...card, color: C.t, fontSize: 14, fontWeight: 700, fontFamily: "inherit", cursor: "pointer", textAlign: "left" }}>📄 {cliente.termoAssinado ? "Meu termo de contrato" : "Assinar meu contrato"} ›</button>
      <p style={{ color: C.s, fontSize: 12, margin: 0 }}>O valor exato de cada mês é o do seu boleto.</p>
    </>}
  </div>;
}
