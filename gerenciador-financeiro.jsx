import { useState, useEffect, useRef } from "react";
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

// ─── THEMES ────────────────────────────────────────────────────────────────
const THEMES = {
  dark: {
    bg:"#000000",bgCard:"#0C0C0C",bgHover:"#141414",bgSidebar:"#080808",
    border:"rgba(255,255,255,0.07)",borderAccent:"rgba(59,130,246,0.4)",
    text:"#EEF2FF",textMuted:"#444",textSub:"#777",
    accent:"#3B82F6",accentDim:"rgba(59,130,246,0.1)",
    green:"#3A9E6A",greenDim:"rgba(58,158,106,0.12)",
    red:"#E05555",redDim:"rgba(224,85,85,0.12)",
    blue:"#3B82F6",blueDim:"rgba(59,130,246,0.12)",
    shadow:"0 8px 32px rgba(0,0,0,0.7)",tooltipBg:"#0C0C0C",
  },
  white: {
    bg:"#FFFFFF",bgCard:"#F8F8F8",bgHover:"#F0F0F0",bgSidebar:"#FAFAFA",
    border:"rgba(0,0,0,0.08)",borderAccent:"rgba(37,99,235,0.4)",
    text:"#111111",textMuted:"#BBBBBB",textSub:"#666666",
    accent:"#2563EB",accentDim:"rgba(37,99,235,0.08)",
    green:"#1A7A45",greenDim:"rgba(26,122,69,0.1)",
    red:"#CC3333",redDim:"rgba(204,51,51,0.1)",
    blue:"#2563EB",blueDim:"rgba(37,99,235,0.1)",
    shadow:"0 8px 32px rgba(0,0,0,0.08)",tooltipBg:"#FFFFFF",
  }
};

// ─── UTILS ─────────────────────────────────────────────────────────────────
const fmt = v => `R$ ${Number(v).toLocaleString("pt-BR",{minimumFractionDigits:2,maximumFractionDigits:2})}`;
const fmtShort = v => v>=1000000?`R$ ${(v/1000000).toFixed(1)}M`:v>=1000?`R$ ${(v/1000).toFixed(1)}K`:`R$ ${v.toFixed(0)}`;
const today = () => new Date().toISOString().split("T")[0];
const uid = () => Date.now()+Math.random();
const CATS_IN  = ["Salário","Freelance","Investimentos","Aluguel Recebido","Outros"];
const CATS_OUT = ["Alimentação","Moradia","Transporte","Saúde","Lazer","Educação","Vestuário","Outros"];
const MESES = ["Jan","Fev","Mar","Abr","Mai","Jun","Jul","Ago","Set","Out","Nov","Dez"];
const CART_COLORS_DARK  = ["#3B82F6","#3A9E6A","#818CF8","#E05555","#9B59B6","#E8874A"];
const CART_COLORS_WHITE = ["#2563EB","#1A7A45","#4F46E5","#CC3333","#7B2FBE","#CC6622"];

// ─── SEED DATA ──────────────────────────────────────────────────────────────
const seedMovs = [
  {id:uid(),tipo:"entrada",valor:7500,cat:"Salário",desc:"Salário Março",data:"2026-03-05"},
  {id:uid(),tipo:"entrada",valor:1200,cat:"Freelance",desc:"Projeto site",data:"2026-03-03"},
  {id:uid(),tipo:"saida",valor:1800,cat:"Moradia",desc:"Aluguel",data:"2026-03-01"},
  {id:uid(),tipo:"saida",valor:650,cat:"Alimentação",desc:"Supermercado",data:"2026-03-02"},
  {id:uid(),tipo:"saida",valor:280,cat:"Transporte",desc:"Combustível",data:"2026-03-04"},
  {id:uid(),tipo:"saida",valor:199,cat:"Saúde",desc:"Plano de saúde",data:"2026-03-01"},
  {id:uid(),tipo:"entrada",valor:320,cat:"Investimentos",desc:"Dividendos FII",data:"2026-02-28"},
  {id:uid(),tipo:"saida",valor:450,cat:"Lazer",desc:"Restaurantes",data:"2026-03-06"},
  {id:uid(),tipo:"saida",valor:89,cat:"Educação",desc:"Curso online",data:"2026-03-02"},
  {id:uid(),tipo:"saida",valor:340,cat:"Vestuário",desc:"Roupas",data:"2026-02-25"},
];
const seedDividas = [
  {id:uid(),nome:"Financiamento Carro",total:48000,pago:18000,parcela:1200,vencimento:"2026-03-15",juros:1.2,cor:"#E05555"},
  {id:uid(),nome:"Empréstimo Pessoal",total:15000,pago:6000,parcela:650,vencimento:"2026-03-20",juros:2.1,cor:"#E8874A"},
  {id:uid(),nome:"Crediário Móveis",total:4800,pago:3600,parcela:400,vencimento:"2026-03-10",juros:0.8,cor:"#3B82F6"},
];
const seedAssinaturas = [
  {id:uid(),nome:"Netflix",valor:45.90,vencimento:8,categoria:"Streaming",ativa:true,cor:"#E05555"},
  {id:uid(),nome:"Spotify",valor:21.90,vencimento:15,categoria:"Streaming",ativa:true,cor:"#3A9E6A"},
  {id:uid(),nome:"Academia",valor:89.90,vencimento:5,categoria:"Saúde",ativa:true,cor:"#4A8FD4"},
  {id:uid(),nome:"Adobe CC",valor:119.99,vencimento:22,categoria:"Software",ativa:true,cor:"#3B82F6"},
  {id:uid(),nome:"iCloud",valor:12.90,vencimento:18,categoria:"Armazenamento",ativa:false,cor:"#9B59B6"},
  {id:uid(),nome:"Amazon Prime",valor:19.90,vencimento:12,categoria:"Streaming",ativa:true,cor:"#E8874A"},
];
const seedMetas = [
  {id:uid(),nome:"Reserva de Emergência",alvo:30000,atual:18500,prazo:"2026-12-31",cor:"#3A9E6A",icone:"🛡"},
  {id:uid(),nome:"Viagem Europa",alvo:15000,atual:4200,prazo:"2027-06-30",cor:"#4A8FD4",icone:"✈"},
  {id:uid(),nome:"Entrada Apartamento",alvo:80000,atual:22000,prazo:"2028-01-31",cor:"#3B82F6",icone:"🏠"},
  {id:uid(),nome:"Trocar de Carro",alvo:40000,atual:8000,prazo:"2027-03-31",cor:"#E8874A",icone:"🚗"},
];
const seedCartao = [
  {id:uid(),nome:"Nubank Roxinho",bandeira:"Visa",limite:8000,fatura:3240.50,vencimento:"2026-03-18",cor:"#9B59B6",gastos:[
    {id:uid(),desc:"iFood",valor:89.90,data:"2026-03-06",cat:"Alimentação"},
    {id:uid(),desc:"Amazon",valor:259.00,data:"2026-03-05",cat:"Compras"},
    {id:uid(),desc:"Posto Shell",valor:210.00,data:"2026-03-04",cat:"Transporte"},
    {id:uid(),desc:"Farmácia",valor:87.60,data:"2026-03-03",cat:"Saúde"},
  ]},
  {id:uid(),nome:"Itaú Platinum",bandeira:"Mastercard",limite:15000,fatura:5820.00,vencimento:"2026-03-25",cor:"#E8874A",gastos:[
    {id:uid(),desc:"Supermercado Pão de Açúcar",valor:542.00,data:"2026-03-06",cat:"Alimentação"},
    {id:uid(),desc:"Restaurante Outback",valor:320.00,data:"2026-03-05",cat:"Lazer"},
    {id:uid(),desc:"Casas Bahia",valor:1200.00,data:"2026-03-02",cat:"Eletrônicos"},
  ]},
];
const seedInvestimentos = [
  {id:uid(),nome:"Tesouro Selic 2029",tipo:"Renda Fixa",valor:25000,rentabilidade:10.5,cor:"#3A9E6A"},
  {id:uid(),nome:"CDB Banco Inter",tipo:"Renda Fixa",valor:12000,rentabilidade:12.2,cor:"#4A8FD4"},
  {id:uid(),nome:"HGLG11",tipo:"FII",valor:8500,rentabilidade:8.8,cor:"#3B82F6"},
  {id:uid(),nome:"MXRF11",tipo:"FII",valor:6000,rentabilidade:11.2,cor:"#E8874A"},
  {id:uid(),nome:"PETR4",tipo:"Ações",valor:4200,rentabilidade:22.4,cor:"#E05555"},
  {id:uid(),nome:"VALE3",tipo:"Ações",valor:3800,rentabilidade:15.1,cor:"#9B59B6"},
];
const seedPerfil = {
  nome:"Lucas Ferreira",email:"lucas@email.com",telefone:"(11) 99999-8888",
  profissao:"Desenvolvedor",salario:7500,banco:"Nubank",cpf:"•••.456.789-••",
  nascimento:"1992-07-14",avatar:"LF",meta_mensal:3000,
};
const fluxoMensal = [
  {mes:"Out",entrada:7200,saida:5800},{mes:"Nov",entrada:8100,saida:6200},
  {mes:"Dez",entrada:9500,saida:7800},{mes:"Jan",entrada:7500,saida:5600},
  {mes:"Fev",entrada:8200,saida:6100},{mes:"Mar",entrada:9020,saida:6508},
];

// ─── MICRO COMPONENTS ───────────────────────────────────────────────────────
function Tt({active,payload,label,T}){
  if(!active||!payload?.length)return null;
  return(
    <div style={{background:T.tooltipBg,border:`1px solid ${T.borderAccent}`,borderRadius:8,padding:"10px 14px",fontFamily:"'DM Mono',monospace",fontSize:11,color:T.text,boxShadow:T.shadow}}>
      <p style={{color:T.accent,marginBottom:4}}>{label}</p>
      {payload.map((p,i)=>(
        <p key={i} style={{color:p.color||T.text}}>{p.name}: {typeof p.value==="number"&&p.value>100?fmt(p.value):`${p.value}%`}</p>
      ))}
    </div>
  );
}

function Badge({text,color,bg,style={}}){
  return <span style={{fontSize:10,fontFamily:"'DM Mono',monospace",color,background:bg,padding:"2px 8px",borderRadius:4,fontWeight:600,whiteSpace:"nowrap",...style}}>{text}</span>;
}

function Modal({open,onClose,title,children,T,wide=false}){
  if(!open)return null;
  return(
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.75)",zIndex:2000,display:"flex",alignItems:"center",justifyContent:"center",backdropFilter:"blur(6px)"}} onClick={onClose}>
      <div style={{background:T.bgCard,border:`1px solid ${T.border}`,borderRadius:16,padding:32,width:wide?640:500,maxWidth:"95vw",maxHeight:"85vh",overflowY:"auto",boxShadow:T.shadow}} onClick={e=>e.stopPropagation()}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:24}}>
          <h2 style={{fontFamily:"'Playfair Display',serif",fontSize:20,color:T.text}}>{title}</h2>
          <button onClick={onClose} style={{background:"none",border:"none",color:T.textMuted,fontSize:22,cursor:"pointer",lineHeight:1}}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Inp({label,value,onChange,type="text",placeholder,T,half=false}){
  return(
    <div style={{marginBottom:14,width:half?"calc(50% - 6px)":"100%"}}>
      {label&&<label style={{display:"block",fontSize:9,color:T.textMuted,letterSpacing:2,textTransform:"uppercase",marginBottom:5}}>{label}</label>}
      <input type={type} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder}
        style={{width:"100%",background:T.bg,border:`1px solid ${T.border}`,borderRadius:8,padding:"10px 13px",color:T.text,fontFamily:"'DM Sans',sans-serif",fontSize:13,outline:"none",boxSizing:"border-box",transition:"border .2s"}}
        onFocus={e=>e.target.style.borderColor=T.accent} onBlur={e=>e.target.style.borderColor=T.border}
      />
    </div>
  );
}

