const dias=["Seg","Ter","Qua","Qui","Sex","Sáb","Dom"];
// Cada sequência = dia (0=Seg ... 5=Sáb) em que começa a folga de 2 dias, semana a semana.
// Cada sequência = dia (0=Seg ... 5=Sáb) em que começa a folga de 2 dias, semana a semana.
const G1=[5,0], G2=[0,5];                 // motos: alterna Sáb/Dom e Seg/Ter
const E1=[5,0,5,2], E2=[0,5,2,5], E3=[5,2,5,0], E4=[2,5,0,5]; // carros: ciclo de 4 semanas; Eq.1 e Eq.3 folgam Sáb/Dom nas semanas 1 e 3, Eq.2 e Eq.4 nas semanas 2 e 4 (fins de semana intercalados; Eq.1 e Eq.2 nunca no mesmo dia)
const R1=[5,1,3], R2=[1,3,5], R3=[3,5,1]; // interno: Sáb/Dom, Ter/Qua e Qui/Sex rodiziam entre os 3
const secoes=[
 {t:"Equipes de campo (5 equipes)",campo:true,n:4,rows:[
  ["Equipe A","Carro – escreva os nomes",E1],["Equipe B","Carro – escreva os nomes",E2],
  ["Equipe C","Carro – escreva os nomes",E3],["Equipe D","Carro – escreva os nomes",E4],
  ["Equipe E","Carro – escreva os nomes",[0,5,3,5]]]},
 {t:"Motos (2)",n:2,rows:[["Moto A","(escreva o nome)",G1],["Moto B","(escreva o nome)",G2]]},
 {t:"Interno – Suporte (2 a 3 por dia)",n:3,rows:[["Suporte A","(escreva o nome)",R1],["Suporte B","(escreva o nome)",R2],["Suporte C","(escreva o nome)",R3]]},
 {t:"Interno – Financeiro (2 a 3 por dia)",n:3,rows:[["Financeiro A","(escreva o nome)",R1],["Financeiro B","(escreva o nome)",R2],["Financeiro C","(escreva o nome)",R3]]}
];
function padrao(seq,w){const d=seq[(w-1)%seq.length];if(d==='SD')return dias.map((_,i)=>(i===4||i===6)?0:1);return dias.map((_,i)=>(i===d||i===d+1)?0:1)}
// ---------- Calendário: semanas de segunda a domingo, ciclo contínuo ----------
const MESES=["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];
const INICIO_PADRAO="2027-01-04";
const DIA=86400000; // contas em UTC para não sofrer com fuso ou horário de verão
const iso=t=>new Date(t).toISOString().slice(0,10);
const lerData=s=>Date.parse(s+"T00:00:00Z");
const segundaDe=t=>t-((new Date(t).getUTCDay()+6)%7)*DIA;
const dm=t=>iso(t).slice(8,10)+"/"+iso(t).slice(5,7);
const dma=t=>dm(t)+"/"+iso(t).slice(0,4);
// a semana pertence ao mês em que cai a sua quinta-feira
function segundasDoMes(ano,mes){
 const out=[];let s=segundaDe(Date.UTC(ano,mes,1));
 if(new Date(s+3*DIA).getUTCMonth()!==mes)s+=7*DIA;
 for(;new Date(s+3*DIA).getUTCMonth()===mes;s+=7*DIA)out.push(s);
 return out;
}
// número da semana contado desde o início (1, 2, 3...); padrao() aplica o tamanho de cada rodízio
const numeroSemana=s=>Math.round((s-lerData(estado.inicio))/(7*DIA))+1;
const semanasDaEscala=(ano,mes)=>segundasDoMes(ano,mes).filter(s=>numeroSemana(s)>=1);
const pos=(w,t)=>((w-1)%t)+1;
const mesVisto=()=>({ano:+document.getElementById("ano").value,mes:+document.getElementById("mes").value});
function par(d){return d==='SM'?"Dom/Seg":(dias[d]+"/"+dias[d+1])}
function folgaSabDom(sec,w){ // quem folga sábado e domingo na semana w do ciclo
 const out=[];
 sec.rows.forEach(r=>{const p=padrao(r[2],w);if(!p[5]&&!p[6]){const nm=r[0];if(!out.includes(nm))out.push(nm)}});
 return out.join(", ")||"–";
}
function resumo(ano,mes,semanas){
 let h=`<h2>Escala de ${MESES[mes]} de ${ano}</h2><div class="ex"><b>Período:</b> ${dma(semanas[0])} a ${dma(semanas[semanas.length-1]+6*DIA)} (${semanas.length} semanas)
 <div class="wrap"><table class="q"><tr><th>Semana do mês</th><th>Datas</th><th>Carros<br>(rodízio de 4)</th><th>Motos<br>(rodízio de 2)</th><th>Suporte e financeiro<br>(rodízio de 3)</th><th>Equipes de campo que folgam sáb/dom</th><th>Suporte que folga sáb/dom</th><th>Financeiro que folga sáb/dom</th></tr>`;
 semanas.forEach((s,k)=>{const w=numeroSemana(s);
  h+=`<tr><td class="l">Semana ${k+1}</td><td>${dm(s)} a ${dm(s+6*DIA)}</td><td>${pos(w,4)} de 4</td><td>${pos(w,2)} de 2</td><td>${pos(w,3)} de 3</td><td>${folgaSabDom(secoes[0],w)}</td><td>${folgaSabDom(secoes[2],w)}</td><td>${folgaSabDom(secoes[3],w)}</td></tr>`});
 return h+"</table></div></div>";
}
function visaoAnual(ano){
 let h=`<div class="wrap"><table class="q"><tr><th>Mês</th><th>Período</th><th>Semanas</th><th>Carros<br>começam na</th><th>Motos<br>começam na</th><th>Suporte e financeiro<br>começam na</th></tr>`;
 MESES.forEach((nome,m)=>{const s=semanasDaEscala(ano,m);
  if(!s.length){h+=`<tr><td class="l">${nome}</td><td colspan="5">antes da data de início</td></tr>`;return}
  const w=numeroSemana(s[0]);
  h+=`<tr><td class="l">${nome}</td><td>${dma(s[0])} a ${dma(s[s.length-1]+6*DIA)}</td><td>${s.length}</td><td>${pos(w,4)}</td><td>${pos(w,2)}</td><td>${pos(w,3)}</td></tr>`});
 return h+"</table></div>";
}
function quadros(){
 let h=`<h2>Quadro dos rodízios (para entender cada grupo)</h2>
 <div class="ex"><b>Suporte e financeiro – rodízio de 3 semanas.</b> Cada letra passa pelos 3 pares de folga e, na 4ª semana, volta ao par da 1ª. Exemplo: a letra A folga sáb/dom na semana 1, ter/qua na semana 2, qui/sex na semana 3 e só volta a folgar sáb/dom na semana 4. O rodízio continua de um mês para o outro e de um ano para o outro.
 <div class="wrap"><table class="q"><tr><th>Semana do rodízio</th><th>Letra A</th><th>Letra B</th><th>Letra C</th></tr>`;
 for(let w=1;w<=3;w++){h+=`<tr><td class="l">Semana ${w}</td>`+[0,1,2].map(i=>`<td>${par(secoes[2].rows[i][2][(w-1)%3])}</td>`).join("")+"</tr>"}
 h+=`</table></div></div>
 <div class="ex"><b>Carros – rodízio de 4 semanas.</b> Vale para as equipes A a E. As equipes A e C folgam sáb/dom nas semanas 1 e 3, e as equipes B, D e E nas semanas 2 e 4. Depois de 4 semanas o desenho se repete.
 <div class="wrap"><table class="q"><tr><th>Semana do rodízio</th><th>Equipe A</th><th>Equipe B</th><th>Equipe C</th><th>Equipe D</th><th>Equipe E</th></tr>`;
 const eqs=[secoes[0].rows[0][2],secoes[0].rows[1][2],secoes[0].rows[2][2],secoes[0].rows[3][2],secoes[0].rows[4][2]];
 for(let w=1;w<=4;w++){h+=`<tr><td class="l">Semana ${w}</td>`+eqs.map(q=>`<td>${par(q[(w-1)%q.length])}</td>`).join("")+"</tr>"}
 h+=`</table></div></div>
 <div class="ex"><b>Motos – rodízio de 2 semanas.</b> A Moto A e a Moto B alternam entre sáb/dom e seg/ter a cada semana.</div>`;
 return h;
}
function render(){
 const {ano,mes}=mesVisto();
 const semanas=semanasDaEscala(ano,mes);
 document.getElementById("anual").innerHTML=visaoAnual(ano);
 if(!semanas.length){document.getElementById("semanas").innerHTML=`<div class="ex">${MESES[mes]} de ${ano} é anterior à data de início do ciclo (${dma(lerData(estado.inicio))}).</div>`;return}
 let html=resumo(ano,mes,semanas);
 semanas.forEach((seg,k)=>{
  const w=numeroSemana(seg);
  html+=`<h2>Semana ${k+1} · ${dm(seg)} a ${dm(seg+6*DIA)} <span class="detalhe-semana">— carros e motos: rodízio ${((w-1)%4)+1}/4 e ${((w-1)%2)+1}/2 · suporte e financeiro: rodízio ${((w-1)%3)+1}/3</span></h2><div class="wrap"><table><tr><th>Funcionário</th><th>Equipe</th>${dias.map((d,i)=>`<th>${d}<br><small>${dm(seg+i*DIA)}</small></th>`).join("")}</tr>`;
  secoes.forEach(s=>{
   html+=`<tr class="sep"><td colspan="9">${s.t}${s.n?` &nbsp;·&nbsp; <span class="texto-normal">semana ${((w-1)%s.n)+1} de ${s.n} do rodízio${s.campo?" (Equipes A a E)":""}</span>`:""}</td></tr>`;
   const tot=[0,0,0,0,0,0,0], eqs={};
   s.rows.forEach(r=>{
    const p=padrao(r[2],w);
    html+=`<tr><td class="nome">${r[0]}</td><td class="eq">${esc(nomeDe(r))}</td>`+p.map(v=>`<td class="${v?'T':'F'}">${v?'T':'F'}</td>`).join("")+"</tr>";
    p.forEach((v,i)=>{tot[i]+=v; if(s.campo&&v){(eqs[r[0]]=eqs[r[0]]||{})[i]=1}});
   });
   if(!s.campo)html+=`<tr class="cnt"><td class="nome" colspan="2">Pessoas trabalhando</td>${tot.map(n=>`<td>${n}</td>`).join("")}</tr>`;
   if(s.campo){const c=[0,0,0,0,0,0,0];Object.values(eqs).forEach(o=>Object.keys(o).forEach(i=>c[i]++));
    html+=`<tr class="cnt"><td class="nome" colspan="2">Equipes de campo trabalhando</td>${c.map(n=>`<td>${n}</td>`).join("")}</tr>`;}
  });
  html+="</table></div>";
 });
 document.getElementById("semanas").innerHTML=html;
}
// ---------- Sorteio ----------
const CHAVE="escala5x2_sorteio_v3";
const GRUPOS=[
 {id:"carros",t:"Carros (até 3 pessoas por equipe)",sec:0,pessoas:3},
 {id:"motos",t:"Motos",sec:1,pessoas:1},
 {id:"suporte",t:"Suporte",sec:2,pessoas:1},
 {id:"financeiro",t:"Financeiro",sec:3,pessoas:1}];
// cada sorteio vale a partir da segunda-feira "de" até o próximo sorteio
let estado={campos:{},inicio:INICIO_PADRAO,sorteios:[]};
try{const g=JSON.parse(localStorage.getItem(CHAVE));if(g&&g.campos&&g.sorteios)estado=g;
 else{const a=JSON.parse(localStorage.getItem("escala5x2_sorteio_v2"));if(a&&a.campos)estado.campos=a.campos}}catch(e){}
function sorteioDe(segunda){return estado.sorteios.filter(x=>x.de<=iso(segunda)).pop()||null}
function sorteioVisto(){const {ano,mes}=mesVisto();const s=semanasDaEscala(ano,mes);return s.length?sorteioDe(s[0]):null}
function salvar(){try{localStorage.setItem(CHAVE,JSON.stringify(estado))}catch(e){}}
function esc(t){return String(t).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";")}
function nomeDe(r){const s=sorteioVisto();return (s&&s.res[r[0]])||r[1]}
function titulo(g,i){
 if(g.id!=="carros")return `${g.t} – pessoa ${i+1}`;
 return i<2?`Equipe Fusão ${i+1}`:`Equipe ${i+1}`;
}
function montarCampos(){
 document.getElementById("campos").innerHTML=GRUPOS.map(g=>`<h3>${g.t}</h3><div class="grade">`+secoes[g.sec].rows.map((_,i)=>
  `<fieldset class="${g.id==="carros"&&i<2?"fusao":""}"><legend>${titulo(g,i)}</legend>`+
  Array.from({length:g.pessoas},(_,p)=>{const k=`${g.id}-${i}-${p}`;const rot=g.pessoas>1?`Pessoa ${p+1}`:"Nome";
   return `<input data-k="${k}" value="${esc(estado.campos[k]||"")}" placeholder="${rot}" aria-label="${titulo(g,i)} – ${rot}" maxlength="30" autocomplete="off">`}).join("")+
  "</fieldset>").join("")+"</div>").join("");
}
function acaso(n){ // inteiro de 0 a n-1, sem viés
 const a=new Uint32Array(1),lim=Math.floor(4294967296/n)*n;
 do{crypto.getRandomValues(a)}while(a[0]>=lim);
 return a[0]%n;
}
function embaralhar(v){const a=[...v];for(let i=a.length-1;i>0;i--){const j=acaso(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
function diasFolga(seq){const s=new Set();seq.forEach((d,w)=>{s.add(w+"-"+d);s.add(w+"-"+(d+1))});return s}
function coincide(a,b){const x=diasFolga(a);return [...diasFolga(b)].some(d=>x.has(d))}
function gerarSorteio(){
 const res={};
 GRUPOS.forEach(g=>{
  const rows=secoes[g.sec].rows;
  let letras; // letras[i] = linha da escala recebida pela equipe/pessoa i
  do{letras=embaralhar(rows.map((_,i)=>i))}while(g.id==="carros"&&coincide(rows[letras[0]][2],rows[letras[1]][2]));
  letras.forEach((linha,i)=>{
   const nomes=Array.from({length:g.pessoas},(_,p)=>(estado.campos[`${g.id}-${i}-${p}`]||"").trim()).filter(Boolean);
   let texto=nomes.join(", ");
   if(g.id==="carros"&&i<2)texto=`Equipe Fusão ${i+1}`+(texto?`: ${texto}`:"");
   if(texto)res[rows[linha][0]]=texto;
  });
  if(g.id==="carros")res._fusao=[rows[letras[0]][0],rows[letras[1]][0]];
 });
 return res;
}
function mostrarResultado(){
 const el=document.getElementById("resultado"),s=sorteioVisto();
 if(!s){el.innerHTML="";return}
 let h=`<div class="ex"><b>Sorteio em vigor</b> – vale a partir de ${dma(lerData(s.de))} (feito em ${esc(s.quando)})<div class="wrap"><table class="q">`;
 secoes.forEach(x=>x.rows.forEach(r=>{h+=`<tr><td class="l">${r[0]}</td><td>${esc(s.res[r[0]]||"(sem nome)")}</td></tr>`}));
 el.innerHTML=h+"</table></div></div>";
}
function avisar(t,cor){const a=document.getElementById("aviso");a.textContent=t;a.style.color=cor||"#17642a"}
document.getElementById("campos").addEventListener("input",e=>{
 estado.campos[e.target.dataset.k]=e.target.value;salvar();
 if(estado.sorteios.length)avisar("Nomes alterados: a escala só muda depois de um novo sorteio.","#8a5300");
});
function atualizar(){render();mostrarResultado()}
document.getElementById("btSortear").addEventListener("click",()=>{
 const {ano,mes}=mesVisto(),s=semanasDaEscala(ano,mes);
 if(!s.length){avisar("Escolha um mês a partir da data de início.","#a3281b");return}
 const de=iso(s[0]),depois=estado.sorteios.find(x=>x.de>de);
 let msg=`O sorteio valerá a partir de ${dma(s[0])}`+(depois?` até a véspera de ${dma(lerData(depois.de))}`:" em diante")+".";
 if(estado.sorteios.some(x=>x.de===de))msg+=" Ele substituirá o sorteio que já começa nessa data.";
 if(estado.sorteios.some(x=>x.de!==de))msg+=" Confira os dias seguidos de trabalho nas trocas de sorteio.";
 if(!confirm(msg+" Continuar?"))return;
 estado.sorteios=estado.sorteios.filter(x=>x.de!==de).concat({de,res:gerarSorteio(),quando:new Date().toLocaleString("pt-BR")}).sort((a,b)=>a.de.localeCompare(b.de));
 salvar();atualizar();avisar("Sorteio feito. A escala abaixo já está preenchida.");
 document.getElementById("resultado").scrollIntoView({behavior:"smooth"});
});
document.getElementById("btLimpar").addEventListener("click",()=>{
 const s=sorteioVisto();
 if(!s){avisar("Não há sorteio neste mês.","#8a5300");return}
 if(!confirm(`Apagar o sorteio que vale a partir de ${dma(lerData(s.de))}? Isso afeta todos os meses em que ele está em vigor.`))return;
 estado.sorteios=estado.sorteios.filter(x=>x.de!==s.de);salvar();atualizar();avisar("Sorteio apagado.");
});
document.getElementById("btPdf").addEventListener("click",()=>window.print());

// ---------- Seleção de mês, ano e início ----------
function montarSeletores(ano,mes){
 const primeiro=new Date(lerData(estado.inicio)+3*DIA).getUTCFullYear();
 document.getElementById("mes").innerHTML=MESES.map((n,i)=>`<option value="${i}">${n}</option>`).join("");
 const ultimo=Math.max(primeiro,ano)+10;
 let o="";for(let a=primeiro;a<=ultimo;a++)o+=`<option value="${a}">${a}</option>`;
 document.getElementById("ano").innerHTML=o;
 document.getElementById("ano").value=Math.max(ano,primeiro);
 document.getElementById("mes").value=mes;
 document.getElementById("inicio").value=estado.inicio;
}
function mesInicial(){ // mês atual ou, se o ciclo ainda não começou, o mês do início
 const hoje=new Date(),q=new Date(lerData(estado.inicio)+3*DIA);
 const a=hoje.getFullYear(),m=hoje.getMonth();
 return a*12+m>=q.getUTCFullYear()*12+q.getUTCMonth()?[a,m]:[q.getUTCFullYear(),q.getUTCMonth()];
}
function mudarMes(passo){
 const {ano,mes}=mesVisto(),t=ano*12+mes+passo,a=Math.floor(t/12),m=t-a*12;
 if(!semanasDaEscala(a,m).length)return;
 montarSeletores(a,m);atualizar();
}
document.getElementById("mes").addEventListener("change",atualizar);
document.getElementById("ano").addEventListener("change",atualizar);
document.getElementById("btAnterior").addEventListener("click",()=>mudarMes(-1));
document.getElementById("btProximo").addEventListener("click",()=>mudarMes(1));
document.getElementById("inicio").addEventListener("change",e=>{
 const t=lerData(e.target.value);
 if(isNaN(t)||t<lerData("2020-01-01")){e.target.value=estado.inicio;return}
 const novo=iso(segundaDe(t));
 if(novo===estado.inicio){e.target.value=novo;return}
 if(!confirm(`O ciclo passará a começar em ${dma(lerData(novo))}. Isso recalcula as escalas de todos os meses. Continuar?`)){e.target.value=estado.inicio;return}
 estado.inicio=novo;salvar();montarSeletores(...mesInicial());atualizar();
});
montarCampos();
montarSeletores(...mesInicial());
document.getElementById("quadro").innerHTML=quadros();
atualizar();
document.addEventListener("click",e=>{
 const c=e.target;
 if(c.tagName=="TD"&&(c.classList.contains("T")||c.classList.contains("F"))){
  const t=c.classList.contains("T");c.className=t?"F":"T";c.textContent=t?"F":"T";
 }
});
