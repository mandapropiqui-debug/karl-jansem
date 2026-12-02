/* Karl Jansem - biolink. Sem listeners de scroll na janela: tudo por IntersectionObserver, ResizeObserver e eventos de ponteiro. */
(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
var WA='https://wa.me/5586994641069';
var ic=function(n){return '<svg class="ic"><use href="#i-'+n+'"/></svg>'};
var clamp=function(v,a,b){return Math.min(b,Math.max(a,v))};
var TAU=Math.PI*2;

function fit(c){
  var r=c.getBoundingClientRect(),d=Math.min(window.devicePixelRatio||1,2);
  var w=Math.max(1,Math.round(r.width)),h=Math.max(1,Math.round(r.height));
  if(c.width!==Math.round(w*d)||c.height!==Math.round(h*d)){c.width=Math.round(w*d);c.height=Math.round(h*d)}
  var x=c.getContext('2d');x.setTransform(d,0,0,d,0,0);
  return {x:x,w:w,h:h};
}
/* laço de animação que só roda enquanto o elemento está na tela */
function loop(el,draw){
  var on=false,run=false,last=0;
  function step(t){
    if(!on){run=false;return}
    var dt=Math.min(.05,(t-last)/1000||.016);last=t;
    draw(t/1000,dt);requestAnimationFrame(step);
  }
  new IntersectionObserver(function(es){
    on=es[0].isIntersecting;
    if(on&&!run){run=true;last=performance.now();requestAnimationFrame(step)}
  }).observe(el);
}
function count(el,to,dec,dur){
  if(!el)return;dur=dur||1400;var t0=performance.now();
  function f(t){var p=clamp((t-t0)/dur,0,1),e=1-Math.pow(1-p,3),v=to*e;
    el.textContent=dec?v.toFixed(dec).replace('.',','):Math.round(v);
    if(p<1)requestAnimationFrame(f)}
  if(RM){el.textContent=dec?to.toFixed(dec).replace('.',','):to;return}
  requestAnimationFrame(f);
}
function once(el,cb,th){
  var io=new IntersectionObserver(function(es){if(es[0].isIntersecting){io.disconnect();cb()}},{threshold:th||.3});io.observe(el);
}

/* ---------- WhatsApp: mensagens em linhas separadas ---------- */
$$('[data-wa]').forEach(function(a){
  a.href=WA+'?text='+a.getAttribute('data-wa').split('%0A').map(function(s){return encodeURIComponent(s)}).join('%0A');
  a.target='_blank';a.rel='noopener';
});

/* ---------- reveal: as pecas entram se montando ---------- */
var revealIO=null,revealEls=[];
(function(){
  /* marca blocos grandes e distribui direcoes e atrasos por grupo */
  $$('.sec .wrap > *').forEach(function(e){
    if(e.classList.contains('rv')||e.tagName==='SCRIPT'||e.tagName==='STYLE')return;
    if(e.closest('.links,.chips,#tri,.lens-wrap'))return;
    e.classList.add('rv');
  });
  var dirs=['','l','r','z','u'];
  $$('.sec').forEach(function(sec){
    var groups=new Map();
    sec.querySelectorAll('.rv').forEach(function(e){
      var p=e.parentElement;if(!groups.has(p))groups.set(p,[]);groups.get(p).push(e);
    });
    groups.forEach(function(arr){
      arr.forEach(function(e,i){
        if(!/--d/.test(e.getAttribute('style')||''))e.style.setProperty('--d',Math.min(i*0.08,0.56)+'s');
        if(!/\b(l|r|z|u)\b/.test(e.className)){
          var inLinks=e.parentElement.classList.contains('links');
          var d=inLinks?(i%2?'r':'l'):e.parentElement.classList.contains('chips')?'z':dirs[(i+1)%5];
          if(d)e.classList.add(d);
        }
      });
    });
  });
  $$('.links .rv').forEach(function(e,i){e.classList.remove('l','r','z','u');e.classList.add(i%2?'r':'l')});
  $$('.chips .rv, .chip').forEach(function(e){e.classList.add('rv','z')});
  $$('.chips .chip').forEach(function(e,i){e.style.setProperty('--d',(.1+i*.07)+'s')});
  revealEls=$$('.rv');
})();
function armReveal(){
  var els=revealEls;
  if(!('IntersectionObserver' in window)){els.forEach(function(e){e.classList.add('in')});return}
  if(revealIO)revealIO.disconnect();
  revealIO=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');revealIO.unobserve(e.target)}})},{threshold:.1,rootMargin:'0px 0px -5% 0px'});
  els.forEach(function(e){if(!e.classList.contains('in'))revealIO.observe(e)});
}
setTimeout(function(){revealEls.forEach(function(e){e.classList.add('in')})},60000);

/* ---------- mascote (emblema da logo) ---------- */
var mascot=$('#mascot'),mbub=$('#mbub'),corners=['bl','tr','br','tl'],ci=0,mLast=0,mOn=false,mTm;
function say(txt){
  var now=Date.now();
  if(!mOn||now-mLast<6600||mascot.classList.contains('show'))return;
  mLast=now;mascot.className='mascot '+corners[ci%4];ci++;mbub.textContent=txt;
  void mascot.offsetWidth;mascot.classList.add('show');
  clearTimeout(mTm);mTm=setTimeout(function(){mascot.classList.remove('show')},4300);
}
var LINES={links:'Oi! Aqui o movimento vira leitura.',triagem:'Gire o corpo e marque onde incomoda.',laudo:'Arraste a lente. Laudo não é sentença.',lesao:'Role devagar. A carga vai subindo.',frentes:'Escolha a sua frente de cuidado.',corredores:'Onde o seu pé toca o chão?',pnf:'Degrau por degrau, até o PNF 4A.',casos:'Filtre por região ou esporte.',opinioes:'5,0 no Google, com nome de quem foi.',faq:'Toque na pergunta e eu respondo.',contato:'Assine o mural e me chame.',parceiros:'Na mesma raia: quem corre junto.'};

/* ---------- menu: acende conforme a seção ---------- */
var MAP={links:'links',triagem:'triagem',laudo:'laudo',lesao:'laudo',frentes:'corredores',corredores:'corredores',pnf:'corredores',casos:'casos',opinioes:'casos',faq:'faq',contato:'contato',parceiros:'contato'};
(function(){
  var links=$$('#menu a');
  var io=new IntersectionObserver(function(es){es.forEach(function(e){
    if(!e.isIntersecting)return;
    var s=e.target.getAttribute('data-s'),g=MAP[s];
    links.forEach(function(a){a.classList.toggle('act',a.getAttribute('data-g')===g)});
    say(LINES[s]);
  })},{rootMargin:'-45% 0px -50% 0px'});
  $$('[data-s]').forEach(function(s){io.observe(s)});
})();

/* ---------- abertura: goniômetro no joelho ---------- */
var opened=false;
function openSite(){
  if(opened)return;opened=true;
  document.body.classList.remove('locked');
  $('#abertura').classList.add('out');
  $('#menu').classList.add('on');
  window.scrollTo(0,0);
  setTimeout(armReveal,280);
  setTimeout(function(){$('#abertura').style.display='none';mOn=true;setTimeout(function(){say(LINES.links)},900);
    var h=location.hash.slice(1);if(h&&PRESETS[h]){applyPreset(h);var t=$('#triagem');if(t)t.scrollIntoView()}
  },950);
}
var DESK=window.matchMedia&&matchMedia('(min-width:1024px)').matches;
if(DESK){$('#abertura').style.display='none';openSite()}
(function(){
  var c=$('#knee');if(!c)return;
  var HIP={x:170,y:28},KNEE={x:170,y:150},L1=122,L2=132;
  var pts=[];
  function seg(len,w0,w1,rows,cols,part){
    for(var i=0;i<=rows;i++){var t=i/rows,w=w0+(w1-w0)*t,n=Math.max(2,Math.round(cols*(w/w0)));
      for(var j=0;j<n;j++){pts.push({p:part,t:t*len,u:(j/(n-1)-.5)*w})}}
  }
  seg(L1,40,30,17,8,0);seg(L2,30,20,17,6,1);
  var phi=14*Math.PI/180,touched=false,drag=false,hold=0,done=false,tw=null,flash=0;
  var DEG=Math.PI/180;
  function pointerPhi(e){
    var r=c.getBoundingClientRect(),s=r.width/340;
    var dx=(e.clientX-r.left)/s-KNEE.x,dy=(e.clientY-r.top)/s-KNEE.y;
    return clamp(Math.atan2(-dx,dy),0,130*DEG);
  }
  c.addEventListener('pointerdown',function(e){if(done||tw)return;drag=true;touched=true;c.setPointerCapture(e.pointerId);phi=pointerPhi(e);c.style.cursor='grabbing'});
  c.addEventListener('pointermove',function(e){if(drag&&!done)phi=pointerPhi(e)});
  function up(){drag=false;c.style.cursor='grab'}
  c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
  c.addEventListener('keydown',function(e){if(e.key==='ArrowLeft'||e.key==='ArrowUp'){phi=clamp(phi+5*DEG,0,130*DEG);touched=true}if(e.key==='ArrowRight'||e.key==='ArrowDown'){phi=clamp(phi-5*DEG,0,130*DEG);touched=true}});
  c.setAttribute('tabindex','0');
  function tapAuto(){
    if(done||tw)return;touched=true;tw={from:phi,t:0};
  }
  $('#kneeTap').addEventListener('click',tapAuto);
  $('#skip').addEventListener('click',function(e){e.preventDefault();openSite()});
  loop(c,function(t,dt){
    var f=fit(c),x=f.x,s=f.w/340;
    x.clearRect(0,0,f.w,f.h);
    if(!touched&&!tw)phi=(14+10*Math.sin(t*1.7))*DEG;
    if(tw){tw.t+=dt/.9;var p=clamp(tw.t,0,1),e=1-Math.pow(1-p,3);phi=tw.from+(90*DEG-tw.from)*e;if(p>=1){tw=null;hold=1;}}
    var deg=phi/DEG;
    if(!done){if(Math.abs(deg-90)<=6&&!drag||Math.abs(deg-90)<=6&&drag){hold+=dt}else hold=0;
      if(hold>.32){done=true;flash=1;$('#abertura').classList.add('flash');if(navigator.vibrate)navigator.vibrate(15);setTimeout(openSite,520)}}
    if(flash>0)flash=Math.max(0,flash-dt*1.6);
    var ok=Math.abs(deg-90)<=6;
    /* arco */
    var cx=KNEE.x*s,cy=KNEE.y*s,R=96*s;
    x.lineWidth=1.2;x.strokeStyle='rgba(255,255,255,.22)';x.beginPath();x.arc(cx,cy,R,Math.PI/2,Math.PI/2+130*DEG);x.stroke();
    for(var d=0;d<=130;d+=10){var a=Math.PI/2+d*DEG,big=d%30===0;
      x.strokeStyle=d===90?'#f26b38':'rgba(255,255,255,'+(big?.6:.28)+')';x.lineWidth=d===90?2.4:1.2;
      x.beginPath();x.moveTo(cx+Math.cos(a)*(R-(big?9:5)*s),cy+Math.sin(a)*(R-(big?9:5)*s));x.lineTo(cx+Math.cos(a)*(R+(d===90?10:4)*s),cy+Math.sin(a)*(R+(d===90?10:4)*s));x.stroke();
      if(big){x.fillStyle=d===90?'#ff9466':'rgba(255,255,255,.55)';x.font='600 '+(11*s)+'px IBM Plex Sans,sans-serif';x.textAlign='center';x.textBaseline='middle';
        x.fillText(d+'°',cx+Math.cos(a)*(R+22*s),cy+Math.sin(a)*(R+22*s))}}
    /* arco preenchido */
    x.strokeStyle=ok?'#f26b38':'rgba(242,107,56,.65)';x.lineWidth=4*s;x.lineCap='round';
    x.beginPath();x.arc(cx,cy,R-16*s,Math.PI/2,Math.PI/2+phi);x.stroke();x.lineCap='butt';
    /* malha de pontos: coxa e canela */
    var cs=Math.cos(phi),sn=Math.sin(phi);
    for(var i=0;i<pts.length;i++){var q=pts[i],px,py;
      if(q.p===0){px=HIP.x+q.u;py=HIP.y+q.t}
      else{px=KNEE.x+(-sn)*q.t+cs*q.u;py=KNEE.y+cs*q.t+sn*q.u}
      var near=q.p===1&&q.t>L2-30;
      x.fillStyle=near?'rgba(255,148,102,.95)':'rgba(236,239,241,'+(.55+.2*Math.sin(t*2+i))+')';
      x.beginPath();x.arc(px*s,py*s,(near?2.3:1.7)*s,0,TAU);x.fill()}
    /* articulação */
    for(var k=0;k<14;k++){var aa=k/14*TAU+t*.6;x.fillStyle='rgba(242,107,56,.9)';x.beginPath();x.arc(cx+Math.cos(aa)*17*s,cy+Math.sin(aa)*17*s,2*s,0,TAU);x.fill()}
    /* pé: alça */
    var ex=KNEE.x+(-sn)*(L2+10),ey=KNEE.y+cs*(L2+10);
    x.strokeStyle=ok?'#fff':'#f26b38';x.lineWidth=2*s;x.beginPath();x.arc(ex*s,ey*s,(15+3*Math.sin(t*4))*s,0,TAU);x.stroke();
    x.fillStyle=ok?'#fff':'#f26b38';x.beginPath();x.arc(ex*s,ey*s,8*s,0,TAU);x.fill();
    /* leitura */
    x.textAlign='left';x.textBaseline='alphabetic';x.fillStyle=ok?'#ff9466':'#fff';x.font='900 '+(44*s)+'px Red Hat Display,sans-serif';
    x.fillText(Math.round(deg)+'°',8*s,64*s);
    x.fillStyle='rgba(255,255,255,.55)';x.font='500 '+(12*s)+'px IBM Plex Sans,sans-serif';x.fillText(ok?'Marca atingida':'Alvo: 90°',10*s,84*s);
    
  });
})();

/* ---------- campo de pontos do hero ---------- */
(function(){
  var c=$('#field');if(!c)return;
  var mx=-999,my=-999,rip=[];
  function pos(e){var r=c.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top}
  var hp=c.parentElement;
  hp.addEventListener('pointermove',pos);
  hp.addEventListener('pointerdown',function(e){pos(e);rip.push({x:mx,y:my,t:0})});
  hp.addEventListener('pointerleave',function(){mx=my=-999});
  loop(c,function(t,dt){
    var f=fit(c),x=f.x,G=20;
    x.clearRect(0,0,f.w,f.h);
    for(var i=0;i<rip.length;i++){rip[i].t+=dt;}
    rip=rip.filter(function(r){return r.t<1.4});
    var top=f.h*.38;
    for(var gy=G/2;gy<f.h;gy+=G){
      for(var gx=G/2;gx<f.w;gx+=G){
        var ox=0,oy=0,w=.18+.1*Math.sin(gx*.03+t*1.2+gy*.02),hot=0;
        var dx=gx-mx,dy=gy-my,d=Math.sqrt(dx*dx+dy*dy);
        if(d<110){var k=(1-d/110);ox+=dx/d*k*16;oy+=dy/d*k*16;hot=k}
        for(var j=0;j<rip.length;j++){var r=rip[j],rr=r.t*190,dd=Math.sqrt((gx-r.x)*(gx-r.x)+(gy-r.y)*(gy-r.y));var df=Math.abs(dd-rr);if(df<26){var kk=(1-df/26)*(1-r.t/1.4);ox+=(gx-r.x)/(dd||1)*kk*12;oy+=(gy-r.y)/(dd||1)*kk*12;hot=Math.max(hot,kk)}}
        var fade=1;
        x.fillStyle=hot>.05?'rgba(255,148,102,'+(.4+hot*.6)+')':'rgba(255,255,255,'+w*fade+')';
        x.beginPath();x.arc(gx+ox,gy+oy,1.2+hot*1.6,0,TAU);x.fill();
      }
    }
  });
})();

/* ---------- Mapa da sua dor ---------- */
var REG={pescoco:'Pescoço',ombro:'Ombro',biceps:'Bíceps',braco:'Braço',punho:'Punho e mão',coluna:'Tórax',lombar:'Lombar',quadril:'Quadril',coxa:'Coxa',joelho:'Joelho',canela:'Canela',tornozelo:'Tornozelo e pé',neuro:'Neurológico (AVC, TCE, equilíbrio)'};
var TIMES=['Poucos dias','Algumas semanas','1 a 3 meses','3 a 6 meses','6 meses a 1 ano','Mais de 1 ano'];
var CAUSES=[['corrida','Treino','person-simple-run'],['cirurgia','Cirurgia','bandaids'],['queda','Queda ou trauma','warning'],['trabalho','Trabalho e postura','armchair'],['avc','Neuro','brain'],['nao','Não sei','question']];
var GOALS=[['correr','Correr'],['treinar','Treinar'],['trabalhar','Trabalhar sem dor'],['andar','Andar com segurança'],['outro','Outro']];
var FLAGS=[['f1','Perda súbita de força ou da fala'],['f2','Perda de controle da urina ou das fezes, ou dormência na região íntima'],['f3','Trauma forte recente'],['f4','Febre com dor intensa'],['d1','Dormência em alguma região específica do corpo']];
var SOFT={d1:1};
function redFlags(){return S.flags.filter(function(f){return !SOFT[f]})}
var PLACES={clinica:'Espaço em Teresina',casa:'Em casa (domiciliar)'};
var S;
function goalsTxt(){return GOALS.filter(function(g){return S.goals.indexOf(g[0])>-1}).map(function(g){return g[1]}).join(', ')}
function resetS(){S={region:null,intensity:null,time:null,cause:null,goals:[],place:null,flags:[],none:false}}
resetS();
var PRESETS={esportiva:1,marcha:1,corrida:1,joelho:1,coluna:1,'dor-cronica':1,recovery:1,'pos-cirurgico':1,neuro:1,domiciliar:1,idosos:1};
function applyPreset(n){
  resetS();
  if(n==='corrida'){S.cause='corrida';S.goals=['correr']}
  if(n==='esportiva'){S.cause='corrida';S.goals=['treinar']}
  if(n==='marcha')S.goals=['andar'];
  if(n==='joelho')S.region='joelho';
  if(n==='coluna')S.region='lombar';
  if(n==='dor-cronica'){S.region='lombar';S.cause='nao'}
  if(n==='recovery'){S.cause='corrida';S.goals=['treinar']}
  if(n==='pos-cirurgico')S.cause='cirurgia';
  if(n==='neuro'){S.region='neuro';S.cause='avc'}
  if(n==='domiciliar')S.place='casa';
  if(n==='idosos')S.goals=['andar'];
  idx=0;if($('#tri'))render();
}
document.addEventListener('click',function(e){
  var a=e.target.closest&&e.target.closest('[data-preset]');
  if(a){applyPreset(a.getAttribute('data-preset'))}
});

/* corpo 3D de pontos */
var BODY=[];
function ring(y,rx,rz,n,reg,cx,cz){cx=cx||0;cz=cz||0;for(var i=0;i<n;i++){var a=i/n*TAU+y*.7;BODY.push({x:cx+Math.cos(a)*rx,y:y,z:cz+Math.sin(a)*rz,r:reg})}}
(function(){
  [[4,3.2],[6.5,4.6],[9,4.8],[11.5,3.6]].forEach(function(p){ring(p[0],p[1],p[1]*.9,12,null)});
  ring(14,2.5,2.5,9,'pescoco');ring(16.5,2.7,2.7,9,'pescoco');
  ring(19,13,4,22,'ombro');ring(21.5,12,4.6,20,'ombro');
  [[24.5,10.5],[27.5,10],[30.5,9.6]].forEach(function(p){ring(p[0],p[1],5.5,20,'coluna')});
  [[33.5,9.2],[36.5,8.8],[39.5,9],[42.5,9.6]].forEach(function(p){ring(p[0],p[1],5,18,'lombar')});
  [[45.5,11],[48.5,11.5],[51.5,11]].forEach(function(p){ring(p[0],p[1],5.8,20,'quadril')});
  [-1,1].forEach(function(sd){
    [20,23,26,29,32].forEach(function(y,i){ring(y,2.6,2.6,8,i<2?'ombro':'biceps',sd*15.5)});
    [35,38,41,44,47,50].forEach(function(y,i){ring(y,2.1,2.1,7,i<3?'braco':'punho',sd*(16+(y-34)*.07))});
    [54,57,60,63].forEach(function(y,i){ring(y,4.6-i*.25,4.6-i*.25,10,'coxa',sd*5.6)});
    [66,69,72].forEach(function(y){ring(y,3.3,3.3,9,'joelho',sd*5.2)});
    [75,78,81,84,87].forEach(function(y,i){ring(y,2.9-i*.15,2.9-i*.15,8,'canela',sd*5)});
    [90,92.5].forEach(function(y){ring(y,2,2,8,'tornozelo',sd*5)});
    [95,97.5].forEach(function(y){ring(y,2.4,4.2,8,'tornozelo',sd*5,1.8)});
  });
})();

var idx=0,tdone=false;
var STEPS=[
  {q:'Onde está sua <b>dor</b>?',h:'Arraste para girar o corpo. Toque na região.',ok:function(){return !!S.region},pick:function(){return S.region?REG[S.region]:''}},
  {q:'Qual a <b>intensidade</b>?',h:'Gire o botão de 0 (nada) a 10 (máxima).',ok:function(){return S.intensity!=null},pick:function(){return S.intensity!=null?S.intensity+'/10':''}},
  {q:'Há <b>quanto tempo</b>?',h:'Arraste a régua até o período.',ok:function(){return S.time!=null},pick:function(){return S.time!=null?TIMES[S.time]:''}},
  {q:'Como <b>começou</b>?',h:'Escolha o que mais se aproxima.',ok:function(){return !!S.cause},pick:function(){var c=CAUSES.filter(function(c){return c[0]===S.cause})[0];return c?c[1]:''}},
  {q:'Quero <b>voltar a</b>…',h:'Toque nas paradas. Pode marcar mais de uma.',ok:function(){return S.goals.length>0},pick:function(){return goalsTxt()}},
  {q:'Onde prefere <b>ser atendido</b>?',h:'Deslize a chave.',ok:function(){return !!S.place},pick:function(){return S.place?PLACES[S.place]:''}},
  {q:'Algum <b>sinal de alerta</b>?',h:'Marque se algum destes aconteceu.',ok:function(){return S.flags.length>0||S.none},pick:function(){return S.flags.length?S.flags.length+' marcado(s)':(S.none?'Nenhum':'')}}
];
var body=$('#triBody'),nextB=$('#triNext'),backB=$('#triBack'),stepL=$('#triStep'),dotsL=$('#triDots'),pickL=$('#triPick'),outL=$('#triOut');
var live=0;
function dots(){dotsL.innerHTML='';for(var i=0;i<7;i++){var d=document.createElement('i');d.className=i<idx?'done':(i===idx?'on':'');dotsL.appendChild(d)}}
function upd(){
  if(idx>=7){nextB.disabled=false;nextB.textContent='Refazer';pickL.textContent='';return}
  var st=STEPS[idx];nextB.disabled=!st.ok();nextB.textContent=idx===6?'Ver minha leitura':'Continuar';pickL.textContent=st.pick();
}
function render(){
  live++;var my=live;
  if(idx<7)outL.innerHTML='';
  backB.disabled=idx===0;dots();
  if(idx>=7){
    stepL.innerHTML='<b>Leitura pronta</b>';
    body.innerHTML='<div class="tri-pane"><p class="tri-q"><b>Pronto.</b> Sua prancheta está logo abaixo.</p><p class="tri-help">Role um pouco para ler. Você pode voltar e mudar qualquer resposta.</p></div>';
    upd();return;
  }
  var st=STEPS[idx];
  stepL.innerHTML='Passo <b>'+(idx+1)+'</b> de 7';
  var pane='<div class="tri-pane"><p class="tri-q">'+st.q+'</p><p class="tri-help">'+st.h+'</p>'+paneHTML(idx)+'</div>';
  body.innerHTML=pane;
  paneInit(idx,my);upd();
}
function paneHTML(i){
  if(i===0){
    return '<canvas id="body3d" aria-label="Corpo em pontos que gira. Toque na região da dor."></canvas><div class="regchips" id="regchips">'+Object.keys(REG).map(function(k){return '<button type="button" class="rc'+(S.region===k?' on':'')+'" data-r="'+k+'">'+(k==='neuro'?'É neurológico ou de movimento':REG[k])+'</button>'}).join('')+'</div>';
  }
  if(i===1){
    return '<div class="knob-wrap"><svg id="knob" viewBox="0 0 200 200" aria-label="Botão de intensidade"></svg></div><div class="knob-btns"><button type="button" class="kb" id="kmin" aria-label="Diminuir">−</button><button type="button" class="kb" id="kplus" aria-label="Aumentar">+</button></div>';
  }
  if(i===2){
    return '<div class="ruler"><div style="position:relative"><div class="ruler-track" id="rt"><span class="rpad"></span>'+TIMES.map(function(t,k){return '<div class="rk" data-k="'+k+'"><b>'+t+'</b></div>'}).join('')+'<span class="rpad"></span></div><div class="ruler-pin"></div></div></div>';
  }
  if(i===3){
    return '<div class="opts">'+CAUSES.map(function(c){return '<button type="button" class="opt'+(S.cause===c[0]?' on':'')+'" data-c="'+c[0]+'">'+ic(c[2])+'<span>'+c[1]+'</span></button>'}).join('')+'</div>';
  }
  if(i===4){
    return '<div class="pista"><div class="pista-line" id="pl"><div class="pista-run" id="pr"><img src="assets/emblema.svg" alt="" width="40" height="37"></div></div><div class="pista-stops">'+GOALS.map(function(g){return '<button type="button" class="pstop'+(S.goals.indexOf(g[0])>-1?' on':'')+'" data-g="'+g[0]+'"><i></i>'+g[1]+'</button>'}).join('')+'</div></div>';
  }
  if(i===5){
    return '<div class="switch'+(S.place==='clinica'?' a':S.place==='casa'?' b':'')+'" id="sw"><i></i><button type="button" class="sw" data-p="clinica">'+ic('buildings')+'Espaço em Teresina</button><button type="button" class="sw" data-p="casa">'+ic('house')+'Em casa, domiciliar</button></div>';
  }
  return '<div class="flags">'+FLAGS.map(function(f){return '<button type="button" class="flag'+(S.flags.indexOf(f[0])>-1?' on':'')+'" data-f="'+f[0]+'"><i>'+(S.flags.indexOf(f[0])>-1?ic('check'):'')+'</i><span>'+f[1]+'</span></button>'}).join('')+'<button type="button" class="flag none'+(S.none?' on':'')+'" data-f="none"><i>'+(S.none?ic('check'):'')+'</i><span>Nenhum destes</span></button></div>';
}
function paneInit(i,my){
  if(i===0)initBody(my);
  if(i===1)initKnob(my);
  if(i===2)initRuler();
  if(i===3)$$('.opt',body).forEach(function(b){b.addEventListener('click',function(){S.cause=b.getAttribute('data-c');$$('.opt',body).forEach(function(o){o.classList.toggle('on',o===b)});upd()})});
  if(i===4)initTrack();
  if(i===5)$$('.sw',body).forEach(function(b){b.addEventListener('click',function(){S.place=b.getAttribute('data-p');var sw=$('#sw');sw.classList.toggle('a',S.place==='clinica');sw.classList.toggle('b',S.place==='casa');upd()})});
  if(i===6)$$('.flag',body).forEach(function(b){b.addEventListener('click',function(){
    var k=b.getAttribute('data-f');
    if(k==='none'){S.none=!S.none;if(S.none)S.flags=[]}else{S.none=false;var p=S.flags.indexOf(k);if(p>-1)S.flags.splice(p,1);else S.flags.push(k)}
    $$('.flag',body).forEach(function(f){var kk=f.getAttribute('data-f'),on=kk==='none'?S.none:S.flags.indexOf(kk)>-1;f.classList.toggle('on',on);f.querySelector('i').innerHTML=on?ic('check'):''});upd();
  })});
}
function setRegion(k){
  S.region=k;
  $$('.rc',body).forEach(function(c){c.classList.toggle('on',c.getAttribute('data-r')===k)});
  var on=$('.rc.on',body);if(on&&on.scrollIntoView){var p=on.parentNode;p.scrollTo({left:on.offsetLeft-p.clientWidth/2+on.clientWidth/2,behavior:'smooth'})}
  upd();
}
function initBody(my){
  var c=$('#body3d'),th=.5,auto=true,dr=null,sel=null;
  $$('.rc',body).forEach(function(b){b.addEventListener('click',function(){setRegion(b.getAttribute('data-r'));auto=false})});
  var proj=[];
  function project(f){
    var s=Math.min(f.h*.92/100,f.w*.9/48),cx=f.w/2,y0=f.h*.04,ct=Math.cos(th),st=Math.sin(th);
    for(var i=0;i<BODY.length;i++){var b=BODY[i],xr=b.x*ct+b.z*st,zr=-b.x*st+b.z*ct,k=1+zr*.012;
      proj[i]={x:cx+xr*s*k,y:y0+b.y*s,z:zr,r:b.r}}
  }
  c.addEventListener('pointerdown',function(e){c.setPointerCapture(e.pointerId);dr={x:e.clientX,y:e.clientY,t:Date.now(),th:th,m:false};auto=false});
  c.addEventListener('pointermove',function(e){if(!dr)return;var dx=e.clientX-dr.x;if(Math.abs(dx)>6)dr.m=true;if(dr.m)th=dr.th+dx*.012});
  c.addEventListener('pointerup',function(e){
    if(dr&&!dr.m&&Date.now()-dr.t<500){
      var r=c.getBoundingClientRect(),px=e.clientX-r.left,py=e.clientY-r.top,best=null,bd=900;
      for(var i=0;i<proj.length;i++){var p=proj[i];if(!p.r)continue;var d=(p.x-px)*(p.x-px)+(p.y-py)*(p.y-py)-p.z*2;if(d<bd){bd=d;best=p.r}}
      if(best&&bd<1400)setRegion(best);
    }
    dr=null;
  });
  c.addEventListener('pointercancel',function(){dr=null});
  (function frame(t){
    if(my!==live||!c.isConnected)return;
    var f=fit(c),x=f.x;x.clearRect(0,0,f.w,f.h);
    if(auto)th=Math.sin(t/1000*.6)*.7;
    project(f);
    var order=proj.map(function(p,i){return i}).sort(function(a,b){return proj[a].z-proj[b].z});
    for(var q=0;q<order.length;q++){var p=proj[order[q]],isSel=p.r&&p.r===S.region,front=clamp(.35+(p.z+6)/14,.18,1);
      if(isSel){x.fillStyle='rgba(242,107,56,'+(.7+.3*Math.sin(t/1000*5))+')';x.beginPath();x.arc(p.x,p.y,2.8+Math.sin(t/1000*5)*.5,0,TAU);x.fill()}
      else{x.fillStyle=p.r?'rgba(236,239,241,'+front*.85+')':'rgba(143,152,160,'+front*.5+')';x.beginPath();x.arc(p.x,p.y,1.5*(.8+front*.4),0,TAU);x.fill()}
    }
    if(S.region&&S.region!=='neuro'){
      var cxs=0,cys=0,n=0;for(var j=0;j<proj.length;j++){if(proj[j].r===S.region){cxs+=proj[j].x;cys+=proj[j].y;n++}}
      if(n){x.font='600 12px IBM Plex Sans,sans-serif';x.fillStyle='#fff';x.textAlign='left';var lx=Math.min(f.w-110,cxs/n+34);x.fillText(REG[S.region].split(' (')[0],lx,cys/n-10);x.strokeStyle='rgba(255,255,255,.5)';x.lineWidth=1;x.beginPath();x.moveTo(cxs/n,cys/n);x.lineTo(lx-4,cys/n-14);x.stroke()}
    }
    requestAnimationFrame(frame);
  })(performance.now());
}
function initKnob(my){
  var sv=$('#knob'),cur=S.intensity==null?0:S.intensity,tgt=cur,R=78;
  function P(a,r){a=a*Math.PI/180;return [100+Math.sin(a)*r,100-Math.cos(a)*r]}
  var a0=P(-135,R),a1=P(135,R),len=R*270*Math.PI/180;
  var h='<path d="M'+a0[0]+' '+a0[1]+' A'+R+' '+R+' 0 1 1 '+a1[0]+' '+a1[1]+'" fill="none" stroke="rgba(255,255,255,.14)" stroke-width="10" stroke-linecap="round"/>';
  h+='<path id="kprog" d="M'+a0[0]+' '+a0[1]+' A'+R+' '+R+' 0 1 1 '+a1[0]+' '+a1[1]+'" fill="none" stroke="#f26b38" stroke-width="10" stroke-linecap="round" stroke-dasharray="0 '+len+'"/>';
  for(var i=0;i<=10;i++){var a=-135+i*27,p1=P(a,92),p2=P(a,i%5===0?100:97);h+='<line x1="'+p1[0]+'" y1="'+p1[1]+'" x2="'+p2[0]+'" y2="'+p2[1]+'" stroke="rgba(255,255,255,'+(i%5===0?.6:.3)+')" stroke-width="'+(i%5===0?2:1.2)+'"/>'}
  h+='<circle id="kh" r="10" fill="#fff" stroke="#f26b38" stroke-width="4"/><text id="kn" x="100" y="108" text-anchor="middle" font-family="Red Hat Display" font-weight="900" font-size="52" fill="#fff">·</text><text id="kl" x="100" y="132" text-anchor="middle" font-family="IBM Plex Sans" font-size="11" fill="#8d969e">gire ou toque</text>';
  sv.innerHTML=h;
  var kp=$('#kprog'),kh=$('#kh'),kn=$('#kn'),kl=$('#kl');
  function lvl(v){return v===0?'Sem dor':v<=3?'Leve':v<=6?'Moderada':v<=8?'Forte':'Muito forte'}
  function setV(v){v=clamp(Math.round(v),0,10);if(v!==S.intensity){S.intensity=v;if(navigator.vibrate)navigator.vibrate(6)}tgt=v;upd()}
  function fromPtr(e){var r=sv.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),a=Math.atan2(dx,-dy)*180/Math.PI;a=clamp(a,-135,135);setV((a+135)/27)}
  var d=false;
  sv.addEventListener('pointerdown',function(e){d=true;sv.setPointerCapture(e.pointerId);fromPtr(e)});
  sv.addEventListener('pointermove',function(e){if(d)fromPtr(e)});
  sv.addEventListener('pointerup',function(){d=false});sv.addEventListener('pointercancel',function(){d=false});
  $('#kmin').addEventListener('click',function(){setV((S.intensity==null?1:S.intensity)-1)});
  $('#kplus').addEventListener('click',function(){setV((S.intensity==null?-1:S.intensity)+1)});
  (function frame(){
    if(my!==live||!sv.isConnected)return;
    cur+=(tgt-cur)*.28;if(Math.abs(tgt-cur)<.002)cur=tgt;
    var a=-135+cur*27,p=P(a,R);kh.setAttribute('cx',p[0]);kh.setAttribute('cy',p[1]);
    kp.setAttribute('stroke-dasharray',(len*cur/10)+' '+len);
    if(S.intensity!=null){kn.textContent=S.intensity;kl.textContent=lvl(S.intensity)}
    requestAnimationFrame(frame);
  })();
}
function initRuler(){
  var rt=$('#rt'),ks=$$('.rk',rt),W=96,touched=S.time!=null,drag=null,tick=false;
  function active(){var i=clamp(Math.round(rt.scrollLeft/W),0,5);ks.forEach(function(k,j){k.classList.toggle('on',j===i)});return i}
  if(S.time!=null)rt.scrollLeft=S.time*W;
  active();
  function commit(){if(!touched)return;S.time=active();upd()}
  rt.addEventListener('scroll',function(){if(tick)return;tick=true;requestAnimationFrame(function(){tick=false;if(touched)commit();else active()})});
  ['touchstart','wheel','keydown'].forEach(function(ev){rt.addEventListener(ev,function(){touched=true},{passive:true})});
  rt.addEventListener('pointerdown',function(e){touched=true;S.time=active();upd();
    if(e.pointerType==='mouse'){drag={x:e.clientX,sl:rt.scrollLeft,m:false};rt.setPointerCapture(e.pointerId);rt.style.scrollSnapType='none';rt.style.cursor='grabbing'}});
  rt.addEventListener('pointermove',function(e){if(drag){var dx=e.clientX-drag.x;if(Math.abs(dx)>4)drag.m=true;rt.scrollLeft=drag.sl-dx}});
  function end(){if(!drag)return;var i=clamp(Math.round(rt.scrollLeft/W),0,5);drag=null;rt.style.scrollSnapType='';rt.style.cursor='';rt.scrollTo({left:i*W,behavior:'smooth'})}
  rt.addEventListener('pointerup',end);rt.addEventListener('pointercancel',end);
  ks.forEach(function(k,i){k.addEventListener('click',function(){if(drag&&drag.m)return;touched=true;rt.scrollTo({left:i*W,behavior:'smooth'});S.time=i;upd()})});
}
function initTrack(){
  var pl=$('#pl'),pr=$('#pr'),stops=$$('.pstop',body);
  function put(i){pr.style.left='calc('+((i+.5)*20)+'% - 20px)'}
  function tog(k){
    var id=GOALS[k][0],p=S.goals.indexOf(id);
    if(p>-1)S.goals.splice(p,1);else S.goals.push(id);
    stops.forEach(function(s,j){s.classList.toggle('on',S.goals.indexOf(GOALS[j][0])>-1)});
    var last=S.goals.length?GOALS.map(function(g){return g[0]}).indexOf(S.goals[S.goals.length-1]):k;put(last);upd()
  }
  var cur=S.goals.length?GOALS.map(function(g){return g[0]}).indexOf(S.goals[S.goals.length-1]):0;put(cur<0?0:cur);
  stops.forEach(function(s,i){s.addEventListener('click',function(){tog(i)})});
  pl.addEventListener('pointerdown',function(e){var r=pl.getBoundingClientRect();tog(clamp(Math.floor((e.clientX-r.left)/r.width*5),0,4))});
}
nextB.addEventListener('click',function(){
  if(idx>=7){resetS();idx=0;render();return}
  if(!STEPS[idx].ok())return;
  if(idx===6){idx=7;render();showResult();return}
  idx++;render();
});
backB.addEventListener('click',function(){if(idx>0){idx--;render()}});