function Sel({label,value,onChange,options,T,half=false}){
  return(
    <div style={{marginBottom:14,width:half?"calc(50% - 6px)":"100%"}}>
      {label&&<label style={{display:"block",fontSize:9,color:T.textMuted,letterSpacing:2,textTransform:"uppercase",marginBottom:5}}>{label}</label>}
      <select value={value} onChange={e=>onChange(e.target.value)}
        style={{width:"100%",background:T.bg,border:`1px solid ${T.border}`,borderRadius:8,padding:"10px 13px",color:T.text,fontFamily:"'DM Sans',sans-serif",fontSize:13,outline:"none",cursor:"pointer",boxSizing:"border-box"}}>
        {options.map(o=><option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );
}

function Btn({children,onClick,variant="primary",T,style={},disabled=false}){
  const ip=variant==="primary";
  return(
    <button onClick={onClick} disabled={disabled}
      style={{background:ip?T.accent:"transparent",color:ip?"#fff":T.accent,border:`1px solid ${T.accent}`,borderRadius:8,padding:"10px 20px",fontFamily:"'DM Sans',sans-serif",fontSize:13,fontWeight:600,cursor:disabled?"not-allowed":"pointer",opacity:disabled?.5:1,transition:"all .15s",...style}}>
      {children}
    </button>
  );
}

function KpiCard({label,value,delta,up,sub,T,style={}}){
  return(
    <div style={{background:T.bgCard,border:`1px solid ${T.border}`,borderRadius:12,padding:"20px 22px",transition:"all .2s",...style}}>
      <div style={{fontSize:9,color:T.textMuted,letterSpacing:2,textTransform:"uppercase",marginBottom:12}}>{label}</div>
      <div style={{fontFamily:"'Playfair Display',serif",fontSize:26,color:T.text,marginBottom:8,lineHeight:1}}>{value}</div>
      {delta&&<Badge text={delta} color={up?T.green:T.red} bg={up?T.greenDim:T.redDim}/>}
      {sub&&<div style={{fontSize:10,color:T.textMuted,marginTop:6}}>{sub}</div>}
    </div>
  );
}

// ─── TAB: VISÃO GERAL ───────────────────────────────────────────────────────
function TabVisao({T,movs,dividas,assinaturas,metas,cartao,investimentos}){
  const entradas = movs.filter(m=>m.tipo==="entrada").reduce((s,m)=>s+m.valor,0);
  const saidas   = movs.filter(m=>m.tipo==="saida").reduce((s,m)=>s+m.valor,0);
  const saldo    = entradas-saidas;
  const totalInv = investimentos.reduce((s,i)=>s+i.valor,0);
  const totalDiv = dividas.reduce((s,d)=>s+(d.total-d.pago),0);
  const totalAssin = assinaturas.filter(a=>a.ativa).reduce((s,a)=>s+a.valor,0);
  const progMetas = metas.length?Math.round(metas.reduce((s,m)=>s+(m.atual/m.alvo*100),0)/metas.length):0;

  const catData = CATS_OUT.map(cat=>{
    const v = movs.filter(m=>m.tipo==="saida"&&m.cat===cat).reduce((s,m)=>s+m.valor,0);
    return {name:cat,value:v};
  }).filter(d=>d.value>0).sort((a,b)=>b.value-a.value);

  const cc_dark  = CART_COLORS_DARK;
  const cc_white = CART_COLORS_WHITE;
  const cc = T===THEMES.dark?cc_dark:cc_white;

  return(
    <div style={{animation:"fadeIn .4s ease"}}>
      <div style={{fontSize:9,color:T.textMuted,letterSpacing:2,textTransform:"uppercase",marginBottom:4}}>Resumo de</div>
      <h2 style={{fontFamily:"'Playfair Display',serif",fontSize:26,color:T.text,marginBottom:22}}>Março 2026</h2>

      <div className="grid-4" style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:14,marginBottom:20}}>
        <KpiCard label="Saldo do Mês" value={fmtShort(saldo)} delta={saldo>=0?`+${fmt(saldo)}`:`-${fmt(Math.abs(saldo))}`} up={saldo>=0} T={T}/>
        <KpiCard label="Total Investido" value={fmtShort(totalInv)} delta="+8,4% ano" up T={T}/>
        <KpiCard label="Dívidas Restantes" value={fmtShort(totalDiv)} delta={fmt(dividas.reduce((s,d)=>s+d.parcela,0)+"/mês")} up={false} T={T}/>
        <KpiCard label="Assinaturas" value={fmt(totalAssin)} sub={`${assinaturas.filter(a=>a.ativa).length} ativas`} T={T}/>
      </div>

      <div className="grid-2" style={{display:"grid",gridTemplateColumns:"2fr 1fr",gap:16,marginBottom:16}}>
        <div style={{background:T.bgCard,border:`1px solid ${T.border}`,borderRadius:12,padding:24}}>
          <div style={{fontSize:9,color:T.textMuted,letterSpacing:2,textTransform:"uppercase",marginBottom:4}}>Histórico</div>
          <div style={{fontFamily:"'Playfair Display',serif",fontSize:18,color:T.text,marginBottom:20}}>Entradas vs Saídas</div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={fluxoMensal} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke={T.border}/>
              <XAxis dataKey="mes" tick={{fill:T.textMuted,fontSize:10,fontFamily:"DM Mono"}} axisLine={false} tickLine={false}/>
              <YAxis hide/>
              <Tooltip content={<Tt T={T}/>}/>
              <Bar dataKey="entrada" name="Entrada" fill={T.green} radius={[4,4,0,0]}/>
              <Bar dataKey="saida" name="Saída" fill={T.red} radius={[4,4,0,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div style={{background:T.bgCard,border:`1px solid ${T.border}`,borderRadius:12,padding:24}}>
          <div style={{fontSize:9,color:T.textMuted,letterSpacing:2,textTransform:"uppercase",marginBottom:4}}>Gastos por</div>
          <div style={{fontFamily:"'Playfair Display',serif",fontSize:18,color:T.text,marginBottom:12}}>Categoria</div>
          <ResponsiveContainer width="100%" height={110}>
            <PieChart>
              <Pie data={catData} cx="50%" cy="50%" innerRadius={30} outerRadius={52} paddingAngle={2} dataKey="value">
                {catData.map((e,i)=><Cell key={i} fill={cc[i%cc.length]}/>)}
              </Pie>
              <Tooltip formatter={v=>fmt(v)} contentStyle={{background:T.tooltipBg,border:`1px solid ${T.border}`,borderRadius:8,fontSize:11,color:T.text}}/>
            </PieChart>
          </ResponsiveContainer>
          {catData.slice(0,4).map((item,i)=>(
            <div key={i} style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4}}>
              <div style={{display:"flex",alignItems:"center",gap:6}}>
                <div style={{width:8,height:8,borderRadius:2,background:cc[i%cc.length]}}/>
                <span style={{fontSize:10,color:T.textSub}}>{item.name}</span>
              </div>
              <span style={{fontSize:10,fontFamily:"'DM Mono',monospace",color:T.accent}}>{fmt(item.value)}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid-2" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
        <div style={{background:T.bgCard,border:`1px solid ${T.border}`,borderRadius:12,padding:24}}>
          <div style={{fontFamily:"'Playfair Display',serif",fontSize:16,color:T.text,marginBottom:16}}>Progresso das Metas</div>
          {metas.slice(0,3).map(m=>{
            const pct = Math.min(100,Math.round(m.atual/m.alvo*100));
            return(
              <div key={m.id} style={{marginBottom:14}}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}>
                  <span style={{fontSize:12,color:T.text}}>{m.icone} {m.nome}</span>
                  <span style={{fontSize:11,fontFamily:"'DM Mono',monospace",color:T.accent}}>{pct}%</span>
                </div>
                <div style={{height:5,background:T.border,borderRadius:4}}>
                  <div style={{height:5,width:`${pct}%`,background:m.cor,borderRadius:4,transition:"width .8s ease"}}/>
                </div>
              </div>
            );
          })}
        </div>

        <div style={{background:T.bgCard,border:`1px solid ${T.border}`,borderRadius:12,padding:24}}>
          <div style={{fontFamily:"'Playfair Display',serif",fontSize:16,color:T.text,marginBottom:16}}>Últimas Movimentações</div>
          {movs.slice(0,5).map(m=>(
            <div key={m.id} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"8px 0",borderBottom:`1px solid ${T.border}`}}>
              <div style={{display:"flex",alignItems:"center",gap:10}}>
                <div style={{width:32,height:32,borderRadius:8,background:m.tipo==="entrada"?T.greenDim:T.redDim,display:"flex",alignItems:"center",justifyContent:"center",fontSize:14}}>
                  {m.tipo==="entrada"?"↑":"↓"}
                </div>
                <div>
                  <div style={{fontSize:12,color:T.text,fontWeight:500}}>{m.desc}</div>
                  <div style={{fontSize:10,color:T.textMuted}}>{m.cat} · {m.data}</div>
                </div>
              </div>
              <span style={{fontFamily:"'DM Mono',monospace",fontSize:13,color:m.tipo==="entrada"?T.green:T.red,fontWeight:600}}>
                {m.tipo==="entrada"?"+":"-"}{fmt(m.valor)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── TAB: MOVIMENTAÇÕES ─────────────────────────────────────────────────────
function TabMovs({T,movs,setMovs}){
  const [show,setShow]=useState(false);
  const [filtro,setFiltro]=useState("todos");
  const [busca,setBusca]=useState("");
  const [form,setForm]=useState({tipo:"saida",valor:"",cat:CATS_OUT[0],desc:"",data:today()});

  const ff = movs.filter(m=>{
    if(filtro!=="todos"&&m.tipo!==filtro)return false;
    if(busca&&!m.desc.toLowerCase().includes(busca.toLowerCase())&&!m.cat.toLowerCase().includes(busca.toLowerCase()))return false;
    return true;
  }).sort((a,b)=>b.data.localeCompare(a.data));

  const entTotal = movs.filter(m=>m.tipo==="entrada").reduce((s,m)=>s+m.valor,0);
  const saiTotal = movs.filter(m=>m.tipo==="saida").reduce((s,m)=>s+m.valor,0);

  const add=()=>{
    if(!form.valor||!form.desc)return;
    setMovs(p=>[{...form,id:uid(),valor:Number(form.valor)},...p]);
    setShow(false);
    setForm({tipo:"saida",valor:"",cat:CATS_OUT[0],desc:"",data:today()});
  };

  return(
    <div style={{animation:"fadeIn .4s ease"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:20}}>
        <div>
          <div style={{fontSize:9,color:T.textMuted,letterSpacing:2,textTransform:"uppercase",marginBottom:4}}>Controle de</div>
          <h2 style={{fontFamily:"'Playfair Display',serif",fontSize:26,color:T.text}}>Movimentações</h2>
        </div>
        <Btn onClick={()=>setShow(true)} T={T}>+ Lançamento</Btn>
      </div>

      <div className="grid-3" className="grid-3" style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:14,marginBottom:20}}>
        <KpiCard label="Total Entradas" value={fmtShort(entTotal)} delta="+entradas" up T={T}/>
        <KpiCard label="Total Saídas"   value={fmtShort(saiTotal)} delta="-saídas" up={false} T={T}/>
        <KpiCard label="Saldo"          value={fmtShort(entTotal-saiTotal)} delta={entTotal-saiTotal>=0?"Positivo":"Negativo"} up={entTotal-saiTotal>=0} T={T}/>
      </div>

      <div style={{display:"flex",gap:8,marginBottom:16,flexWrap:"wrap"}}>
        {["todos","entrada","saida"].map(f=>(
          <button key={f} onClick={()=>setFiltro(f)} style={{background:filtro===f?T.accent:"transparent",color:filtro===f?"#000":T.textSub,border:`1px solid ${filtro===f?T.accent:T.border}`,borderRadius:8,padding:"7px 16px",fontSize:12,cursor:"pointer",transition:"all .15s",fontWeight:filtro===f?600:400,textTransform:"capitalize"}}>
            {f==="entrada"?"↑ Entradas":f==="saida"?"↓ Saídas":"Todos"}
          </button>
        ))}
        <input value={busca} onChange={e=>setBusca(e.target.value)} placeholder="Buscar..." style={{marginLeft:"auto",background:T.bgCard,border:`1px solid ${T.border}`,borderRadius:8,padding:"7px 14px",color:T.text,fontFamily:"'DM Sans',sans-serif",fontSize:13,outline:"none",width:200}}/>
      </div>

      <div style={{background:T.bgCard,border:`1px solid ${T.border}`,borderRadius:12,overflow:"hidden",WebkitOverflowScrolling:"touch"}}>
        <div style={{overflowX:"auto",minWidth:0}}>
        <div style={{display:"grid",gridTemplateColumns:"auto 1fr 1fr auto auto",gap:12,padding:"10px 20px",borderBottom:`1px solid ${T.border}`,fontSize:9,color:T.textMuted,letterSpacing:2,textTransform:"uppercase",minWidth:500}}>
          <span>Tipo</span><span>Descrição</span><span>Categoria</span><span>Data</span><span>Valor</span>
        </div>
        {ff.length===0&&<div style={{padding:32,textAlign:"center",color:T.textMuted,fontSize:13}}>Nenhum lançamento encontrado</div>}
        {ff.map((m,i)=>(
          <div key={m.id} style={{display:"grid",gridTemplateColumns:"auto 1fr 1fr auto auto",gap:12,padding:"13px 20px",borderBottom:i<ff.length-1?`1px solid ${T.border}`:"none",alignItems:"center",transition:"background .15s",minWidth:500}}
            onMouseEnter={e=>e.currentTarget.style.background=T.bgHover}
            onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
            <div style={{width:32,height:32,borderRadius:8,background:m.tipo==="entrada"?T.greenDim:T.redDim,display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,color:m.tipo==="entrada"?T.green:T.red,fontWeight:700}}>
              {m.tipo==="entrada"?"↑":"↓"}
            </div>
            <div>
              <div style={{fontSize:13,fontWeight:500,color:T.text}}>{m.desc}</div>
            </div>
            <Badge text={m.cat} color={T.textSub} bg={T.border}/>
            <span style={{fontFamily:"'DM Mono',monospace",fontSize:11,color:T.textMuted}}>{m.data}</span>
            <div style={{display:"flex",alignItems:"center",gap:10}}>
              <span style={{fontFamily:"'DM Mono',monospace",fontSize:13,fontWeight:600,color:m.tipo==="entrada"?T.green:T.red}}>
                {m.tipo==="entrada"?"+":"-"}{fmt(m.valor)}
              </span>
              <button onClick={()=>setMovs(p=>p.filter(x=>x.id!==m.id))} style={{background:"none",border:`1px solid ${T.border}`,borderRadius:6,padding:"4px 8px",color:T.red,fontSize:11,cursor:"pointer"}}>✕</button>
            </div>
          </div>
        ))}
        </div>
      </div>

      <Modal open={show} onClose={()=>setShow(false)} title="Novo Lançamento" T={T}>
        <div style={{display:"flex",gap:12,marginBottom:14}}>
          {["saida","entrada"].map(t=>(
            <button key={t} onClick={()=>{ setForm(f=>({...f,tipo:t,cat:t==="entrada"?CATS_IN[0]:CATS_OUT[0]})); }} style={{flex:1,padding:"10px",border:`1px solid ${form.tipo===t?t==="entrada"?T.green:T.red:T.border}`,borderRadius:8,background:form.tipo===t?(t==="entrada"?T.greenDim:T.redDim):"transparent",color:form.tipo===t?(t==="entrada"?T.green:T.red):T.textSub,cursor:"pointer",fontSize:13,fontWeight:600,transition:"all .15s"}}>
              {t==="entrada"?"↑ Entrada":"↓ Saída"}
            </button>
          ))}
        </div>
        <Inp label="Descrição" value={form.desc} onChange={v=>setForm(f=>({...f,desc:v}))} T={T}/>
        <div style={{display:"flex",gap:12}}>
          <Inp label="Valor (R$)" value={form.valor} onChange={v=>setForm(f=>({...f,valor:v}))} type="number" placeholder="0,00" T={T} half/>
          <Inp label="Data" value={form.data} onChange={v=>setForm(f=>({...f,data:v}))} type="date" T={T} half/>
        </div>
        <Sel label="Categoria" value={form.cat} onChange={v=>setForm(f=>({...f,cat:v}))} options={form.tipo==="entrada"?CATS_IN:CATS_OUT} T={T}/>
        <div style={{display:"flex",gap:10,justifyContent:"flex-end",marginTop:8}}>
          <Btn onClick={()=>setShow(false)} variant="secondary" T={T}>Cancelar</Btn>
          <Btn onClick={add} T={T} disabled={!form.valor||!form.desc}>Salvar</Btn>
        </div>
      </Modal>
    </div>
  );
}

// ─── TAB: DÍVIDAS ───────────────────────────────────────────────────────────
function TabDividas({T,dividas,setDividas}){
  const [show,setShow]=useState(false);
  const [form,setForm]=useState({nome:"",total:"",pago:"",parcela:"",vencimento:today(),juros:"",cor:"#E05555"});

  const total = dividas.reduce((s,d)=>s+(d.total-d.pago),0);
  const parcelas = dividas.reduce((s,d)=>s+d.parcela,0);

  const add=()=>{
    if(!form.nome||!form.total)return;
    setDividas(p=>[...p,{...form,id:uid(),total:Number(form.total),pago:Number(form.pago)||0,parcela:Number(form.parcela)||0,juros:Number(form.juros)||0}]);
    setShow(false);
    setForm({nome:"",total:"",pago:"",parcela:"",vencimento:today(),juros:"",cor:"#E05555"});
  };

  const pagar=(id)=>setDividas(p=>p.map(d=>d.id===id?{...d,pago:Math.min(d.total,d.pago+d.parcela)}:d));

  return(
    <div style={{animation:"fadeIn .4s ease"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:20}}>
        <div>
          <div style={{fontSize:9,color:T.textMuted,letterSpacing:2,textTransform:"uppercase",marginBottom:4}}>Gestão de</div>
          <h2 style={{fontFamily:"'Playfair Display',serif",fontSize:26,color:T.text}}>Dívidas</h2>
        </div>
        <Btn onClick={()=>setShow(true)} T={T}>+ Adicionar Dívida</Btn>
      </div>

      <div className="grid-3" style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:14,marginBottom:22}}>
        <KpiCard label="Total em Dívidas" value={fmtShort(total)} delta="saldo devedor" up={false} T={T}/>
        <KpiCard label="Parcelas/Mês" value={fmt(parcelas)} delta="compromisso mensal" up={false} T={T}/>
        <KpiCard label="Dívidas Ativas" value={dividas.length} sub={`${dividas.filter(d=>d.pago>=d.total).length} quitadas`} T={T}/>
      </div>

      <div style={{display:"flex",flexDirection:"column",gap:14}}>
        {dividas.map(d=>{
          const pct=Math.min(100,Math.round(d.pago/d.total*100));
          const restante=d.total-d.pago;
          const quitada=pct>=100;
          return(
            <div key={d.id} style={{background:T.bgCard,border:`1px solid ${quitada?T.green:T.border}`,borderRadius:12,padding:24,opacity:quitada?.7:1}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:16}}>
                <div style={{display:"flex",alignItems:"center",gap:12}}>
                  <div style={{width:12,height:40,background:d.cor,borderRadius:4}}/>
                  <div>
                    <div style={{fontWeight:600,fontSize:15,color:T.text}}>{d.nome}</div>
                    <div style={{fontSize:11,color:T.textMuted}}>Vencimento: {d.vencimento} · Juros: {d.juros}% a.m.</div>
                  </div>
                </div>
                <div style={{textAlign:"right"}}>
                  {quitada?<Badge text="✓ Quitada" color={T.green} bg={T.greenDim}/>:
                    <Badge text={`Parcela: ${fmt(d.parcela)}`} color={T.red} bg={T.redDim}/>}
                  <button onClick={()=>setDividas(p=>p.filter(x=>x.id!==d.id))} style={{display:"block",marginLeft:"auto",marginTop:6,background:"none",border:"none",color:T.textMuted,fontSize:11,cursor:"pointer"}}>Remover</button>
                </div>
              </div>

              <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:16,marginBottom:14}}>
                <div><div style={{fontSize:9,color:T.textMuted,letterSpacing:1,textTransform:"uppercase",marginBottom:3}}>Total</div><div style={{fontFamily:"'DM Mono',monospace",fontSize:14,color:T.text}}>{fmt(d.total)}</div></div>
                <div><div style={{fontSize:9,color:T.textMuted,letterSpacing:1,textTransform:"uppercase",marginBottom:3}}>Pago</div><div style={{fontFamily:"'DM Mono',monospace",fontSize:14,color:T.green}}>{fmt(d.pago)}</div></div>
                <div><div style={{fontSize:9,color:T.textMuted,letterSpacing:1,textTransform:"uppercase",marginBottom:3}}>Restante</div><div style={{fontFamily:"'DM Mono',monospace",fontSize:14,color:T.red}}>{fmt(restante)}</div></div>
              </div>

              <div style={{marginBottom:12}}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:5}}>
                  <span style={{fontSize:10,color:T.textMuted}}>Progresso de pagamento</span>
                  <span style={{fontSize:10,fontFamily:"'DM Mono',monospace",color:T.accent}}>{pct}%</span>
                </div>
                <div style={{height:6,background:T.border,borderRadius:4}}>
                  <div style={{height:6,width:`${pct}%`,background:quitada?T.green:d.cor,borderRadius:4,transition:"width .8s ease"}}/>
                </div>
              </div>

              {!quitada&&<Btn onClick={()=>pagar(d.id)} T={T} style={{fontSize:11,padding:"7px 16px"}}>Registrar Parcela ({fmt(d.parcela)})</Btn>}
            </div>
          );
        })}
      </div>

      <Modal open={show} onClose={()=>setShow(false)} title="Nova Dívida" T={T}>
        <Inp label="Nome da Dívida" value={form.nome} onChange={v=>setForm(f=>({...f,nome:v}))} T={T}/>
        <div style={{display:"flex",gap:12}}>
          <Inp label="Valor Total (R$)" value={form.total} onChange={v=>setForm(f=>({...f,total:v}))} type="number" T={T} half/>
          <Inp label="Já Pago (R$)" value={form.pago} onChange={v=>setForm(f=>({...f,pago:v}))} type="number" T={T} half/>
        </div>
        <div style={{display:"flex",gap:12}}>
          <Inp label="Parcela Mensal (R$)" value={form.parcela} onChange={v=>setForm(f=>({...f,parcela:v}))} type="number" T={T} half/>
          <Inp label="Juros (% a.m.)" value={form.juros} onChange={v=>setForm(f=>({...f,juros:v}))} type="number" T={T} half/>
        </div>
        <Inp label="Próximo Vencimento" value={form.vencimento} onChange={v=>setForm(f=>({...f,vencimento:v}))} type="date" T={T}/>
        <div style={{display:"flex",gap:10,justifyContent:"flex-end",marginTop:8}}>
          <Btn onClick={()=>setShow(false)} variant="secondary" T={T}>Cancelar</Btn>
          <Btn onClick={add} T={T}>Salvar</Btn>
        </div>
      </Modal>
    </div>
  );
}

