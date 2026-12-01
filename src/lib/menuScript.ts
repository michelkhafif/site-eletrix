/**
 * Menu do celular: controle em JavaScript puro, escrito no <head> de todas as páginas.
 *
 * Por que não é React: antes de o site "assumir" a página (alguns segundos no 3G, com o processador ocupado),
 * um estado do React não existe. O toque se perdia ou só era atendido no fim, no pior momento, sem movimento.
 * Este código vale desde o primeiro quadro em que o botão aparece e não depende de nenhum outro arquivo.
 *
 * Contrato com o HTML (Header.tsx e MobileMenu.tsx), que o React escreve uma vez e não altera:
 *   [data-menu-button]  botão dos três traços
 *   .drawer             gaveta: data-open, data-prep e inert são deste código
 *   [data-menu-close]   X e fresta (a fresta também por toque: o Safari do iPhone não gera clique em uma área comum)
 *   [data-menu-section] botões "Soluções", "App" e "Operações" (aria-controls aponta para o bloco com hidden)
 *
 * Abertura em dois passos, para a animação sempre rodar: (1) a gaveta fica visível, fora da tela, e a página é
 * travada; (2) dois quadros depois, com esse estado já desenhado, data-open="true" inicia a transição.
 */
export const menuScript = `(function(){
var d=document,h=d.documentElement,SWIPE=70,GRACE=400,openedAt=0,pending=0,touch=null,drag=null;
function dismiss(e){if(Date.now()-openedAt>GRACE||e.detail===0)close(true)}
function q(s){return d.querySelector(s)}
function up(t,s){return t&&t.closest?t.closest(s):null}
function live(x){return x&&(x.getAttribute('data-open')==='true'||x.hasAttribute('data-prep'))}
function expanded(v){var b=q('[data-menu-button]');if(b)b.setAttribute('aria-expanded',v)}
function next(run){var done=false,go=function(){if(!done){done=true;run()}};requestAnimationFrame(function(){requestAnimationFrame(go)});setTimeout(go,250)}
function open(tries){
var x=q('.drawer');
if(!x){if((tries||0)<600)requestAnimationFrame(function(){open((tries||0)+1)});return}
if(live(x))return;
var a=d.activeElement;if(a&&a!==d.body&&a.blur)a.blur();
var id=++pending;openedAt=Date.now();
x.setAttribute('data-prep','');x.removeAttribute('inert');
d.body.style.overflow='hidden';h.setAttribute('data-menu-open','');expanded('true');
x.getBoundingClientRect();
next(function(){
if(id!==pending||!x.hasAttribute('data-prep'))return;
openedAt=Date.now();x.setAttribute('data-open','true');x.removeAttribute('data-prep');
var c=x.querySelector('button[data-menu-close]');if(c)c.focus({preventScroll:true});
});
}
function close(back){
var x=q('.drawer');if(!live(x))return;
pending++;drag=null;
var p=x.querySelector('.drawer-panel');if(p){p.style.transition='';p.style.transform=''}
x.setAttribute('data-open','false');x.removeAttribute('data-prep');x.setAttribute('inert','');
d.body.style.overflow='';h.removeAttribute('data-menu-open');expanded('false');
if(back)requestAnimationFrame(function(){var b=q('[data-menu-button]');if(b)b.focus({preventScroll:true})});
}
d.addEventListener('touchstart',function(e){
var b=up(e.target,'[data-menu-button],.drawer-scrim'),t=e.touches[0];
touch=b&&e.touches.length===1?{b:b,x:t.clientX,y:t.clientY}:null;
},{capture:true,passive:true});
d.addEventListener('touchcancel',function(){touch=null},{capture:true,passive:true});
d.addEventListener('touchend',function(e){
var f=touch;touch=null;if(!f)return;
var t=e.changedTouches[0],r=f.b.getBoundingClientRect(),m=16;
var inside=t.clientX>=r.left-m&&t.clientX<=r.right+m&&t.clientY>=r.top-m&&t.clientY<=r.bottom+m;
if(!inside&&Math.sqrt(Math.pow(t.clientX-f.x,2)+Math.pow(t.clientY-f.y,2))>24)return;
if(e.cancelable)e.preventDefault();
if(f.b.hasAttribute('data-menu-button'))open();else if(e.cancelable)dismiss({});
},{capture:true,passive:false});
d.addEventListener('click',function(e){
var t=e.target;
if(up(t,'[data-menu-button]')){e.preventDefault();open();return}
if(!up(t,'.drawer'))return;
if(up(t,'[data-menu-close]')){dismiss(e);return}
var s=up(t,'[data-menu-section]');
if(s){var on=s.getAttribute('aria-expanded')!=='true',box=d.getElementById(s.getAttribute('aria-controls'));s.setAttribute('aria-expanded',on);if(box)box.hidden=!on;return}
if(up(t,'a[href]'))close(false);
},true);
d.addEventListener('keydown',function(e){
var x=q('.drawer');if(!live(x))return;
if(e.key==='Escape'){close(true);return}
if(e.key!=='Tab')return;
var p=x.querySelector('.drawer-panel');
var n=Array.prototype.filter.call(p.querySelectorAll('a[href],button:not([disabled])'),function(el){return el.getClientRects().length});
if(!n.length)return;
var first=n[0],last=n[n.length-1],a=d.activeElement,inside=p.contains(a);
if(e.shiftKey&&(a===first||!inside)){e.preventDefault();last.focus()}
else if(!e.shiftKey&&(a===last||!inside)){e.preventDefault();first.focus()}
});
d.addEventListener('pointerdown',function(e){
var p=up(e.target,'.drawer-panel');
drag=p&&e.pointerType!=='mouse'?{p:p,x:e.clientX,y:e.clientY,id:e.pointerId,on:false,dx:0}:null;
},true);
d.addEventListener('pointermove',function(e){
var g=drag;if(!g||g.id!==e.pointerId)return;
var dx=e.clientX-g.x;
if(!g.on){if(dx<10||dx<Math.abs(e.clientY-g.y))return;g.on=true;try{g.p.setPointerCapture(e.pointerId)}catch(_){}g.p.style.transition='none'}
g.dx=Math.max(0,dx);g.p.style.transform='translate3d('+g.dx+'px,0,0)';
},true);
function release(){var g=drag;drag=null;if(!g||!g.on)return;g.p.style.transition='';g.p.style.transform='';if(g.dx>SWIPE)close(true)}
d.addEventListener('pointerup',release,true);
d.addEventListener('pointercancel',release,true);
addEventListener('popstate',function(){close(false)});
addEventListener('pageshow',function(e){if(e.persisted)close(false)});
var wide=matchMedia('(min-width: 1024px)'),grow=function(){if(wide.matches)close(false)};
if(wide.addEventListener)wide.addEventListener('change',grow);else wide.addListener(grow);
})()`;