/* ---------- resultado: prancheta ---------- */
var CARE={
  neuro:['Neurofuncional (PNF)','Foco em marcha, equilíbrio e retomada de função com o conceito PNF, para AVC, TCE, pé caído e outras condições neurológicas.'],
  pos:['Pós-cirúrgico','Recuperação por critério de movimento: mobilidade, força, controle e carga entram em fases, não por calendário.'],
  corr:['Corredor','Leitura da pisada, da carga e do gesto para voltar a correr com critério e menos risco de repetir a dor.'],
  coluna:['Coluna e dor crônica','Entender como a rotina e a postura alimentam a dor e reconstruir o movimento com progressão.'],
  trauma:['Traumato-ortopédica','Avaliação do que a queda ou o trauma alterou no movimento, com reabilitação por etapas.'],
  geral:['Avaliação geral','Uma avaliação completa do movimento para entender a origem do incômodo antes de definir o caminho.']
};
function carePath(){
  var r=S.region,c=S.cause,g=S.goals;
  if(r==='neuro'||c==='avc')return 'neuro';
  if(c==='cirurgia')return 'pos';
  if(c==='corrida'||g.indexOf('correr')>-1)return 'corr';
  if(['pescoco','coluna','lombar'].indexOf(r)>-1&&(c==='trabalho'||c==='nao'))return 'coluna';
  if(c==='queda')return 'trauma';
  return 'geral';
}
function similarId(p){
  var r=S.region;
  if(r==='joelho'&&p==='pos')return '88';
  if(r==='joelho')return '86';
  if(r==='canela')return '1';
  if(r==='lombar'||r==='coluna'||r==='pescoco')return '89';
  if(r==='tornozelo')return '90';
  if(p==='neuro')return '70';
  if(p==='pos')return '47';
  if(p==='corr')return '77';
  if(p==='coluna')return '46';
  return '23';
}
function showResult(){
  var p=carePath(),care=CARE[p],red=redFlags().length>0,soft=S.flags.indexOf('d1')>-1;
  var goal=goalsTxt(),cause=CAUSES.filter(function(c){return c[0]===S.cause})[0][1];
  var L=['Olá, Dr. Karl! Fiz a triagem no seu link.','Região: '+REG[S.region],'Intensidade: '+S.intensity+'/10','Há quanto tempo: '+TIMES[S.time],'Como começou: '+cause,'Quero voltar a: '+goal,'Atendimento: '+PLACES[S.place]];
  if(red)L.push('Sinal de alerta: sim');
  if(soft)L.push('Dormência: sim');
  L.push('Quero agendar uma avaliação.');
  var href=WA+'?text='+L.map(encodeURIComponent).join('%0A');
  var mods=[];
  if(S.intensity>=7)mods.push('A intensidade que você marcou pede prioridade: tente a avaliação nos próximos dias.');
  if(S.time===0)mods.push('É uma fase recente. Quanto antes o movimento for lido, mais simples costuma ser o caminho.');
  if(S.time>=2)mods.push('Dor que dura meses é tratada como dor crônica, e o Karl explica isso em um reel.');
  if(soft)mods.push('Dormência merece ser avaliada. Conte onde sente e desde quando, para o Karl priorizar a leitura.');
  if(S.goals.indexOf('andar')>-1)mods.push('Marcha e equilíbrio entram como foco da avaliação.');
  var cs=$('#cases li[data-id="'+similarId(p)+'"]')||$('#cases li');
  var html='';
  if(red)html+='<div class="urgent"><h3>Procure atendimento de urgência agora</h3><p>Algum dos sinais que você marcou pede avaliação médica imediata, antes de qualquer fisioterapia.</p><p>Ligue 192 (SAMU) ou vá ao pronto-socorro mais próximo.</p><a href="tel:192">'+ic('siren')+'Ligar 192</a></div>';
  html+='<div class="result" id="prancheta"><div class="tag">Prancheta de triagem</div><h3>Sua leitura inicial</h3>'+
   '<div class="rline"><span>Região</span><b>'+REG[S.region]+'</b></div>'+
   '<div class="rline"><span>Intensidade</span><div class="meter"><i data-w="'+S.intensity*10+'"></i></div><b>'+S.intensity+'/10</b></div>'+
   '<div class="rline"><span>Tempo</span><b>'+TIMES[S.time]+'</b></div>'+
   '<div class="rline"><span>Origem</span><b>'+cause+'</b></div>'+
   '<div class="rline"><span>Objetivo</span><b>'+goal+'</b></div>'+
   '<div class="rline"><span>Atendimento</span><b>'+PLACES[S.place]+(S.place==='casa'?' · selo domiciliar':'')+'</b></div>'+
   '<div class="path"><b>'+care[0]+'</b><p>'+care[1]+'</p>'+mods.map(function(m){return '<p style="margin-top:6px">'+m+'</p>'}).join('')+'</div>'+
   '<a class="similar" href="'+cs.getAttribute('data-url')+'" target="_blank" rel="noopener">'+ic('play-circle')+'<span>Caso parecido no Instagram<small>'+cs.getAttribute('data-title')+'</small></span></a>'+
   '<a class="btn'+(red?'':' main')+'" href="'+href+'" target="_blank" rel="noopener">'+ic('whatsapp-logo')+'<span>'+(red?'Depois do atendimento, falar com o Karl':'Enviar esta leitura ao Karl')+'<small>Mensagem pronta no WhatsApp</small></span>'+ic('arrow-right')+'</a>'+
   '<p class="note">Esta leitura não é diagnóstico. Só uma avaliação presencial define o caminho.</p><button type="button" class="redo" id="redo">Refazer a triagem</button></div>';
  outL.innerHTML=html;
  var pr=$('#prancheta');
  requestAnimationFrame(function(){
    $$('.rline',pr).forEach(function(l,i){l.style.transitionDelay=(i*.09)+'s'});
    pr.classList.add('in');
    setTimeout(function(){$$('.meter i',pr).forEach(function(m){m.style.width=m.getAttribute('data-w')+'%'})},400);
  });
  $('#redo').addEventListener('click',function(){resetS();idx=0;render()});
}
if($('#tri'))render();