// ─── TAB: ASSINATURAS ───────────────────────────────────────────────────────
function TabAssinaturas({T,assinaturas,setAssinaturas}){
  const [show,setShow]=useState(false);
  const [form,setForm]=useState({nome:"",valor:"",vencimento:"",categoria:"Streaming",ativa:true,cor:"#3B82F6"});

  const ativas=assinaturas.filter(a=>a.ativa);
  const total=ativas.reduce((s,a)=>s+a.valor,0);
  const anual=total*12;

  const add=()=>{
    if(!form.nome||!form.valor)return;
    setAssinaturas(p=>[...p,{...form,id:uid(),valor:Number(form.valor),vencimento:Number(form.vencimento)||1}]);
    setShow(false);
    setForm({nome:"",valor:"",vencimento:"",categoria:"Streaming",ativa:true,cor:"#4A8FD4"});
  };

  const toggle=(id)=>setAssinaturas(p=>p.map(a=>a.id===id?{...a,ativa:!a.ativa}:a));

  const CORES=["#E05555","#3A9E6A","#3B82F6","#818CF8","#9B59B6","#2563EB","#2ECC71","#E74C3C"];

  return(
    <div style={{animation:"fadeIn .4s ease"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:20}}>
        <div>
          <div style={{fontSize:9,color:T.textMuted,letterSpacing:2,textTransform:"uppercase",marginBottom:4}}>Controle de</div>
          <h2 style={{fontFamily:"'Playfair Display',serif",fontSize:26,color:T.text}}>Assinaturas</h2>
        </div>
        <Btn onClick={()=>setShow(true)} T={T}>+ Nova Assinatura</Btn>
      </div>

      <div className="grid-3" style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:14,marginBottom:22}}>
        <KpiCard label="Gasto Mensal" value={fmt(total)} delta={`${ativas.length} ativas`} up={false} T={T}/>
        <KpiCard label="Gasto Anual" value={fmtShort(anual)} sub="projeção 12 meses" T={T}/>
        <KpiCard label="Inativas" value={assinaturas.filter(a=>!a.ativa).length} sub="pausadas" T={T}/>
      </div>

      <div className="grid-2" style={{display:"grid",gridTemplateColumns:"repeat(2,1fr)",gap:14}}>
        {assinaturas.map(a=>(
          <div key={a.id} style={{background:T.bgCard,border:`1px solid ${a.ativa?T.border:T.border}`,borderRadius:12,padding:20,opacity:a.ativa?1:.5,transition:"all .2s"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
              <div style={{display:"flex",alignItems:"center",gap:12}}>
                <div style={{width:44,height:44,borderRadius:10,background:a.cor+"22",border:`1px solid ${a.cor}44`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,fontWeight:700,color:a.cor}}>
                  {a.nome[0]}
                </div>
                <div>
                  <div style={{fontWeight:600,fontSize:14,color:T.text}}>{a.nome}</div>
                  <div style={{fontSize:11,color:T.textMuted}}>{a.categoria} · dia {a.vencimento}</div>
                </div>
              </div>
              <div style={{textAlign:"right"}}>
                <div style={{fontFamily:"'DM Mono',monospace",fontSize:16,color:T.text,fontWeight:600}}>{fmt(a.valor)}</div>
                <div style={{fontSize:10,color:T.textMuted}}>por mês</div>
              </div>
            </div>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginTop:16}}>
              <Badge text={a.ativa?"Ativa":"Pausada"} color={a.ativa?T.green:T.textMuted} bg={a.ativa?T.greenDim:T.border}/>
              <div style={{display:"flex",gap:8}}>
                <button onClick={()=>toggle(a.id)} style={{background:"none",border:`1px solid ${T.border}`,borderRadius:6,padding:"5px 12px",color:a.ativa?T.red:T.green,fontSize:11,cursor:"pointer"}}>
                  {a.ativa?"Pausar":"Ativar"}
                </button>
                <button onClick={()=>setAssinaturas(p=>p.filter(x=>x.id!==a.id))} style={{background:"none",border:`1px solid ${T.border}`,borderRadius:6,padding:"5px 8px",color:T.red,fontSize:11,cursor:"pointer"}}>✕</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal open={show} onClose={()=>setShow(false)} title="Nova Assinatura" T={T}>
        <Inp label="Nome do Serviço" value={form.nome} onChange={v=>setForm(f=>({...f,nome:v}))} T={T}/>
        <div style={{display:"flex",gap:12}}>
          <Inp label="Valor Mensal (R$)" value={form.valor} onChange={v=>setForm(f=>({...f,valor:v}))} type="number" T={T} half/>
          <Inp label="Dia de Vencimento" value={form.vencimento} onChange={v=>setForm(f=>({...f,vencimento:v}))} type="number" placeholder="Ex: 15" T={T} half/>
        </div>
        <Sel label="Categoria" value={form.categoria} onChange={v=>setForm(f=>({...f,categoria:v}))} options={["Streaming","Saúde","Software","Armazenamento","Educação","Games","Outros"]} T={T}/>
        <div style={{marginBottom:14}}>
          <label style={{display:"block",fontSize:9,color:T.textMuted,letterSpacing:2,textTransform:"uppercase",marginBottom:8}}>Cor</label>
          <div style={{display:"flex",gap:8}}>{CORES.map(c=><div key={c} onClick={()=>setForm(f=>({...f,cor:c}))} style={{width:26,height:26,borderRadius:6,background:c,cursor:"pointer",border:form.cor===c?`2px solid ${T.text}`:"2px solid transparent",transform:form.cor===c?"scale(1.2)":"scale(1)",transition:"all .15s"}}/>)}</div>
        </div>
        <div style={{display:"flex",gap:10,justifyContent:"flex-end",marginTop:8}}>
          <Btn onClick={()=>setShow(false)} variant="secondary" T={T}>Cancelar</Btn>
          <Btn onClick={add} T={T}>Salvar</Btn>
        </div>
      </Modal>
    </div>
  );
}

// ─── TAB: METAS ─────────────────────────────────────────────────────────────
function TabMetas({T,metas,setMetas}){
  const [show,setShow]=useState(false);
  const [aporte,setAporte]=useState({id:null,valor:""});
  const [form,setForm]=useState({nome:"",alvo:"",atual:"",prazo:"",cor:"#3A9E6A",icone:"🎯"});

  const add=()=>{
    if(!form.nome||!form.alvo)return;
    setMetas(p=>[...p,{...form,id:uid(),alvo:Number(form.alvo),atual:Number(form.atual)||0}]);
    setShow(false);
    setForm({nome:"",alvo:"",atual:"",prazo:"",cor:"#3A9E6A",icone:"🎯"});
  };

  const addAporte=()=>{
    if(!aporte.valor||!aporte.id)return;
    setMetas(p=>p.map(m=>m.id===aporte.id?{...m,atual:Math.min(m.alvo,m.atual+Number(aporte.valor))}:m));
    setAporte({id:null,valor:""});
  };

  const ICONES=["🎯","🛡","✈","🏠","🚗","💍","📚","💻","🌎","🏖","💰","🎓"];
  const CORES_M=["#3A9E6A","#3B82F6","#818CF8","#E05555","#9B59B6","#60A5FA"];

  return(
    <div style={{animation:"fadeIn .4s ease"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:20}}>
        <div>
          <div style={{fontSize:9,color:T.textMuted,letterSpacing:2,textTransform:"uppercase",marginBottom:4}}>Planejamento de</div>
          <h2 style={{fontFamily:"'Playfair Display',serif",fontSize:26,color:T.text}}>Metas Financeiras</h2>
        </div>
        <Btn onClick={()=>setShow(true)} T={T}>+ Nova Meta</Btn>
      </div>

      <div className="grid-2" style={{display:"grid",gridTemplateColumns:"repeat(2,1fr)",gap:16}}>
        {metas.map(m=>{
          const pct=Math.min(100,Math.round(m.atual/m.alvo*100));
          const falta=m.alvo-m.atual;
          const concluida=pct>=100;
          return(
            <div key={m.id} style={{background:T.bgCard,border:`1px solid ${concluida?T.green:T.border}`,borderRadius:14,padding:24,position:"relative",overflow:"hidden"}}>
              {concluida&&<div style={{position:"absolute",top:12,right:12,fontSize:20}}>🎉</div>}
              <div style={{display:"flex",alignItems:"flex-start",gap:14,marginBottom:18}}>
                <div style={{width:48,height:48,borderRadius:12,background:m.cor+"22",display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,flexShrink:0}}>
                  {m.icone}
                </div>
                <div style={{flex:1}}>
                  <div style={{fontWeight:600,fontSize:15,color:T.text,marginBottom:2}}>{m.nome}</div>
                  <div style={{fontSize:11,color:T.textMuted}}>Prazo: {m.prazo}</div>
                </div>
                <button onClick={()=>setMetas(p=>p.filter(x=>x.id!==m.id))} style={{background:"none",border:"none",color:T.textMuted,cursor:"pointer",fontSize:14}}>✕</button>
              </div>

              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10,marginBottom:16}}>
                <div><div style={{fontSize:9,color:T.textMuted,textTransform:"uppercase",letterSpacing:1,marginBottom:3}}>Meta</div><div style={{fontFamily:"'DM Mono',monospace",fontSize:13,color:T.text}}>{fmtShort(m.alvo)}</div></div>
                <div><div style={{fontSize:9,color:T.textMuted,textTransform:"uppercase",letterSpacing:1,marginBottom:3}}>Guardado</div><div style={{fontFamily:"'DM Mono',monospace",fontSize:13,color:T.green}}>{fmtShort(m.atual)}</div></div>
                <div><div style={{fontSize:9,color:T.textMuted,textTransform:"uppercase",letterSpacing:1,marginBottom:3}}>Faltam</div><div style={{fontFamily:"'DM Mono',monospace",fontSize:13,color:concluida?T.green:T.accent}}>{concluida?"Concluída!":fmtShort(falta)}</div></div>
              </div>

              <div style={{marginBottom:14}}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:5}}>
                  <span style={{fontSize:10,color:T.textMuted}}>Progresso</span>
                  <span style={{fontSize:10,fontFamily:"'DM Mono',monospace",color:m.cor,fontWeight:700}}>{pct}%</span>
                </div>
                <div style={{height:8,background:T.border,borderRadius:8}}>
                  <div style={{height:8,width:`${pct}%`,background:`linear-gradient(90deg,${m.cor},${m.cor}88)`,borderRadius:8,transition:"width .8s ease",position:"relative"}}>
                    {pct>5&&<div style={{position:"absolute",right:0,top:"50%",transform:"translate(50%,-50%)",width:14,height:14,borderRadius:"50%",background:m.cor,border:`2px solid ${T.bgCard}`}}/>}
                  </div>
                </div>
              </div>

              {!concluida&&(
                aporte.id===m.id?(
                  <div style={{display:"flex",gap:8}}>
                    <input value={aporte.valor} onChange={e=>setAporte(a=>({...a,valor:e.target.value}))} type="number" placeholder="Valor do aporte" style={{flex:1,background:T.bg,border:`1px solid ${T.borderAccent}`,borderRadius:8,padding:"8px 12px",color:T.text,fontSize:12,outline:"none"}}/>
                    <Btn onClick={addAporte} T={T} style={{padding:"8px 14px",fontSize:11}}>+</Btn>
                    <button onClick={()=>setAporte({id:null,valor:""})} style={{background:"none",border:`1px solid ${T.border}`,borderRadius:8,padding:"8px 12px",color:T.textMuted,cursor:"pointer",fontSize:11}}>✕</button>
                  </div>
                ):(
                  <Btn onClick={()=>setAporte({id:m.id,valor:""})} variant="secondary" T={T} style={{fontSize:11,padding:"7px 14px"}}>+ Adicionar Aporte</Btn>
                )
              )}
            </div>
          );
        })}
      </div>

      <Modal open={show} onClose={()=>setShow(false)} title="Nova Meta" T={T}>
        <Inp label="Nome da Meta" value={form.nome} onChange={v=>setForm(f=>({...f,nome:v}))} T={T}/>
        <div style={{display:"flex",gap:12}}>
          <Inp label="Valor Alvo (R$)" value={form.alvo} onChange={v=>setForm(f=>({...f,alvo:v}))} type="number" T={T} half/>
          <Inp label="Já Guardado (R$)" value={form.atual} onChange={v=>setForm(f=>({...f,atual:v}))} type="number" T={T} half/>
        </div>
        <Inp label="Prazo" value={form.prazo} onChange={v=>setForm(f=>({...f,prazo:v}))} type="date" T={T}/>
        <div style={{marginBottom:14}}>
          <label style={{display:"block",fontSize:9,color:T.textMuted,letterSpacing:2,textTransform:"uppercase",marginBottom:8}}>Ícone</label>
          <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>{ICONES.map(ic=><span key={ic} onClick={()=>setForm(f=>({...f,icone:ic}))} style={{fontSize:20,cursor:"pointer",padding:4,borderRadius:6,background:form.icone===ic?T.accentDim:"transparent",border:form.icone===ic?`1px solid ${T.accent}`:"1px solid transparent"}}>{ic}</span>)}</div>
        </div>
        <div style={{marginBottom:16}}>
          <label style={{display:"block",fontSize:9,color:T.textMuted,letterSpacing:2,textTransform:"uppercase",marginBottom:8}}>Cor</label>
          <div style={{display:"flex",gap:8}}>{CORES_M.map(c=><div key={c} onClick={()=>setForm(f=>({...f,cor:c}))} style={{width:26,height:26,borderRadius:6,background:c,cursor:"pointer",border:form.cor===c?`2px solid ${T.text}`:"2px solid transparent",transform:form.cor===c?"scale(1.15)":"scale(1)",transition:"all .15s"}}/>)}</div>
        </div>
        <div style={{display:"flex",gap:10,justifyContent:"flex-end",marginTop:8}}>
          <Btn onClick={()=>setShow(false)} variant="secondary" T={T}>Cancelar</Btn>
          <Btn onClick={add} T={T}>Criar Meta</Btn>
        </div>
      </Modal>
    </div>
  );
}

// ─── TAB: CARTÃO ────────────────────────────────────────────────────────────
function TabCartao({T,cartoes,setCartoes}){
  const [sel,setSel]=useState(0);
  const [showCard,setShowCard]=useState(false);
  const [showGasto,setShowGasto]=useState(false);
  const [formCard,setFormCard]=useState({nome:"",bandeira:"Visa",limite:"",fatura:"",vencimento:"",cor:"#3B82F6"});
  const [formGasto,setFormGasto]=useState({desc:"",valor:"",data:today(),cat:"Alimentação"});

  const card = cartoes[sel];
  const usoPct = card?Math.round(card.fatura/card.limite*100):0;
  const BANDEIRAS=["Visa","Mastercard","Elo","American Express","Hipercard"];
  const CORES_C=["#3B82F6","#9B59B6","#E05555","#3A9E6A","#818CF8","#2563EB"];

  const addCard=()=>{
    if(!formCard.nome||!formCard.limite)return;
    setCartoes(p=>[...p,{...formCard,id:uid(),limite:Number(formCard.limite),fatura:Number(formCard.fatura)||0,gastos:[]}]);
    setShowCard(false);
    setFormCard({nome:"",bandeira:"Visa",limite:"",fatura:"",vencimento:"",cor:"#4A8FD4"});
  };

  const addGasto=()=>{
    if(!formGasto.desc||!formGasto.valor||!card)return;
    const g={...formGasto,id:uid(),valor:Number(formGasto.valor)};
    setCartoes(p=>p.map((c,i)=>i===sel?{...c,fatura:c.fatura+g.valor,gastos:[g,...c.gastos]}:c));
    setShowGasto(false);
    setFormGasto({desc:"",valor:"",data:today(),cat:"Alimentação"});
  };

  return(
    <div style={{animation:"fadeIn .4s ease"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:20}}>
        <div>
          <div style={{fontSize:9,color:T.textMuted,letterSpacing:2,textTransform:"uppercase",marginBottom:4}}>Gestão de</div>
          <h2 style={{fontFamily:"'Playfair Display',serif",fontSize:26,color:T.text}}>Cartões de Crédito</h2>
        </div>
        <div style={{display:"flex",gap:10}}>
          {card&&<Btn onClick={()=>setShowGasto(true)} variant="secondary" T={T}>+ Gasto</Btn>}
          <Btn onClick={()=>setShowCard(true)} T={T}>+ Novo Cartão</Btn>
        </div>
      </div>

      {/* Card visual selector */}
      <div style={{display:"flex",gap:14,marginBottom:22,flexWrap:"wrap"}}>
        {cartoes.map((c,i)=>(
          <div key={c.id} onClick={()=>setSel(i)} style={{
            width:260,height:150,borderRadius:16,background:`linear-gradient(135deg,${c.cor},${c.cor}88)`,
            padding:22,cursor:"pointer",position:"relative",overflow:"hidden",
            border:`2px solid ${sel===i?T.text:"transparent"}`,transition:"all .2s",flexShrink:0,
          }}>
            <div style={{position:"absolute",right:-20,top:-20,width:120,height:120,borderRadius:"50%",background:"rgba(255,255,255,0.08)"}}/>
            <div style={{position:"absolute",right:20,bottom:-30,width:100,height:100,borderRadius:"50%",background:"rgba(255,255,255,0.05)"}}/>
            <div style={{display:"flex",justifyContent:"space-between",marginBottom:24}}>
              <span style={{fontSize:11,color:"rgba(255,255,255,0.7)",fontWeight:600,letterSpacing:1}}>{c.nome}</span>
              <span style={{fontSize:11,color:"rgba(255,255,255,0.9)",fontWeight:700}}>{c.bandeira}</span>
            </div>
            <div style={{fontFamily:"'DM Mono',monospace",fontSize:14,color:"rgba(255,255,255,0.5)",letterSpacing:4,marginBottom:12}}>•••• •••• •••• 4521</div>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-end"}}>
              <div><div style={{fontSize:9,color:"rgba(255,255,255,0.5)",textTransform:"uppercase",letterSpacing:1}}>Fatura</div><div style={{fontSize:15,color:"#fff",fontFamily:"'DM Mono',monospace",fontWeight:700}}>{fmt(c.fatura)}</div></div>
              <div style={{textAlign:"right"}}><div style={{fontSize:9,color:"rgba(255,255,255,0.5)",textTransform:"uppercase",letterSpacing:1}}>Limite</div><div style={{fontSize:13,color:"rgba(255,255,255,0.8)",fontFamily:"'DM Mono',monospace"}}>{fmt(c.limite)}</div></div>
            </div>
          </div>
        ))}
      </div>

      {card&&(
        <>
          <div className="grid-3" style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:14,marginBottom:20}}>
            <KpiCard label="Fatura Atual" value={fmt(card.fatura)} delta={`Vence ${card.vencimento}`} up={false} T={T}/>
            <KpiCard label="Limite Disponível" value={fmt(card.limite-card.fatura)} delta={`${100-usoPct}% livre`} up={usoPct<70} T={T}/>
            <div style={{background:T.bgCard,border:`1px solid ${T.border}`,borderRadius:12,padding:"20px 22px"}}>
              <div style={{fontSize:9,color:T.textMuted,letterSpacing:2,textTransform:"uppercase",marginBottom:12}}>Uso do Limite</div>
              <div style={{fontFamily:"'Playfair Display',serif",fontSize:26,color:T.text,marginBottom:8}}>{usoPct}%</div>
              <div style={{height:6,background:T.border,borderRadius:4}}>
                <div style={{height:6,width:`${usoPct}%`,background:usoPct>80?T.red:usoPct>60?T.accent:T.green,borderRadius:4,transition:"width .6s"}}/>
              </div>
            </div>
          </div>

          <div style={{background:T.bgCard,border:`1px solid ${T.border}`,borderRadius:12,overflow:"hidden"}}>
            <div style={{padding:"18px 22px",borderBottom:`1px solid ${T.border}`,fontFamily:"'Playfair Display',serif",fontSize:16,color:T.text}}>
              Lançamentos da Fatura
            </div>
            {card.gastos.length===0&&<div style={{padding:32,textAlign:"center",color:T.textMuted}}>Nenhum lançamento</div>}
            {card.gastos.map((g,i)=>(
              <div key={g.id} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"13px 22px",borderBottom:i<card.gastos.length-1?`1px solid ${T.border}`:"none",transition:"background .15s"}}
                onMouseEnter={e=>e.currentTarget.style.background=T.bgHover}
                onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                <div style={{display:"flex",alignItems:"center",gap:12}}>
                  <div style={{width:32,height:32,borderRadius:8,background:T.redDim,display:"flex",alignItems:"center",justifyContent:"center",fontSize:13}}>💳</div>
                  <div>
                    <div style={{fontSize:13,fontWeight:500,color:T.text}}>{g.desc}</div>
                    <div style={{fontSize:10,color:T.textMuted}}>{g.cat} · {g.data}</div>
                  </div>
                </div>
                <div style={{display:"flex",alignItems:"center",gap:10}}>
                  <span style={{fontFamily:"'DM Mono',monospace",fontSize:13,color:T.red,fontWeight:600}}>-{fmt(g.valor)}</span>
                  <button onClick={()=>setCartoes(p=>p.map((c,i)=>i===sel?{...c,fatura:c.fatura-g.valor,gastos:c.gastos.filter(x=>x.id!==g.id)}:c))} style={{background:"none",border:`1px solid ${T.border}`,borderRadius:6,padding:"3px 7px",color:T.textMuted,fontSize:10,cursor:"pointer"}}>✕</button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {cartoes.length===0&&(
        <div style={{background:T.bgCard,border:`1px solid ${T.border}`,borderRadius:12,padding:60,textAlign:"center"}}>
          <div style={{fontSize:32,marginBottom:12}}>💳</div>
          <div style={{color:T.textMuted,fontSize:14}}>Nenhum cartão cadastrado</div>
          <Btn onClick={()=>setShowCard(true)} T={T} style={{marginTop:16}}>Adicionar Cartão</Btn>
        </div>
      )}

      <Modal open={showCard} onClose={()=>setShowCard(false)} title="Novo Cartão" T={T}>
        <Inp label="Nome do Cartão" value={formCard.nome} onChange={v=>setFormCard(f=>({...f,nome:v}))} placeholder="Ex: Nubank Roxinho" T={T}/>
        <Sel label="Bandeira" value={formCard.bandeira} onChange={v=>setFormCard(f=>({...f,bandeira:v}))} options={BANDEIRAS} T={T}/>
        <div style={{display:"flex",gap:12}}>
          <Inp label="Limite (R$)" value={formCard.limite} onChange={v=>setFormCard(f=>({...f,limite:v}))} type="number" T={T} half/>
          <Inp label="Fatura Atual (R$)" value={formCard.fatura} onChange={v=>setFormCard(f=>({...f,fatura:v}))} type="number" T={T} half/>
        </div>
        <Inp label="Vencimento" value={formCard.vencimento} onChange={v=>setFormCard(f=>({...f,vencimento:v}))} placeholder="Ex: 2026-03-18" T={T}/>
        <div style={{marginBottom:16}}>
          <label style={{display:"block",fontSize:9,color:T.textMuted,letterSpacing:2,textTransform:"uppercase",marginBottom:8}}>Cor do Cartão</label>
          <div style={{display:"flex",gap:8}}>{CORES_C.map(c=><div key={c} onClick={()=>setFormCard(f=>({...f,cor:c}))} style={{width:28,height:28,borderRadius:6,background:c,cursor:"pointer",border:formCard.cor===c?`2px solid ${T.text}`:"2px solid transparent",transform:formCard.cor===c?"scale(1.2)":"scale(1)",transition:"all .15s"}}/>)}</div>
        </div>
        <div style={{display:"flex",gap:10,justifyContent:"flex-end",marginTop:8}}>
          <Btn onClick={()=>setShowCard(false)} variant="secondary" T={T}>Cancelar</Btn>
          <Btn onClick={addCard} T={T}>Salvar</Btn>
        </div>
      </Modal>

      <Modal open={showGasto} onClose={()=>setShowGasto(false)} title="Registrar Gasto" T={T}>
        <Inp label="Descrição" value={formGasto.desc} onChange={v=>setFormGasto(f=>({...f,desc:v}))} T={T}/>
        <div style={{display:"flex",gap:12}}>
          <Inp label="Valor (R$)" value={formGasto.valor} onChange={v=>setFormGasto(f=>({...f,valor:v}))} type="number" T={T} half/>
          <Inp label="Data" value={formGasto.data} onChange={v=>setFormGasto(f=>({...f,data:v}))} type="date" T={T} half/>
        </div>
        <Sel label="Categoria" value={formGasto.cat} onChange={v=>setFormGasto(f=>({...f,cat:v}))} options={CATS_OUT} T={T}/>
        <div style={{display:"flex",gap:10,justifyContent:"flex-end",marginTop:8}}>
          <Btn onClick={()=>setShowGasto(false)} variant="secondary" T={T}>Cancelar</Btn>
          <Btn onClick={addGasto} T={T}>Registrar</Btn>
        </div>
      </Modal>
    </div>
  );
}

// ─── TAB: INVESTIMENTOS ─────────────────────────────────────────────────────
function TabInvestimentos({T,investimentos,setInvestimentos}){
  const [show,setShow]=useState(false);
  const [form,setForm]=useState({nome:"",tipo:"Renda Fixa",valor:"",rentabilidade:"",cor:"#3B82F6"});

  const total = investimentos.reduce((s,i)=>s+i.valor,0);
  const rentMedia = investimentos.length?investimentos.reduce((s,i)=>s+i.rentabilidade,0)/investimentos.length:0;

  const byTipo = ["Renda Fixa","FII","Ações","Crypto","Outros"].map(t=>{
    const v=investimentos.filter(i=>i.tipo===t).reduce((s,i)=>s+i.valor,0);
    return {name:t,value:v};
  }).filter(d=>d.value>0);

  const cc=T===THEMES.dark?CART_COLORS_DARK:CART_COLORS_WHITE;

  const add=()=>{
    if(!form.nome||!form.valor)return;
    setInvestimentos(p=>[...p,{...form,id:uid(),valor:Number(form.valor),rentabilidade:Number(form.rentabilidade)||0}]);
    setShow(false);
    setForm({nome:"",tipo:"Renda Fixa",valor:"",rentabilidade:"",cor:"#3A9E6A"});
  };

  const histData = MESES.slice(0,8).map((m,i)=>({mes:m,valor:total*(0.85+i*0.02)}));

  return(
    <div style={{animation:"fadeIn .4s ease"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:20}}>
        <div>
          <div style={{fontSize:9,color:T.textMuted,letterSpacing:2,textTransform:"uppercase",marginBottom:4}}>Carteira de</div>
          <h2 style={{fontFamily:"'Playfair Display',serif",fontSize:26,color:T.text}}>Investimentos</h2>
        </div>
        <Btn onClick={()=>setShow(true)} T={T}>+ Novo Ativo</Btn>
      </div>

      <div className="grid-3" style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:14,marginBottom:20}}>
        <KpiCard label="Patrimônio Total" value={fmtShort(total)} delta="+8,4% ano" up T={T}/>
        <KpiCard label="Rentab. Média" value={`${rentMedia.toFixed(1)}%`} delta="ao ano" up T={T}/>
        <KpiCard label="Ativos" value={investimentos.length} sub={`${[...new Set(investimentos.map(i=>i.tipo))].length} classes`} T={T}/>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"2fr 1fr",gap:16,marginBottom:16}}>
        <div style={{background:T.bgCard,border:`1px solid ${T.border}`,borderRadius:12,padding:24}}>
          <div style={{fontFamily:"'Playfair Display',serif",fontSize:16,color:T.text,marginBottom:16}}>Evolução da Carteira</div>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={histData}>
              <defs>
                <linearGradient id="gInv" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={T.green} stopOpacity={0.25}/>
                  <stop offset="95%" stopColor={T.green} stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={T.border}/>
              <XAxis dataKey="mes" tick={{fill:T.textMuted,fontSize:10}} axisLine={false} tickLine={false}/>
              <YAxis hide/>
              <Tooltip content={<Tt T={T}/>}/>
              <Area type="monotone" dataKey="valor" name="Carteira" stroke={T.green} strokeWidth={2} fill="url(#gInv)" dot={false} activeDot={{r:5,fill:T.green}}/>
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div style={{background:T.bgCard,border:`1px solid ${T.border}`,borderRadius:12,padding:24}}>
          <div style={{fontFamily:"'Playfair Display',serif",fontSize:16,color:T.text,marginBottom:12}}>Alocação por Classe</div>
          <ResponsiveContainer width="100%" height={120}>
            <PieChart>
              <Pie data={byTipo} cx="50%" cy="50%" innerRadius={32} outerRadius={54} paddingAngle={3} dataKey="value">
                {byTipo.map((e,i)=><Cell key={i} fill={cc[i%cc.length]}/>)}
              </Pie>
              <Tooltip formatter={v=>fmt(v)} contentStyle={{background:T.tooltipBg,border:`1px solid ${T.border}`,borderRadius:8,fontSize:11,color:T.text}}/>
            </PieChart>
          </ResponsiveContainer>
          {byTipo.map((item,i)=>(
            <div key={i} style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
              <div style={{display:"flex",alignItems:"center",gap:6}}><div style={{width:8,height:8,borderRadius:2,background:cc[i%cc.length]}}/><span style={{fontSize:10,color:T.textSub}}>{item.name}</span></div>
              <span style={{fontSize:10,fontFamily:"'DM Mono',monospace",color:T.accent}}>{Math.round(item.value/total*100)}%</span>
            </div>
          ))}
        </div>
      </div>

      <div style={{background:T.bgCard,border:`1px solid ${T.border}`,borderRadius:12,overflow:"hidden"}}>
        <div style={{display:"grid",gridTemplateColumns:"2fr 1fr 1fr 1fr auto",gap:12,padding:"10px 20px",borderBottom:`1px solid ${T.border}`,fontSize:9,color:T.textMuted,letterSpacing:2,textTransform:"uppercase"}}>
          <span>Ativo</span><span>Tipo</span><span>Valor</span><span>Rent. a.a.</span><span></span>
        </div>
        {investimentos.map((inv,i)=>(
          <div key={inv.id} style={{display:"grid",gridTemplateColumns:"2fr 1fr 1fr 1fr auto",gap:12,padding:"13px 20px",borderBottom:i<investimentos.length-1?`1px solid ${T.border}`:"none",alignItems:"center",transition:"background .15s"}}
            onMouseEnter={e=>e.currentTarget.style.background=T.bgHover}
            onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
            <div style={{display:"flex",alignItems:"center",gap:10}}>
              <div style={{width:10,height:32,borderRadius:3,background:inv.cor}}/>
              <div style={{fontSize:13,fontWeight:500,color:T.text}}>{inv.nome}</div>
            </div>
            <Badge text={inv.tipo} color={T.textSub} bg={T.border}/>
            <span style={{fontFamily:"'DM Mono',monospace",fontSize:13,color:T.text}}>{fmt(inv.valor)}</span>
            <span style={{fontFamily:"'DM Mono',monospace",fontSize:13,color:T.green}}>+{inv.rentabilidade}%</span>
            <button onClick={()=>setInvestimentos(p=>p.filter(x=>x.id!==inv.id))} style={{background:"none",border:`1px solid ${T.border}`,borderRadius:6,padding:"4px 8px",color:T.red,fontSize:11,cursor:"pointer"}}>✕</button>
          </div>
        ))}
      </div>

      <Modal open={show} onClose={()=>setShow(false)} title="Novo Ativo" T={T}>
        <Inp label="Nome do Ativo" value={form.nome} onChange={v=>setForm(f=>({...f,nome:v}))} placeholder="Ex: Tesouro Selic 2029" T={T}/>
        <Sel label="Tipo" value={form.tipo} onChange={v=>setForm(f=>({...f,tipo:v}))} options={["Renda Fixa","FII","Ações","Crypto","Outros"]} T={T}/>
        <div style={{display:"flex",gap:12}}>
          <Inp label="Valor Investido (R$)" value={form.valor} onChange={v=>setForm(f=>({...f,valor:v}))} type="number" T={T} half/>
          <Inp label="Rentabilidade (% a.a.)" value={form.rentabilidade} onChange={v=>setForm(f=>({...f,rentabilidade:v}))} type="number" T={T} half/>
        </div>
        <div style={{display:"flex",gap:10,justifyContent:"flex-end",marginTop:8}}>
          <Btn onClick={()=>setShow(false)} variant="secondary" T={T}>Cancelar</Btn>
          <Btn onClick={add} T={T}>Salvar</Btn>
        </div>
      </Modal>
    </div>
  );
}