/* ---------- laudo: lente + embaralhar ---------- */
(function(){
  var area=$('#lensArea');if(!area)return;
  var lens=$('#lens'),lb=$('#layerB'),d=false,H=area.clientHeight;
  function move(x,y){
    var r=area.getBoundingClientRect();x=clamp(x,0,r.width);y=clamp(y,0,r.height);
    lens.style.left=x+'px';lens.style.top=y+'px';lb.style.setProperty('--x',x+'px');lb.style.setProperty('--y',y+'px');
  }
  move(110,70);
  lens.addEventListener('pointerdown',function(e){d=true;lens.setPointerCapture(e.pointerId);lens.style.cursor='grabbing'});
  lens.addEventListener('pointermove',function(e){if(!d)return;var r=area.getBoundingClientRect();move(e.clientX-r.left,e.clientY-r.top)});
  lens.addEventListener('pointerup',function(){d=false;lens.style.cursor='grab'});lens.addEventListener('pointercancel',function(){d=false});
  lens.addEventListener('keydown',function(e){var x=parseFloat(lens.style.left)||0,y=parseFloat(lens.style.top)||0,st=24;
    if(e.key==='ArrowLeft')move(x-st,y);if(e.key==='ArrowRight')move(x+st,y);if(e.key==='ArrowUp')move(x,y-st);if(e.key==='ArrowDown')move(x,y+st)});
  $('#lensAll').addEventListener('click',function(){var on=area.classList.toggle('all');this.textContent=on?'Voltar para a lente':'Mostrar tudo em linguagem simples'});
  /* embaralhar os termos ao entrar */
  var spans=$$('#layerA .lrow span'),finals=spans.map(function(s){return s.textContent}),CH='!<>-_\\/[]{}=+*^?#';
  once(area,function(){
    var f=0,N=26;
    var iv=setInterval(function(){
      f++;
      spans.forEach(function(s,i){var t=finals[i],o='';for(var k=0;k<t.length;k++){o+=(k<t.length*f/N||t[k]===' ')?t[k]:CH[Math.floor(Math.random()*CH.length)]}s.textContent=o});
      if(f>=N){clearInterval(iv);spans.forEach(function(s,i){s.textContent=finals[i]})}
    },38);
    if(RM){spans.forEach(function(s,i){s.textContent=finals[i]})}
  },.35);
})();

/* ---------- lesão construída aos poucos ---------- */
(function(){
  var steps=$$('#accSteps .stp');if(!steps.length)return;
  var load=0,tgt=0,c=$('#kneeLoad'),N=$('#loadN'),B=$('#loadBar'),T=$('#loadTxt');
  var TX=['O corpo ainda está em equilíbrio.','Pequenas sobras de carga começam a se acumular.','A dor ignorada muda o jeito de andar e a carga muda de lugar.','O sintoma cala, o motivo continua trabalhando.','O corpo avisa. A estrutura já está no limite.','A dor virou rotina. A carga acumulada pesa todo dia.'];
  var io=new IntersectionObserver(function(es){es.forEach(function(e){
    if(!e.isIntersecting)return;
    var i=steps.indexOf(e.target);
    steps.forEach(function(s,j){s.classList.toggle('on',j===i);s.classList.toggle('past',j<i)});
    tgt=(i+1)*20;B.style.width=tgt+'%';T.textContent=TX[i+1];
  })},{rootMargin:'-42% 0px -42% 0px'});
  steps.forEach(function(s){io.observe(s)});
  var pts=[];
  for(var y=0;y<=40;y++){var w=18-Math.abs(y-20)*.12;pts.push([65-w/2+ (Math.random()*w),20+y*2.2,0]);}
  var femur=[],tibia=[];
  for(var i=0;i<=22;i++){var t=i/22,w=26-t*6;for(var j=0;j<5;j++)femur.push([65+(j/4-.5)*w+Math.sin(t*3)*2,10+t*80])}
  for(i=0;i<=22;i++){t=i/22;w=18+t*(-4);for(j=0;j<4;j++)tibia.push([65+(j/3-.5)*w,112+t*80])}
  var pat=[];for(i=0;i<16;i++){var a=i/16*TAU;pat.push([86+Math.cos(a)*8,98+Math.sin(a)*11])}
  loop(c,function(t){
    var f=fit(c),x=f.x,s=f.w/130;x.clearRect(0,0,f.w,f.h);
    load+=(tgt-load)*.05;N.textContent=Math.round(load);
    var k=load/100,amp=k*1.6;
    function dot(p,hot){var jx=(Math.random()-.5)*amp,jy=(Math.random()-.5)*amp;
      var m=clamp(hot*k*1.4,0,1);
      x.fillStyle='rgba('+Math.round(236+(242-236)*m)+','+Math.round(239+(107-239)*m)+','+Math.round(241+(56-241)*m)+','+(.55+.4*m)+')';
      x.beginPath();x.arc((p[0]+jx)*s,(p[1]+jy)*s,1.7*s*(1+m*.5),0,TAU);x.fill()}
    femur.forEach(function(p){dot(p,.15)});
    pat.forEach(function(p){dot(p,.9)});
    tibia.forEach(function(p,i){dot(p,i<8?.8:.3)});
    /* articulação */
    for(var q=0;q<16;q++){var aa=q/16*TAU;dot([65+Math.cos(aa)*16,104+Math.sin(aa)*5],1)}
    /* pulso de carga */
    var pr=(t*.9)%1;x.strokeStyle='rgba(242,107,56,'+(k*.55*(1-pr))+')';x.lineWidth=2*s;x.beginPath();x.arc(65*s,104*s,(10+pr*40*(.4+k))*s,0,TAU);x.stroke();
  });
})();