// ─── TAB: PERFIL ────────────────────────────────────────────────────────────
function TabPerfil({T,perfil,setPerfil,theme,setTheme}){
  const [edit,setEdit]=useState(false);
  const [form,setForm]=useState(perfil);

  const save=()=>{ setPerfil(form); setEdit(false); };

  return(
    <div style={{animation:"fadeIn .4s ease"}}>
      <div style={{fontSize:9,color:T.textMuted,letterSpacing:2,textTransform:"uppercase",marginBottom:4}}>Configurações de</div>
      <h2 style={{fontFamily:"'Playfair Display',serif",fontSize:26,color:T.text,marginBottom:24}}>Perfil</h2>

      <div style={{display:"grid",gridTemplateColumns:"300px 1fr",gap:20}}>
        {/* Avatar card */}
        <div style={{display:"flex",flexDirection:"column",gap:16}}>
          <div style={{background:T.bgCard,border:`1px solid ${T.border}`,borderRadius:16,padding:28,textAlign:"center"}}>
            <div style={{width:80,height:80,borderRadius:"50%",background:`linear-gradient(135deg,${T.accent},${T.accent}88)`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:26,fontWeight:700,color:"#fff",margin:"0 auto 16px",fontFamily:"'Playfair Display',serif"}}>
              {perfil.avatar}
            </div>
            <div style={{fontFamily:"'Playfair Display',serif",fontSize:20,color:T.text,marginBottom:4}}>{perfil.nome}</div>
            <div style={{fontSize:12,color:T.textMuted,marginBottom:12}}>{perfil.email}</div>
            <Badge text={perfil.profissao} color={T.accent} bg={T.accentDim}/>
          </div>

          <div style={{background:T.bgCard,border:`1px solid ${T.border}`,borderRadius:12,padding:20}}>
            <div style={{fontSize:11,fontWeight:600,color:T.text,marginBottom:14}}>Aparência</div>
            <div style={{display:"flex",background:T.bg,border:`1px solid ${T.border}`,borderRadius:10,overflow:"hidden"}}>
              {["dark","white"].map(t=>(
                <button key={t} onClick={()=>setTheme(t)} style={{flex:1,padding:"10px",background:theme===t?T.accent:"transparent",color:theme===t?"#000":T.textSub,border:"none",cursor:"pointer",fontSize:12,fontWeight:600,transition:"all .2s"}}>
                  {t==="dark"?"◑ Dark":"◐ Light"}
                </button>
              ))}
            </div>
          </div>

          <div style={{background:T.bgCard,border:`1px solid ${T.border}`,borderRadius:12,padding:20}}>
            <div style={{fontSize:11,fontWeight:600,color:T.text,marginBottom:14}}>Resumo Financeiro</div>
            {[
              {l:"Salário",v:fmt(perfil.salario)},
              {l:"Meta de Poupança",v:fmt(perfil.meta_mensal)},
              {l:"Banco Principal",v:perfil.banco},
            ].map((item,i)=>(
              <div key={i} style={{display:"flex",justifyContent:"space-between",padding:"8px 0",borderBottom:i<2?`1px solid ${T.border}`:"none"}}>
                <span style={{fontSize:12,color:T.textSub}}>{item.l}</span>
                <span style={{fontSize:12,fontFamily:"'DM Mono',monospace",color:T.text}}>{item.v}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Edit form */}
        <div style={{background:T.bgCard,border:`1px solid ${T.border}`,borderRadius:16,padding:28}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:22}}>
            <div style={{fontFamily:"'Playfair Display',serif",fontSize:18,color:T.text}}>Informações Pessoais</div>
            {!edit?<Btn onClick={()=>setEdit(true)} variant="secondary" T={T} style={{fontSize:12,padding:"7px 16px"}}>✏ Editar</Btn>
              :<div style={{display:"flex",gap:8}}><Btn onClick={()=>setEdit(false)} variant="secondary" T={T} style={{fontSize:12,padding:"7px 14px"}}>Cancelar</Btn><Btn onClick={save} T={T} style={{fontSize:12,padding:"7px 16px"}}>Salvar</Btn></div>}
          </div>

          {edit?(
            <>
              <div style={{display:"flex",gap:12}}>
                <Inp label="Nome Completo" value={form.nome} onChange={v=>setForm(f=>({...f,nome:v}))} T={T} half/>
                <Inp label="Profissão" value={form.profissao} onChange={v=>setForm(f=>({...f,profissao:v}))} T={T} half/>
              </div>
              <div style={{display:"flex",gap:12}}>
                <Inp label="E-mail" value={form.email} onChange={v=>setForm(f=>({...f,email:v}))} type="email" T={T} half/>
                <Inp label="Telefone" value={form.telefone} onChange={v=>setForm(f=>({...f,telefone:v}))} T={T} half/>
              </div>
              <div style={{display:"flex",gap:12}}>
                <Inp label="Salário (R$)" value={form.salario} onChange={v=>setForm(f=>({...f,salario:v}))} type="number" T={T} half/>
                <Inp label="Meta Poupança/Mês (R$)" value={form.meta_mensal} onChange={v=>setForm(f=>({...f,meta_mensal:v}))} type="number" T={T} half/>
              </div>
              <div style={{display:"flex",gap:12}}>
                <Inp label="Banco Principal" value={form.banco} onChange={v=>setForm(f=>({...f,banco:v}))} T={T} half/>
                <Inp label="Nascimento" value={form.nascimento} onChange={v=>setForm(f=>({...f,nascimento:v}))} type="date" T={T} half/>
              </div>
              <Inp label="Iniciais (Avatar)" value={form.avatar} onChange={v=>setForm(f=>({...f,avatar:v.slice(0,2).toUpperCase()}))} placeholder="Ex: LF" T={T}/>
            </>
          ):(
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
              {[
                {l:"Nome",v:perfil.nome},{l:"E-mail",v:perfil.email},
                {l:"Telefone",v:perfil.telefone},{l:"Profissão",v:perfil.profissao},
                {l:"Salário",v:fmt(perfil.salario)},{l:"Meta Mensal",v:fmt(perfil.meta_mensal)},
                {l:"Banco",v:perfil.banco},{l:"Nascimento",v:perfil.nascimento},
                {l:"CPF",v:perfil.cpf},
              ].map((item,i)=>(
                <div key={i} style={{padding:"12px 0",borderBottom:`1px solid ${T.border}`}}>
                  <div style={{fontSize:9,color:T.textMuted,letterSpacing:2,textTransform:"uppercase",marginBottom:5}}>{item.l}</div>
                  <div style={{fontSize:14,color:T.text,fontWeight:400}}>{item.v}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── LANDING PAGE ────────────────────────────────────────────────────────────
function LandingPage({onLogin,onRegister}){
  const [scrolled,setScrolled]=useState(false);
  const [activeFeature,setActiveFeature]=useState(0);

  useEffect(()=>{
    const h=()=>setScrolled(window.scrollY>40);
    window.addEventListener("scroll",h);
    return()=>window.removeEventListener("scroll",h);
  },[]);

  useEffect(()=>{
    const t=setInterval(()=>setActiveFeature(f=>(f+1)%6),2800);
    return()=>clearInterval(t);
  },[]);

  const features=[
    {icon:"⇅",title:"Movimentações",desc:"Registre entradas e saídas com categorias inteligentes. Visualize seu fluxo de caixa em tempo real.",color:"#3B82F6"},
    {icon:"◌",title:"Gestão de Dívidas",desc:"Controle financiamentos, empréstimos e crediários. Acompanhe o progresso de cada pagamento.",color:"#E05555"},
    {icon:"◷",title:"Assinaturas",desc:"Nunca mais esqueça cobranças recorrentes. Visualize o impacto mensal e anual no seu orçamento.",color:"#9B59B6"},
    {icon:"◎",title:"Metas Financeiras",desc:"Defina objetivos e acompanhe o progresso. Adicione aportes e celebre cada conquista.",color:"#3A9E6A"},
    {icon:"▭",title:"Cartão de Crédito",desc:"Gerencie múltiplos cartões, faturas e gastos. Visualize o limite disponível de cada cartão.",color:"#818CF8"},
    {icon:"◈",title:"Investimentos",desc:"Acompanhe sua carteira de renda fixa, FIIs, ações e muito mais com gráficos detalhados.",color:"#60A5FA"},
  ];

  const stats=[
    {value:"R$ 0",label:"para começar"},
    {value:"8",label:"módulos completos"},
    {value:"100%",label:"seus dados, seu controle"},
    {value:"∞",label:"transações ilimitadas"},
  ];

  return(
    <div style={{minHeight:"100vh",background:"#000",fontFamily:"'DM Sans',sans-serif",color:"#EEF2FF",overflowX:"hidden"}}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,wght@0,300;0,400;0,500;0,600;1,400&family=DM+Mono:wght@300;400;500&family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400&display=swap');
        *{box-sizing:border-box;margin:0;padding:0;}
        ::-webkit-scrollbar{width:3px;}
        ::-webkit-scrollbar-thumb{background:rgba(59,130,246,0.3);border-radius:2px;}
        @keyframes fadeUp{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:translateY(0)}}
        @keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}
        @keyframes shimmer{0%{background-position:-200% 0}100%{background-position:200% 0}}
        @keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
        .fadeUp{animation:fadeUp .6s ease forwards;}
        .fadeUp2{animation:fadeUp .6s .15s ease both;}
        .fadeUp3{animation:fadeUp .6s .3s ease both;}
        .fadeUp4{animation:fadeUp .6s .45s ease both;}
        .float{animation:float 4s ease-in-out infinite;}
        .feat-card{transition:all .25s ease;cursor:pointer;}
        .feat-card:hover{transform:translateY(-4px);}
        .btn-primary{transition:all .2s ease;}
        .btn-primary:hover{transform:translateY(-1px);box-shadow:0 8px 24px rgba(59,130,246,0.4);}
        .btn-secondary:hover{background:rgba(59,130,246,0.1)!important;}
      `}</style>

      {/* NAV */}
      <nav style={{position:"fixed",top:0,left:0,right:0,zIndex:100,padding:"16px 48px",display:"flex",justifyContent:"space-between",alignItems:"center",background:scrolled?"rgba(0,0,0,0.92)":"transparent",borderBottom:scrolled?"1px solid rgba(255,255,255,0.06)":"none",backdropFilter:scrolled?"blur(16px)":"none",transition:"all .3s"}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <div style={{width:34,height:34,background:"linear-gradient(135deg,#3B82F6,#818CF8)",borderRadius:9,display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,fontWeight:800,color:"#fff",fontFamily:"'Playfair Display',serif"}}>F</div>
          <span style={{fontFamily:"'Playfair Display',serif",fontSize:18,letterSpacing:.3}}>FinanceApp</span>
        </div>
        <div style={{display:"flex",gap:32,fontSize:13,color:"rgba(255,255,255,0.5)"}}>
          {["Funcionalidades","Como Funciona","Preços"].map(l=>(
            <span key={l} style={{cursor:"pointer",transition:"color .2s"}} onMouseEnter={e=>e.target.style.color="#fff"} onMouseLeave={e=>e.target.style.color="rgba(255,255,255,0.5)"}>{l}</span>
          ))}
        </div>
        <div style={{display:"flex",gap:10}}>
          <button onClick={onLogin} className="btn-secondary" style={{background:"transparent",border:"1px solid rgba(255,255,255,0.15)",borderRadius:8,padding:"8px 20px",color:"#fff",fontSize:13,cursor:"pointer"}}>Entrar</button>
          <button onClick={onRegister} className="btn-primary" style={{background:"linear-gradient(135deg,#3B82F6,#2563EB)",border:"none",borderRadius:8,padding:"8px 20px",color:"#fff",fontSize:13,fontWeight:600,cursor:"pointer"}}>Começar grátis</button>
        </div>
      </nav>

      {/* HERO */}
      <section style={{minHeight:"100vh",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",textAlign:"center",padding:"120px 48px 80px",position:"relative",overflow:"hidden"}}>
        {/* bg orbs */}
        <div style={{position:"absolute",top:"20%",left:"10%",width:500,height:500,borderRadius:"50%",background:"radial-gradient(circle,rgba(59,130,246,0.12) 0%,transparent 70%)",pointerEvents:"none"}}/>
        <div style={{position:"absolute",bottom:"10%",right:"5%",width:400,height:400,borderRadius:"50%",background:"radial-gradient(circle,rgba(129,140,248,0.1) 0%,transparent 70%)",pointerEvents:"none"}}/>
        <div style={{position:"absolute",top:"50%",left:"50%",transform:"translate(-50%,-50%)",width:800,height:800,borderRadius:"50%",background:"radial-gradient(circle,rgba(59,130,246,0.04) 0%,transparent 60%)",pointerEvents:"none"}}/>

        <div className="fadeUp" style={{display:"inline-flex",alignItems:"center",gap:8,background:"rgba(59,130,246,0.1)",border:"1px solid rgba(59,130,246,0.25)",borderRadius:100,padding:"6px 16px",fontSize:11,color:"#60A5FA",letterSpacing:2,textTransform:"uppercase",marginBottom:28,fontFamily:"'DM Mono',monospace"}}>
          <span className="pulse" style={{width:6,height:6,borderRadius:"50%",background:"#3B82F6",display:"inline-block"}}/>
          Controle financeiro completo
        </div>

        <h1 className="fadeUp2" style={{fontFamily:"'Playfair Display',serif",fontSize:"clamp(38px,6vw,72px)",fontWeight:700,lineHeight:1.1,marginBottom:20,maxWidth:800}}>
          Sua vida financeira,<br/>
          <em style={{color:"#3B82F6",fontStyle:"italic"}}>organizada e sob controle</em>
        </h1>

        <p className="fadeUp3" style={{fontSize:"clamp(14px,2vw,18px)",color:"rgba(255,255,255,0.45)",maxWidth:560,lineHeight:1.7,marginBottom:40}}>
          Gerencie entradas, saídas, dívidas, assinaturas, metas, cartões e investimentos em um único lugar. Simples, visual e poderoso.
        </p>

        <div className="fadeUp4" style={{display:"flex",gap:14,flexWrap:"wrap",justifyContent:"center",marginBottom:64}}>
          <button onClick={onRegister} className="btn-primary" style={{background:"linear-gradient(135deg,#3B82F6,#2563EB)",border:"none",borderRadius:10,padding:"14px 32px",color:"#fff",fontSize:15,fontWeight:600,cursor:"pointer",display:"flex",alignItems:"center",gap:8}}>
            Começar agora — é grátis →
          </button>
          <button onClick={onLogin} style={{background:"rgba(255,255,255,0.04)",border:"1px solid rgba(255,255,255,0.1)",borderRadius:10,padding:"14px 28px",color:"rgba(255,255,255,0.7)",fontSize:15,cursor:"pointer",transition:"all .2s"}} onMouseEnter={e=>e.currentTarget.style.background="rgba(255,255,255,0.08)"} onMouseLeave={e=>e.currentTarget.style.background="rgba(255,255,255,0.04)"}>
            Já tenho conta
          </button>
        </div>

        {/* Stats */}
        <div className="fadeUp4" style={{display:"flex",gap:48,flexWrap:"wrap",justifyContent:"center"}}>
          {stats.map((s,i)=>(
            <div key={i} style={{textAlign:"center"}}>
              <div style={{fontFamily:"'Playfair Display',serif",fontSize:28,fontWeight:700,color:"#fff",marginBottom:2}}>{s.value}</div>
              <div style={{fontSize:11,color:"rgba(255,255,255,0.35)",letterSpacing:1,textTransform:"uppercase"}}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Mock dashboard preview */}
        <div className="float" style={{marginTop:72,width:"100%",maxWidth:900,background:"#0A0A0A",border:"1px solid rgba(255,255,255,0.07)",borderRadius:16,overflow:"hidden",boxShadow:"0 32px 80px rgba(0,0,0,0.8), 0 0 0 1px rgba(59,130,246,0.1)"}}>
          <div style={{background:"#080808",borderBottom:"1px solid rgba(255,255,255,0.05)",padding:"12px 20px",display:"flex",alignItems:"center",gap:8}}>
            {["#E05555","#E8874A","#3A9E6A"].map((c,i)=><div key={i} style={{width:10,height:10,borderRadius:"50%",background:c}}/>)}
            <div style={{flex:1,margin:"0 16px",background:"rgba(255,255,255,0.04)",borderRadius:4,height:22,display:"flex",alignItems:"center",justifyContent:"center"}}>
              <span style={{fontSize:10,color:"rgba(255,255,255,0.2)",fontFamily:"'DM Mono',monospace"}}>app.financeapp.com.br</span>
            </div>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"180px 1fr",minHeight:340}}>
            {/* fake sidebar */}
            <div style={{background:"#050505",borderRight:"1px solid rgba(255,255,255,0.05)",padding:"20px 0"}}>
              <div style={{padding:"0 16px 16px",display:"flex",alignItems:"center",gap:8}}>
                <div style={{width:26,height:26,background:"linear-gradient(135deg,#3B82F6,#818CF8)",borderRadius:6,flexShrink:0}}/>
                <div style={{height:8,background:"rgba(255,255,255,0.08)",borderRadius:4,flex:1}}/>
              </div>
              {[1,1,0,0,0,0,0,0].map((active,i)=>(
                <div key={i} style={{display:"flex",alignItems:"center",gap:8,padding:"9px 16px",background:active?"rgba(59,130,246,0.08)":"transparent",borderLeft:active?"2px solid #3B82F6":"2px solid transparent",marginBottom:2}}>
                  <div style={{width:14,height:14,borderRadius:3,background:active?"rgba(59,130,246,0.4)":"rgba(255,255,255,0.06)"}}/>
                  <div style={{height:7,background:active?"rgba(59,130,246,0.3)":"rgba(255,255,255,0.06)",borderRadius:3,width:`${50+i*7}%`}}/>
                </div>
              ))}
            </div>
            {/* fake content */}
            <div style={{padding:20,background:"#000"}}>
              <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:10,marginBottom:16}}>
                {["#3B82F6","#3A9E6A","#E05555","#818CF8"].map((c,i)=>(
                  <div key={i} style={{background:"#0C0C0C",border:"1px solid rgba(255,255,255,0.05)",borderRadius:10,padding:"14px"}}>
                    <div style={{height:7,background:"rgba(255,255,255,0.06)",borderRadius:3,width:"60%",marginBottom:10}}/>
                    <div style={{height:16,background:c+"22",borderRadius:4,width:"80%",marginBottom:6}}/>
                    <div style={{height:6,background:c+"33",borderRadius:3,width:"40%"}}/>
                  </div>
                ))}
              </div>
              <div style={{display:"grid",gridTemplateColumns:"2fr 1fr",gap:10}}>
                <div style={{background:"#0C0C0C",border:"1px solid rgba(255,255,255,0.05)",borderRadius:10,padding:"16px",height:140}}>
                  <div style={{height:7,background:"rgba(255,255,255,0.06)",borderRadius:3,width:"40%",marginBottom:16}}/>
                  <div style={{display:"flex",alignItems:"flex-end",gap:6,height:80}}>
                    {[60,80,50,90,70,100,75].map((h,i)=>(
                      <div key={i} style={{flex:1,display:"flex",flexDirection:"column",gap:3,alignItems:"center",height:"100%",justifyContent:"flex-end"}}>
                        <div style={{width:"100%",height:`${h*0.6}%`,background:"rgba(59,130,246,0.4)",borderRadius:"3px 3px 0 0"}}/>
                        <div style={{width:"100%",height:`${h*0.4}%`,background:"rgba(224,85,85,0.3)",borderRadius:"3px 3px 0 0"}}/>
                      </div>
                    ))}
                  </div>
                </div>
                <div style={{background:"#0C0C0C",border:"1px solid rgba(255,255,255,0.05)",borderRadius:10,padding:"16px"}}>
                  <div style={{height:7,background:"rgba(255,255,255,0.06)",borderRadius:3,width:"60%",marginBottom:14}}/>
                  {["#3B82F6","#3A9E6A","#818CF8","#E05555"].map((c,i)=>(
                    <div key={i} style={{marginBottom:8}}>
                      <div style={{height:5,background:"rgba(255,255,255,0.04)",borderRadius:4}}>
                        <div style={{height:5,width:`${[72,45,28,18][i]}%`,background:c,borderRadius:4}}/>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section style={{padding:"100px 48px",maxWidth:1100,margin:"0 auto"}}>
        <div style={{textAlign:"center",marginBottom:60}}>
          <div style={{fontSize:10,color:"#3B82F6",letterSpacing:3,textTransform:"uppercase",fontFamily:"'DM Mono',monospace",marginBottom:14}}>Funcionalidades</div>
          <h2 style={{fontFamily:"'Playfair Display',serif",fontSize:"clamp(28px,4vw,44px)",marginBottom:16}}>Tudo que você precisa para<br/><em style={{color:"#3B82F6"}}>dominar suas finanças</em></h2>
          <p style={{color:"rgba(255,255,255,0.4)",fontSize:15,maxWidth:500,margin:"0 auto"}}>Cada módulo foi pensado para ser simples de usar e poderoso o suficiente para cobrir todas as suas necessidades.</p>
        </div>

        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:16}}>
          {features.map((f,i)=>(
            <div key={i} className="feat-card" onClick={()=>setActiveFeature(i)} style={{background:activeFeature===i?"#0E1928":"#0C0C0C",border:`1px solid ${activeFeature===i?f.color+"44":"rgba(255,255,255,0.06)"}`,borderRadius:14,padding:24,transition:"all .25s"}}>
              <div style={{width:44,height:44,borderRadius:10,background:f.color+"18",display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,marginBottom:14,border:`1px solid ${f.color}22`}}>
                <span style={{color:f.color}}>{f.icon}</span>
              </div>
              <h3 style={{fontFamily:"'Playfair Display',serif",fontSize:17,marginBottom:8,color:activeFeature===i?f.color:"#EEF2FF"}}>{f.title}</h3>
              <p style={{fontSize:13,color:"rgba(255,255,255,0.4)",lineHeight:1.65}}>{f.desc}</p>
              {activeFeature===i&&<div style={{marginTop:14,fontSize:11,color:f.color,fontFamily:"'DM Mono',monospace",display:"flex",alignItems:"center",gap:4}}>Ver no app →</div>}
            </div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section style={{padding:"80px 48px",background:"#050505",borderTop:"1px solid rgba(255,255,255,0.04)",borderBottom:"1px solid rgba(255,255,255,0.04)"}}>
        <div style={{maxWidth:900,margin:"0 auto",textAlign:"center"}}>
          <div style={{fontSize:10,color:"#3B82F6",letterSpacing:3,textTransform:"uppercase",fontFamily:"'DM Mono',monospace",marginBottom:14}}>Como Funciona</div>
          <h2 style={{fontFamily:"'Playfair Display',serif",fontSize:"clamp(26px,3vw,40px)",marginBottom:56}}>Comece em <em style={{color:"#3B82F6"}}>3 passos simples</em></h2>
          <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:32}}>
            {[
              {n:"01",title:"Crie sua conta",desc:"Cadastro rápido e gratuito. Nenhum cartão de crédito necessário.",icon:"◉"},
              {n:"02",title:"Configure seu perfil",desc:"Adicione suas informações financeiras básicas e personalize o app.",icon:"◎"},
              {n:"03",title:"Tome controle",desc:"Registre movimentações, acompanhe metas e veja sua saúde financeira melhorar.",icon:"◈"},
            ].map((s,i)=>(
              <div key={i} style={{position:"relative"}}>
                {i<2&&<div style={{position:"absolute",top:24,left:"calc(50% + 40px)",right:"-50%",height:1,background:"linear-gradient(90deg,rgba(59,130,246,0.4),transparent)"}}/>}
                <div style={{width:48,height:48,borderRadius:"50%",background:"rgba(59,130,246,0.1)",border:"1px solid rgba(59,130,246,0.3)",display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 16px",fontSize:18,color:"#3B82F6"}}>{s.icon}</div>
                <div style={{fontFamily:"'DM Mono',monospace",fontSize:10,color:"rgba(59,130,246,0.5)",marginBottom:8,letterSpacing:2}}>{s.n}</div>
                <h3 style={{fontFamily:"'Playfair Display',serif",fontSize:18,marginBottom:8}}>{s.title}</h3>
                <p style={{fontSize:13,color:"rgba(255,255,255,0.4)",lineHeight:1.6}}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{padding:"100px 48px",textAlign:"center",position:"relative",overflow:"hidden"}}>
        <div style={{position:"absolute",top:"50%",left:"50%",transform:"translate(-50%,-50%)",width:600,height:600,borderRadius:"50%",background:"radial-gradient(circle,rgba(59,130,246,0.08) 0%,transparent 70%)",pointerEvents:"none"}}/>
        <div style={{fontSize:10,color:"#3B82F6",letterSpacing:3,textTransform:"uppercase",fontFamily:"'DM Mono',monospace",marginBottom:14}}>Comece hoje</div>
        <h2 style={{fontFamily:"'Playfair Display',serif",fontSize:"clamp(28px,4vw,52px)",marginBottom:16,maxWidth:600,margin:"0 auto 16px"}}>
          Pronto para ter controle das suas <em style={{color:"#3B82F6"}}>finanças?</em>
        </h2>
        <p style={{color:"rgba(255,255,255,0.4)",fontSize:15,marginBottom:36}}>Junte-se a quem já está no controle. Grátis para sempre.</p>
        <div style={{display:"flex",gap:14,justifyContent:"center",flexWrap:"wrap"}}>
          <button onClick={onRegister} className="btn-primary" style={{background:"linear-gradient(135deg,#3B82F6,#2563EB)",border:"none",borderRadius:10,padding:"15px 36px",color:"#fff",fontSize:15,fontWeight:600,cursor:"pointer"}}>
            Criar conta grátis →
          </button>
          <button onClick={onLogin} style={{background:"transparent",border:"1px solid rgba(255,255,255,0.12)",borderRadius:10,padding:"15px 28px",color:"rgba(255,255,255,0.6)",fontSize:15,cursor:"pointer",transition:"all .2s"}} onMouseEnter={e=>e.currentTarget.style.borderColor="rgba(59,130,246,0.4)"} onMouseLeave={e=>e.currentTarget.style.borderColor="rgba(255,255,255,0.12)"}>
            Já tenho conta
          </button>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{borderTop:"1px solid rgba(255,255,255,0.05)",padding:"32px 48px",display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:16}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <div style={{width:28,height:28,background:"linear-gradient(135deg,#3B82F6,#818CF8)",borderRadius:7,display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:800,color:"#fff",fontFamily:"'Playfair Display',serif"}}>F</div>
          <span style={{fontFamily:"'Playfair Display',serif",fontSize:14,color:"rgba(255,255,255,0.4)"}}>FinanceApp</span>
        </div>
        <span style={{fontSize:11,color:"rgba(255,255,255,0.2)"}}>© 2026 FinanceApp. Todos os direitos reservados.</span>
      </footer>
    </div>
  );
}

// ─── AUTH SCREEN ─────────────────────────────────────────────────────────────
// Google SVG icon
const GoogleIcon = () => (
  <svg width="18" height="18" viewBox="0 0 48 48">
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
    <path fill="none" d="M0 0h48v48H0z"/>
  </svg>
);

function AuthScreen({mode,onSuccess,onBack}){
  const [tab,setTab]=useState(mode);
  const [form,setForm]=useState({nome:"",email:"",senha:"",confirma:""});
  const [loading,setLoading]=useState(false);
  const [erro,setErro]=useState("");

  const submit=()=>{
    setErro("");
    if(!form.email||!form.senha){setErro("Preencha todos os campos."); return;}
    if(tab==="register"&&form.senha!==form.confirma){setErro("As senhas não conferem."); return;}
    if(tab==="register"&&!form.nome){setErro("Informe seu nome."); return;}
    setLoading(true);
    setTimeout(()=>{ setLoading(false); onSuccess(form.nome||form.email.split("@")[0]||"Usuário"); },1200);
  };

  const fieldStyle={width:"100%",background:"#080808",border:"1px solid rgba(255,255,255,0.08)",borderRadius:9,padding:"11px 14px",color:"#EEF2FF",fontSize:13,outline:"none",transition:"border-color .2s",fontFamily:"'DM Sans',sans-serif"};

  return(
    <div style={{minHeight:"100vh",background:"#000",display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"'DM Sans',sans-serif",position:"relative",overflow:"hidden"}}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=DM+Mono:wght@400&family=Playfair+Display:ital,wght@0,400;0,700;1,400&display=swap');
        *{box-sizing:border-box;margin:0;padding:0;}
        @keyframes fadeUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
        @keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
        @keyframes googlePulse{0%,100%{box-shadow:0 0 0 0 rgba(66,133,244,0)}50%{box-shadow:0 0 0 6px rgba(66,133,244,0.15)}}
        .google-btn{transition:all .2s ease!important;}
        .google-btn:hover{background:#1a1a1a!important;border-color:rgba(255,255,255,0.18)!important;transform:translateY(-1px);box-shadow:0 4px 16px rgba(0,0,0,0.4)!important;}
        .google-btn:active{transform:translateY(0)!important;}
      `}</style>

      {/* BG orbs */}
      <div style={{position:"absolute",top:"20%",left:"15%",width:400,height:400,borderRadius:"50%",background:"radial-gradient(circle,rgba(59,130,246,0.1) 0%,transparent 70%)",pointerEvents:"none"}}/>
      <div style={{position:"absolute",bottom:"15%",right:"10%",width:300,height:300,borderRadius:"50%",background:"radial-gradient(circle,rgba(129,140,248,0.08) 0%,transparent 70%)",pointerEvents:"none"}}/>
      <div style={{position:"absolute",top:"60%",left:"5%",width:200,height:200,borderRadius:"50%",background:"radial-gradient(circle,rgba(234,67,53,0.04) 0%,transparent 70%)",pointerEvents:"none"}}/>

      <div style={{width:460,animation:"fadeUp .5s ease",padding:"0 16px"}}>
        <button onClick={onBack} style={{background:"none",border:"none",color:"rgba(255,255,255,0.35)",fontSize:13,cursor:"pointer",marginBottom:28,display:"flex",alignItems:"center",gap:6,transition:"color .2s"}} onMouseEnter={e=>e.currentTarget.style.color="#fff"} onMouseLeave={e=>e.currentTarget.style.color="rgba(255,255,255,0.35)"}>
          ← Voltar ao início
        </button>

        <div style={{background:"#0C0C0C",border:"1px solid rgba(255,255,255,0.07)",borderRadius:20,padding:40,boxShadow:"0 32px 80px rgba(0,0,0,0.7)"}}>

          {/* Header */}
          <div style={{textAlign:"center",marginBottom:28}}>
            <div style={{width:50,height:50,background:"linear-gradient(135deg,#3B82F6,#818CF8)",borderRadius:13,display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,fontWeight:800,color:"#fff",margin:"0 auto 14px",fontFamily:"'Playfair Display',serif",boxShadow:"0 8px 24px rgba(59,130,246,0.3)"}}>F</div>
            <h1 style={{fontFamily:"'Playfair Display',serif",fontSize:23,marginBottom:5,color:"#EEF2FF"}}>
              {tab==="login"?"Bem-vindo de volta":"Criar sua conta"}
            </h1>
            <p style={{fontSize:13,color:"rgba(255,255,255,0.3)"}}>
              {tab==="login"?"Entre para acessar seu painel financeiro":"Comece gratuitamente, sem cartão de crédito"}
            </p>
          </div>

          {/* Google Button — requer integração real */}
          <div style={{marginBottom:20}}>
            <button
              disabled
              style={{width:"100%",background:"#111",border:"1px solid rgba(255,255,255,0.08)",borderRadius:10,padding:"12px 16px",color:"rgba(255,255,255,0.25)",fontSize:14,fontWeight:500,cursor:"not-allowed",display:"flex",alignItems:"center",justifyContent:"center",gap:10,fontFamily:"'DM Sans',sans-serif",opacity:.5}}
            >
              <GoogleIcon/>{tab==="login"?"Entrar com Google":"Cadastrar com Google"}
            </button>
            <div style={{marginTop:8,display:"flex",alignItems:"flex-start",gap:7,background:"rgba(59,130,246,0.06)",border:"1px solid rgba(59,130,246,0.15)",borderRadius:8,padding:"9px 12px"}}>
              <span style={{fontSize:13,flexShrink:0,marginTop:1}}>ℹ️</span>
              <p style={{fontSize:11,color:"rgba(255,255,255,0.35)",lineHeight:1.55}}>
                O login com Google requer configuração do <strong style={{color:"rgba(255,255,255,0.5)"}}>Google OAuth 2.0</strong> no Google Cloud Console e um backend real. Disponível após integração.
              </p>
            </div>
          </div>

          {/* Divider */}
          <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:20}}>
            <div style={{flex:1,height:1,background:"rgba(255,255,255,0.07)"}}/>
            <span style={{fontSize:11,color:"rgba(255,255,255,0.25)",letterSpacing:1,textTransform:"uppercase",whiteSpace:"nowrap"}}>ou continue com e-mail</span>
            <div style={{flex:1,height:1,background:"rgba(255,255,255,0.07)"}}/>
          </div>

          {/* Tab toggle */}
          <div style={{display:"flex",background:"#060606",border:"1px solid rgba(255,255,255,0.06)",borderRadius:10,padding:3,marginBottom:20}}>
            {["login","register"].map(t=>(
              <button key={t} onClick={()=>{setTab(t);setErro("");}} style={{flex:1,padding:"9px",background:tab===t?"#3B82F6":"transparent",color:tab===t?"#fff":"rgba(255,255,255,0.4)",border:"none",borderRadius:8,fontSize:13,fontWeight:600,cursor:"pointer",transition:"all .2s",fontFamily:"'DM Sans',sans-serif"}}>
                {t==="login"?"Entrar":"Cadastrar"}
              </button>
            ))}
          </div>

          {/* Fields */}
          {tab==="register"&&(
            <div style={{marginBottom:12}}>
              <label style={{display:"block",fontSize:9,color:"rgba(255,255,255,0.28)",letterSpacing:2,textTransform:"uppercase",marginBottom:6}}>Nome completo</label>
              <input value={form.nome} onChange={e=>setForm(f=>({...f,nome:e.target.value}))} placeholder="Seu nome" style={fieldStyle} onFocus={e=>e.target.style.borderColor="rgba(59,130,246,0.5)"} onBlur={e=>e.target.style.borderColor="rgba(255,255,255,0.08)"}/>
            </div>
          )}

          <div style={{marginBottom:12}}>
            <label style={{display:"block",fontSize:9,color:"rgba(255,255,255,0.28)",letterSpacing:2,textTransform:"uppercase",marginBottom:6}}>E-mail</label>
            <input value={form.email} onChange={e=>setForm(f=>({...f,email:e.target.value}))} type="email" placeholder="seu@email.com" style={fieldStyle} onFocus={e=>e.target.style.borderColor="rgba(59,130,246,0.5)"} onBlur={e=>e.target.style.borderColor="rgba(255,255,255,0.08)"}/>
          </div>

          <div style={{marginBottom:tab==="register"?12:20}}>
            <div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}>
              <label style={{fontSize:9,color:"rgba(255,255,255,0.28)",letterSpacing:2,textTransform:"uppercase"}}>Senha</label>
              {tab==="login"&&<span style={{fontSize:11,color:"#3B82F6",cursor:"pointer"}}>Esqueceu?</span>}
            </div>
            <input value={form.senha} onChange={e=>setForm(f=>({...f,senha:e.target.value}))} type="password" placeholder="••••••••" onKeyDown={e=>e.key==="Enter"&&tab==="login"&&submit()} style={fieldStyle} onFocus={e=>e.target.style.borderColor="rgba(59,130,246,0.5)"} onBlur={e=>e.target.style.borderColor="rgba(255,255,255,0.08)"}/>
          </div>

          {tab==="register"&&(
            <div style={{marginBottom:20}}>
              <label style={{display:"block",fontSize:9,color:"rgba(255,255,255,0.28)",letterSpacing:2,textTransform:"uppercase",marginBottom:6}}>Confirmar senha</label>
              <input value={form.confirma} onChange={e=>setForm(f=>({...f,confirma:e.target.value}))} type="password" placeholder="••••••••" onKeyDown={e=>e.key==="Enter"&&submit()} style={fieldStyle} onFocus={e=>e.target.style.borderColor="rgba(59,130,246,0.5)"} onBlur={e=>e.target.style.borderColor="rgba(255,255,255,0.08)"}/>
            </div>
          )}

          {erro&&(
            <div style={{background:"rgba(224,85,85,0.08)",border:"1px solid rgba(224,85,85,0.25)",borderRadius:8,padding:"10px 14px",fontSize:12,color:"#E05555",marginBottom:14,display:"flex",alignItems:"center",gap:8}}>
              <span>⚠</span>{erro}
            </div>
          )}

          {/* Submit */}
          <button onClick={submit} disabled={loading||loadingGoogle} style={{width:"100%",background:"linear-gradient(135deg,#3B82F6,#2563EB)",border:"none",borderRadius:10,padding:"13px",color:"#fff",fontSize:14,fontWeight:600,cursor:loading?"not-allowed":"pointer",opacity:loading?.7:1,transition:"all .2s",display:"flex",alignItems:"center",justifyContent:"center",gap:8,fontFamily:"'DM Sans',sans-serif",boxShadow:"0 4px 16px rgba(59,130,246,0.3)"}}>
            {loading
              ? <><span style={{width:14,height:14,border:"2px solid rgba(255,255,255,0.3)",borderTopColor:"#fff",borderRadius:"50%",display:"inline-block",animation:"spin .7s linear infinite"}}/>Aguarde...</>
              : (tab==="login"?"Entrar no painel →":"Criar minha conta →")
            }
          </button>

          {/* Terms for register */}
          {tab==="register"&&(
            <p style={{textAlign:"center",marginTop:14,fontSize:11,color:"rgba(255,255,255,0.2)",lineHeight:1.5}}>
              Ao criar sua conta você concorda com os{" "}
              <span style={{color:"#3B82F6",cursor:"pointer"}}>Termos de Uso</span> e{" "}
              <span style={{color:"#3B82F6",cursor:"pointer"}}>Política de Privacidade</span>
            </p>
          )}
        </div>

        {/* Security note */}
        <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:20,marginTop:20,flexWrap:"wrap"}}>
          {["🔒 Dados seguros","🇧🇷 100% em português","✨ Grátis para sempre"].map((t,i)=>(
            <span key={i} style={{fontSize:11,color:"rgba(255,255,255,0.2)"}}>{t}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── MAIN APP ────────────────────────────────────────────────────────────────
// ─── STORAGE HELPERS ──────────────────────────────────────────────────────────
const LS = {
  get:(k,fb)=>{ try{ const v=localStorage.getItem(k); return v?JSON.parse(v):fb; }catch{ return fb; } },
  set:(k,v)=>{ try{ localStorage.setItem(k,JSON.stringify(v)); }catch{} },
};

export default function App(){
  const [screen,setScreen]=useState(()=>LS.get("fa_screen","landing"));
  const [theme,setTheme]=useState(()=>LS.get("fa_theme","dark"));
  const [nav,setNav]=useState("visao");
  const [sidebarOpen,setSidebarOpen]=useState(false);
  const [movs,setMovs]=useState(()=>LS.get("fa_movs",seedMovs));
  const [dividas,setDividas]=useState(()=>LS.get("fa_dividas",seedDividas));
  const [assinaturas,setAssinaturas]=useState(()=>LS.get("fa_assinaturas",seedAssinaturas));
  const [metas,setMetas]=useState(()=>LS.get("fa_metas",seedMetas));
  const [cartoes,setCartoes]=useState(()=>LS.get("fa_cartoes",seedCartao));
  const [investimentos,setInvestimentos]=useState(()=>LS.get("fa_investimentos",seedInvestimentos));
  const [perfil,setPerfil]=useState(()=>LS.get("fa_perfil",seedPerfil));

  // Persist all state to localStorage
  useEffect(()=>LS.set("fa_screen",screen),[screen]);
  useEffect(()=>LS.set("fa_theme",theme),[theme]);
  useEffect(()=>LS.set("fa_movs",movs),[movs]);
  useEffect(()=>LS.set("fa_dividas",dividas),[dividas]);
  useEffect(()=>LS.set("fa_assinaturas",assinaturas),[assinaturas]);
  useEffect(()=>LS.set("fa_metas",metas),[metas]);
  useEffect(()=>LS.set("fa_cartoes",cartoes),[cartoes]);
  useEffect(()=>LS.set("fa_investimentos",investimentos),[investimentos]);
  useEffect(()=>LS.set("fa_perfil",perfil),[perfil]);

  // Close sidebar on nav change (mobile)
  const goNav=(id)=>{ setNav(id); setSidebarOpen(false); };

  const T=THEMES[theme];

  if(screen==="landing") return <LandingPage onLogin={()=>setScreen("login")} onRegister={()=>setScreen("register")}/>;
  if(screen==="login"||screen==="register") return(
    <AuthScreen mode={screen}
      onSuccess={(nome)=>{
        setPerfil(p=>({...p,nome,avatar:nome.split(" ").map(n=>n[0]).join("").slice(0,2).toUpperCase()}));
        setScreen("app");
      }}
      onBack={()=>setScreen("landing")}
    />
  );

  const NAV=[
    {id:"visao",label:"Visão Geral",icon:"◈"},
    {id:"movs",label:"Movimentações",icon:"⇅"},
    {id:"dividas",label:"Dívidas",icon:"◌"},
    {id:"assinaturas",label:"Assinaturas",icon:"◷"},
    {id:"metas",label:"Metas",icon:"◎"},
    {id:"cartao",label:"Cartões",icon:"▭"},
    {id:"investimentos",label:"Investimentos",icon:"◈"},
    {id:"perfil",label:"Perfil",icon:"◉"},
  ];

  const logout=()=>{ LS.set("fa_screen","landing"); setScreen("landing"); setSidebarOpen(false); };

  const SidebarContent=(
    <>
      <div style={{padding:"0 20px 20px"}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
          <div style={{display:"flex",alignItems:"center",gap:10}}>
            <div style={{width:34,height:34,background:`linear-gradient(135deg,${T.accent},${T.accent}77)`,borderRadius:9,display:"flex",alignItems:"center",justifyContent:"center",fontSize:15,fontWeight:800,color:"#fff",fontFamily:"'Playfair Display',serif",flexShrink:0}}>F</div>
            <div>
              <div style={{fontFamily:"'Playfair Display',serif",fontSize:16,color:T.text,letterSpacing:.3,lineHeight:1}}>FinanceApp</div>
              <div style={{fontSize:8,color:T.textMuted,letterSpacing:2,textTransform:"uppercase"}}>Gerenciador</div>
            </div>
          </div>
          {/* Close btn mobile */}
          <button onClick={()=>setSidebarOpen(false)} style={{display:"none",background:"none",border:"none",color:T.textMuted,fontSize:20,cursor:"pointer",padding:4}} className="mobile-close">✕</button>
        </div>
      </div>

      <div style={{height:1,background:`linear-gradient(90deg,transparent,${T.accent}44,transparent)`,margin:"0 20px 16px"}}/>

      <div style={{flex:1,overflowY:"auto"}}>
        {NAV.map(item=>(
          <div key={item.id} onClick={()=>goNav(item.id)} style={{display:"flex",alignItems:"center",gap:11,padding:"11px 20px",color:nav===item.id?T.accent:T.textMuted,borderLeft:nav===item.id?`2px solid ${T.accent}`:"2px solid transparent",background:nav===item.id?T.accentDim:"transparent",fontSize:13,fontWeight:nav===item.id?500:400,cursor:"pointer",transition:"all .18s",userSelect:"none"}}>
            <span style={{fontSize:15,opacity:.9}}>{item.icon}</span>
            {item.label}
          </div>
        ))}
      </div>

      <div style={{padding:"0 18px 8px"}}>
        <div style={{height:1,background:`linear-gradient(90deg,transparent,${T.accent}44,transparent)`,marginBottom:14}}/>
        <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:12}}>
          <div style={{width:34,height:34,borderRadius:"50%",background:`linear-gradient(135deg,${T.accent},${T.accent}66)`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,color:"#fff",fontWeight:800,flexShrink:0}}>{perfil.avatar}</div>
          <div style={{flex:1,minWidth:0}}>
            <div style={{fontSize:12,fontWeight:500,color:T.text,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{perfil.nome}</div>
            <div style={{fontSize:10,color:T.textMuted}}>{perfil.profissao}</div>
          </div>
        </div>
        <div style={{display:"flex",background:T.bgCard,border:`1px solid ${T.border}`,borderRadius:8,overflow:"hidden",marginBottom:8}}>
          {["dark","white"].map(t=>(
            <button key={t} onClick={()=>setTheme(t)} style={{flex:1,background:theme===t?T.accent:"transparent",color:theme===t?"#fff":T.textMuted,border:"none",padding:"7px 0",fontSize:11,cursor:"pointer",transition:"all .2s",fontWeight:600}}>
              {t==="dark"?"◑ Dark":"◐ Light"}
            </button>
          ))}
        </div>
        <button onClick={logout} style={{width:"100%",background:"transparent",border:`1px solid ${T.border}`,borderRadius:8,padding:"8px 0",fontSize:12,color:T.textMuted,cursor:"pointer",transition:"all .2s"}}
          onMouseEnter={e=>{e.currentTarget.style.borderColor="rgba(224,85,85,0.4)";e.currentTarget.style.color="#E05555"}}
          onMouseLeave={e=>{e.currentTarget.style.borderColor=T.border;e.currentTarget.style.color=T.textMuted}}>
          Sair
        </button>
      </div>
    </>
  );

  return(
    <div style={{minHeight:"100vh",background:T.bg,fontFamily:"'DM Sans',sans-serif",color:T.text,display:"flex"}}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,wght@0,300;0,400;0,500;0,600;1,400&family=DM+Mono:wght@300;400;500&family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400&display=swap');
        *{box-sizing:border-box;margin:0;padding:0;}
        ::-webkit-scrollbar{width:3px;}
        ::-webkit-scrollbar-track{background:transparent;}
        ::-webkit-scrollbar-thumb{background:rgba(128,128,128,0.15);border-radius:2px;}
        @keyframes fadeIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
        @keyframes slideIn{from{transform:translateX(-100%)}to{transform:translateX(0)}}
        input,select,button{font-family:'DM Sans',sans-serif;}
        input[type=number]::-webkit-inner-spin-button{opacity:.4}

        /* ── DESKTOP ── */
        .sidebar-desktop{display:flex;}
        .sidebar-mobile-overlay{display:none;}
        .topbar-mobile{display:none;}
        .main-content{margin-left:218px;padding:36px 36px 48px 38px;}
        .mobile-close{display:none!important;}

        /* ── MOBILE ── */
        @media(max-width:768px){
          .sidebar-desktop{display:none!important;}
          .topbar-mobile{display:flex!important;}
          .main-content{margin-left:0!important;padding:16px 16px 100px 16px!important;}
          .sidebar-mobile-overlay{
            display:flex!important;
            position:fixed;inset:0;z-index:300;
            background:rgba(0,0,0,0.6);
            backdrop-filter:blur(4px);
          }
          .sidebar-mobile-drawer{
            width:280px;height:100%;display:flex;flex-direction:column;
            padding:56px 0 16px;
            animation:slideIn .25s ease;
          }
          .mobile-close{display:flex!important;}
          .grid-4{grid-template-columns:repeat(2,1fr)!important;}
          .grid-2{grid-template-columns:1fr!important;}
          .grid-3{grid-template-columns:1fr!important;}
          .grid-cart{grid-template-columns:1fr!important;}
          .hide-mobile{display:none!important;}
          .chart-h{height:140px!important;}
          .kpi-val{font-size:20px!important;}
        }

        /* ── BOTTOM NAV (mobile) ── */
        .bottom-nav{display:none;}
        @media(max-width:768px){
          .bottom-nav{
            display:flex!important;
            position:fixed;bottom:0;left:0;right:0;
            background:${T.bgSidebar};
            border-top:1px solid ${T.border};
            z-index:200;
            padding:8px 0 max(8px,env(safe-area-inset-bottom));
          }
        }
      `}</style>

      {/* ── DESKTOP SIDEBAR ── */}
      <div className="sidebar-desktop" style={{width:218,background:T.bgSidebar,borderRight:`1px solid ${T.border}`,flexDirection:"column",padding:"26px 0",position:"fixed",top:0,left:0,bottom:0,zIndex:100}}>
        {SidebarContent}
      </div>

      {/* ── MOBILE TOP BAR ── */}
      <div className="topbar-mobile" style={{display:"none",position:"fixed",top:0,left:0,right:0,zIndex:200,height:56,background:T.bgSidebar,borderBottom:`1px solid ${T.border}`,alignItems:"center",justifyContent:"space-between",padding:"0 16px"}}>
        <button onClick={()=>setSidebarOpen(true)} style={{background:"none",border:"none",color:T.text,fontSize:22,cursor:"pointer",padding:4,display:"flex",alignItems:"center"}}>☰</button>
        <div style={{display:"flex",alignItems:"center",gap:8}}>
          <div style={{width:26,height:26,background:`linear-gradient(135deg,${T.accent},${T.accent}77)`,borderRadius:7,display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:800,color:"#fff",fontFamily:"'Playfair Display',serif"}}>F</div>
          <span style={{fontFamily:"'Playfair Display',serif",fontSize:15,color:T.text}}>FinanceApp</span>
        </div>
        <div style={{width:34,height:34,borderRadius:"50%",background:T.accentDim,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,color:T.accent,fontWeight:800}}>{perfil.avatar}</div>
      </div>

      {/* ── MOBILE SIDEBAR OVERLAY ── */}
      {sidebarOpen&&(
        <div className="sidebar-mobile-overlay" onClick={()=>setSidebarOpen(false)}>
          <div className="sidebar-mobile-drawer" style={{background:T.bgSidebar,borderRight:`1px solid ${T.border}`}} onClick={e=>e.stopPropagation()}>
            <button onClick={()=>setSidebarOpen(false)} style={{position:"absolute",top:16,right:16,background:"none",border:"none",color:T.textMuted,fontSize:20,cursor:"pointer"}}>✕</button>
            {SidebarContent}
          </div>
        </div>
      )}

      {/* ── MAIN CONTENT ── */}
      <div className="main-content" style={{flex:1,overflowY:"auto",maxHeight:"100vh"}}>
        {/* mobile top spacing */}
        <div style={{height:0}} className="mobile-topbar-spacer"/>
        {nav==="visao"        &&<TabVisao T={T} movs={movs} dividas={dividas} assinaturas={assinaturas} metas={metas} cartao={cartoes} investimentos={investimentos}/>}
        {nav==="movs"         &&<TabMovs T={T} movs={movs} setMovs={setMovs}/>}
        {nav==="dividas"      &&<TabDividas T={T} dividas={dividas} setDividas={setDividas}/>}
        {nav==="assinaturas"  &&<TabAssinaturas T={T} assinaturas={assinaturas} setAssinaturas={setAssinaturas}/>}
        {nav==="metas"        &&<TabMetas T={T} metas={metas} setMetas={setMetas}/>}
        {nav==="cartao"       &&<TabCartao T={T} cartoes={cartoes} setCartoes={setCartoes}/>}
        {nav==="investimentos" &&<TabInvestimentos T={T} investimentos={investimentos} setInvestimentos={setInvestimentos}/>}
        {nav==="perfil"       &&<TabPerfil T={T} perfil={perfil} setPerfil={setPerfil} theme={theme} setTheme={setTheme}/>}
      </div>

      {/* ── BOTTOM NAV (mobile only) ── */}
      <div className="bottom-nav">
        {NAV.slice(0,5).map(item=>(
          <button key={item.id} onClick={()=>goNav(item.id)} style={{flex:1,background:"none",border:"none",display:"flex",flexDirection:"column",alignItems:"center",gap:3,padding:"6px 2px",cursor:"pointer",color:nav===item.id?T.accent:T.textMuted,transition:"color .15s",fontSize:10}}>
            <span style={{fontSize:18}}>{item.icon}</span>
            <span style={{fontSize:9,fontWeight:nav===item.id?600:400,whiteSpace:"nowrap"}}>{item.label.split(" ")[0]}</span>
          </button>
        ))}
        <button onClick={()=>goNav("perfil")} style={{flex:1,background:"none",border:"none",display:"flex",flexDirection:"column",alignItems:"center",gap:3,padding:"6px 2px",cursor:"pointer",color:nav==="perfil"?T.accent:T.textMuted,transition:"color .15s"}}>
          <div style={{width:22,height:22,borderRadius:"50%",background:nav==="perfil"?T.accent:T.accentDim,display:"flex",alignItems:"center",justifyContent:"center",fontSize:9,color:nav==="perfil"?"#fff":T.accent,fontWeight:800}}>{perfil.avatar}</div>
          <span style={{fontSize:9,fontWeight:nav==="perfil"?600:400,color:nav==="perfil"?T.accent:T.textMuted}}>Perfil</span>
        </button>
      </div>

      <style>{`
        @media(max-width:768px){
          .main-content{padding-top:72px!important;}
          .topbar-mobile{display:flex!important;}
          .bottom-nav{background:${T.bgSidebar};border-top-color:${T.border};}
        }
      `}</style>
    </div>
  );
}