/* ---------- frentes + linha do tempo ---------- */
(function(){
  var cards=$$('#fr .fcard');
  cards.forEach(function(c){
    var h=c.querySelector('.fhead');
    h.addEventListener('click',function(){
      var op=c.classList.contains('open');
      cards.forEach(function(o){o.classList.remove('open');o.querySelector('.fhead').setAttribute('aria-expanded','false')});
      if(!op){c.classList.add('open');h.setAttribute('aria-expanded','true')}
    });
  });
  var phs=$$('#tl .ph'),fill=$('#tlFill');
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('on');var h=e.target.offsetTop+14;if(h>(parseFloat(fill.style.height)||0))fill.style.height=h+'px'}})},{rootMargin:'-30% 0px -35% 0px'});
  phs.forEach(function(p){io.observe(p)});
})();

/* ---------- pisada + contagem da maratona ---------- */
(function(){
  var c=$('#foot');if(!c)return;
  var foot=[[60,176],[58,150],[70,126],[96,114],[132,118],[168,132],[232,148],[270,162],[276,176]],leg=[[88,118],[118,118],[124,18],[94,18]];
  function inside(p,poly){var ins=false;for(var i=0,j=poly.length-1;i<poly.length;j=i++){var xi=poly[i][0],yi=poly[i][1],xj=poly[j][0],yj=poly[j][1];if(((yi>p[1])!==(yj>p[1]))&&(p[0]<(xj-xi)*(p[1]-yi)/(yj-yi)+xi))ins=!ins}return ins}
  var dots=[];for(var gy=14;gy<=178;gy+=7){for(var gx=54;gx<=280;gx+=7){var p=[gx,gy];if(inside(p,foot)||inside(p,leg))dots.push(p)}}
  var v=.12,zone=-1,fsl=$('#fsl'),th=$('#fth'),rd=$('#footRead');
  var TXT=[['Contato no calcanhar','Muitos corredores pisam assim e correm bem. O que pesa é a velocidade, o volume e quanto o seu corpo está preparado para a carga.'],['Contato no médio pé','A carga se divide entre pé, canela e panturrilha. Cada corpo responde de um jeito, e a leitura do movimento mostra o seu.'],['Contato no antepé','A panturrilha e o tendão de Aquiles trabalham mais para frear a descida. Costuma pedir adaptação gradual.']];
  function setZone(z){if(z===zone)return;zone=z;rd.style.opacity=0;setTimeout(function(){rd.innerHTML='<b>'+TXT[z][0]+'</b>'+TXT[z][1]+'<br><small style="color:#8d969e">Não existe pisada certa para todos.</small>';rd.style.opacity=1},160)}
  rd.style.transition='opacity .25s';
  function place(){var W=fsl.clientWidth,tw=th.offsetWidth;th.style.left=(4+v*(W-8-tw))+'px'}
  var d=false;
  function fromPtr(e){var r=fsl.getBoundingClientRect(),tw=th.offsetWidth;v=clamp((e.clientX-r.left-tw/2-4)/(r.width-8-tw),0,1);place();setZone(v<.33?0:v<.66?1:2)}
  fsl.addEventListener('pointerdown',function(e){d=true;fsl.setPointerCapture(e.pointerId);fromPtr(e)});
  fsl.addEventListener('pointermove',function(e){if(d)fromPtr(e)});
  fsl.addEventListener('pointerup',function(){d=false});fsl.addEventListener('pointercancel',function(){d=false});
  new ResizeObserver(place).observe(fsl);place();setZone(0);
  loop(c,function(t){
    var f=fit(c),x=f.x,s=f.w/340;x.clearRect(0,0,f.w,f.h);
    var cx=66+v*204,cy=176;
    var wShin=(1-v),wCalf=v;
    for(var i=0;i<dots.length;i++){var p=dots[i],dd=Math.sqrt((p[0]-cx)*(p[0]-cx)+(p[1]-cy)*(p[1]-cy)),h=clamp(1-dd/34,0,1);
      x.fillStyle=h>0?'rgba(255,148,102,'+(.5+h*.5)+')':'rgba(236,239,241,.5)';
      x.beginPath();x.arc(p[0]*s,p[1]*s,(1.5+h*1.2)*s,0,TAU);x.fill()}
    /* zonas que sentem a carga */
    function glow(gx,gy,w,lab){x.fillStyle='rgba(242,107,56,'+(.1+w*.32)+')';x.beginPath();x.arc(gx*s,gy*s,(18+w*10)*s,0,TAU);x.fill();x.fillStyle='rgba(255,255,255,'+(.35+w*.6)+')';x.font='600 '+(11*s)+'px IBM Plex Sans,sans-serif';x.textAlign='left';x.fillText(lab,(gx+24)*s,(gy+4)*s)}
    glow(108,64,wShin,'Canela e joelho');glow(100,98,wCalf,'Panturrilha');
    /* vetor de carga */
    x.strokeStyle='rgba(242,107,56,.9)';x.lineWidth=2.4*s;x.setLineDash([6*s,6*s]);x.lineDashOffset=-t*40*s;
    x.beginPath();x.moveTo(cx*s,cy*s);x.lineTo(108*s,26*s);x.stroke();x.setLineDash([]);
    x.fillStyle='#f26b38';x.beginPath();x.arc(cx*s,cy*s,6*s,0,TAU);x.fill();
    x.strokeStyle='rgba(242,107,56,'+(1-(t*1.2%1))+')';x.lineWidth=1.6*s;x.beginPath();x.arc(cx*s,cy*s,(6+(t*1.2%1)*18)*s,0,TAU);x.stroke();
    /* chão */
    x.strokeStyle='rgba(255,255,255,.3)';x.lineWidth=1.2*s;x.beginPath();x.moveTo(30*s,180*s);x.lineTo(310*s,180*s);x.stroke();
  });
  /* contagem para a maratona (1 de março de 2027, data a confirmar) */
  var el=$('#cdN');
  var days=Math.max(0,Math.ceil((Date.UTC(2027,2,1)-Date.now())/86400000));
  once(el,function(){count(el,days,0,1600)},.6);
})();

/* ---------- escada PNF ---------- */
(function(){
  var l=$('#ladder');if(!l)return;
  once(l,function(){$$('.rung',l).forEach(function(r,i){setTimeout(function(){r.classList.add('on')},RM?0:i*380)})},.35);
})();

/* ---------- biblioteca de casos: filtro com FLIP ---------- */
(function(){
  var ul=$('#cases');if(!ul)return;
  var items=$$('li',ul),cn=$('#cn'),ct=$('#ct'),fb=$$('#filters .fl'),cur=0;
  ct.textContent=items.length;cn.textContent=items.length;
  function setCount(n){var from=parseInt(cn.textContent)||0,t0=performance.now();(function f(t){var p=clamp((t-t0)/500,0,1);cn.textContent=Math.round(from+(n-from)*p);if(p<1)requestAnimationFrame(f)})(t0)}
  function apply(tag){
    var first=items.map(function(li){return li.getBoundingClientRect()});
    var vis=0;
    items.forEach(function(li){var show=tag==='todos'||(' '+li.getAttribute('data-tags')+' ').indexOf(' '+tag+' ')>-1;li.classList.toggle('hide',!show);if(show)vis++});
    if(!RM){
      items.forEach(function(li,i){
        if(li.classList.contains('hide'))return;
        var a=first[i],b=li.getBoundingClientRect();
        var dy=a.top-b.top;
        li.style.transition='none';li.style.transform=a.height? 'translateY('+dy+'px)':'scale(.94)';li.style.opacity=a.height?1:0;
        requestAnimationFrame(function(){requestAnimationFrame(function(){li.style.transition='transform .55s cubic-bezier(.16,1,.3,1),opacity .5s';li.style.transform='';li.style.opacity=1})});
      });
    }
    setCount(vis);
  }
  fb.forEach(function(b){b.addEventListener('click',function(){fb.forEach(function(o){o.classList.toggle('on',o===b)});apply(b.getAttribute('data-f'))})});
  once(ul,function(){setCount(items.length)},.2);
})();

/* ---------- opiniões: carrossel que avança sozinho ---------- */
(function(){
  var rev=$('#rev');if(!rev)return;
  var cards=$$('.rcard',rev),bar=$('#rbar'),cur=0,tm,seen=false,pause=0;
  cards.forEach(function(){var i=document.createElement('i');bar.appendChild(i)});
  var bars=$$('i',bar);
  function mark(i){cur=i;bars.forEach(function(b,j){b.classList.remove('on');if(j<i)b.style.background='var(--acc)';else b.style.background=''});void bar.offsetWidth;if(bars[i]){bars[i].style.background='';bars[i].classList.add('on')}}
  function go(i){var c=cards[i];rev.scrollTo({left:c.offsetLeft-(rev.clientWidth-c.clientWidth)/2,behavior:'smooth'})}
  function sched(){clearTimeout(tm);tm=setTimeout(function(){if(!seen)return sched();if(Date.now()<pause)return sched();go((cur+1)%cards.length)},5200)}
  var tick=false;
  rev.addEventListener('scroll',function(){if(tick)return;tick=true;requestAnimationFrame(function(){tick=false;
    var mid=rev.scrollLeft+rev.clientWidth/2,best=0,bd=1e9;cards.forEach(function(c,i){var d=Math.abs(c.offsetLeft+c.clientWidth/2-mid);if(d<bd){bd=d;best=i}});
    if(best!==cur){mark(best);sched()}})});
  rev.addEventListener('pointerdown',function(){pause=Date.now()+8000});
  mark(0);
  new IntersectionObserver(function(es){seen=es[0].isIntersecting;if(seen&&!rev.dataset.c){rev.dataset.c=1;count($('#rn'),5,1,1400);count($('#rt'),35,0,1400);sched()}}).observe(rev);
})();

/* ---------- FAQ em conversa ---------- */
(function(){
  var qs=$$('#chat .qa');
  qs.forEach(function(q){var b=q.querySelector('.qb');
    b.addEventListener('click',function(){
      var op=q.classList.contains('open');
      qs.forEach(function(o){o.classList.remove('open');o.querySelector('.qb').setAttribute('aria-expanded','false')});
      if(!op){q.classList.add('open');b.setAttribute('aria-expanded','true')}
    });
  });
})();

/* ---------- mural: assine com o dedo ---------- */
(function(){
  var c=$('#sign');if(!c)return;
  var d=false,lx=0,ly=0,strokes=[],tip=$('#signTip'),ctx,w,h,dpr=Math.min(devicePixelRatio||1,2);
  function size(){var r=c.getBoundingClientRect();if(!r.width)return;w=r.width;h=r.height;c.width=Math.round(w*dpr);c.height=Math.round(h*dpr);ctx=c.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);ctx.lineCap='round';ctx.lineJoin='round';redraw()}
  function line(a,b,m){ctx.strokeStyle='rgba(242,107,56,.35)';ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke()}
  function redraw(){ctx.clearRect(0,0,w,h);strokes.forEach(function(s){for(var i=1;i<s.length;i++)line(s[i-1],s[i])})}
  function pt(e){var r=c.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
  c.addEventListener('pointerdown',function(e){d=true;c.setPointerCapture(e.pointerId);var p=pt(e);strokes.push([p]);tip.style.opacity=0});
  c.addEventListener('pointermove',function(e){if(!d)return;var p=pt(e),s=strokes[strokes.length-1];line(s[s.length-1],p);s.push(p)});
  c.addEventListener('pointerup',function(){d=false});c.addEventListener('pointercancel',function(){d=false});
  $('#signClr').addEventListener('click',function(){strokes=[];redraw();tip.style.opacity=1});
  new ResizeObserver(size).observe(c);size();
})();

})();
