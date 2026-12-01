/**
 * Estilo das telas do painel (baixado com elas). "u" é a unidade do desenho. Os estados iniciais das animações só
 * valem com a cena montada ([data-vivo] na seção): sem ela, a tela aparece completa. Só transform e opacity.
 */
export const screenCss = `
.pn-ui{position:absolute;inset:0;overflow:hidden;background:#eceff3;color:#1d252f;font-family:var(--font-text),system-ui,sans-serif;line-height:1.2;text-align:left;font-variant-numeric:tabular-nums;-webkit-font-smoothing:antialiased;cursor:default;user-select:none}
.pn-ui[data-l=wide]{--u:calc(100cqw/1280)}
.pn-ui[data-l=tall]{--u:calc(100cqw/720)}
.pn-ui :is(h5,h6,p,ul){margin:0;padding:0;font-family:inherit;letter-spacing:0;text-wrap:nowrap}
.pn-ui svg{display:block}
.pn-ui span,.pn-ui div{white-space:nowrap}
.pn-top{position:absolute;inset:0 0 auto;z-index:3;display:flex;align-items:center;justify-content:space-between;height:54u;padding:0 26u 0 20u;background:#fff;box-shadow:0 1u 8u rgba(20,30,50,.09)}
.pn-top img{width:auto;height:19u}
.pn-user{display:flex;align-items:center;gap:20u;font-size:15u}
.pn-view{position:absolute;overflow:hidden}
[data-l=wide] .pn-view{inset:54u 0 0 64u}
.pn-track{position:absolute;inset:0 0 auto;height:300%}
.pn-page{position:relative;height:33.3334%}
.pn-side{position:absolute;left:0;top:54u;bottom:0;z-index:2;width:64u;background:#fff;box-shadow:1u 0 8u rgba(20,30,50,.06)}
.pn-side span{position:relative;display:grid;place-items:center;height:49u;color:#5b636d;transition:color .35s}
.pn-side-on{position:absolute;inset:0 0 auto;height:49u;background:#0a8ee0;transition:transform .5s cubic-bezier(.32,.72,0,1)}
.pn-card{position:absolute;overflow:hidden;border-radius:8u;background:#fff;box-shadow:0 1u 3u rgba(20,30,50,.07),0 4u 14u -6u rgba(20,30,50,.12)}
.pn-card h6{position:absolute;font-size:13u;font-weight:700;color:#4a525c}
.pn-card h5{position:absolute;font-weight:500;color:#10151c}
.pn-title{position:absolute;display:flex;align-items:center}
.pn-title b{font-weight:700}
.pn-period{position:absolute;display:flex;align-items:center}
.pn-period b{font-weight:600;color:#0a7fcb}
.pn-stat{position:absolute;display:flex;align-items:center;justify-content:center}
.pn-stat b{font-weight:700;letter-spacing:-.01em}
.pn-start{justify-content:flex-start}
.pn-note{position:absolute;color:#4a525c}
.pn-spark{position:absolute;left:0;right:0;bottom:0;width:100%;height:55%}
.pn-donut{position:absolute;display:grid;place-items:center}
.pn-donut i{position:absolute;inset:0;border-radius:50%;-webkit-mask:radial-gradient(closest-side,transparent 79%,#000 80.500%);mask:radial-gradient(closest-side,transparent 79%,#000 80.500%)}
.pn-donut b{position:relative;font-weight:500}
.pn-map{position:absolute;inset:0;width:100%;height:100%;font-family:var(--font-text),system-ui,sans-serif}
.pn-pin{position:absolute;z-index:1;translate:-50% -97%;transform-origin:50% 97%}
.pn-pin svg{position:relative;width:100%;height:100%}
.pn-pin i{position:absolute;left:50%;top:38%;width:150%;aspect-ratio:1;margin:-75% 0 0 -75%;border-radius:50%;background:#f57c0c;opacity:0}
.pn-pin-new{z-index:2}
.pn-toast{position:absolute;z-index:3;display:flex;align-items:center;gap:9u;translate:-50% -100%;padding:8u 14u 8u 8u;border-radius:12u;background:#0a1220;color:#fff;box-shadow:0 10u 24u -8u rgba(5,11,20,.55)}
.pn-toast::after{content:"";position:absolute;left:50%;bottom:-5u;width:12u;height:12u;margin-left:-6u;background:#0a1220;transform:rotate(45deg)}
.pn-toast-icon{position:relative;display:grid;place-items:center;width:2.4em;height:2.4em;border-radius:8u;background:#f57c0c}
.pn-toast b{display:block;font-weight:700;line-height:1.25}
.pn-toast em{display:block;font-style:normal;font-size:.86em;color:#b6c4d9;line-height:1.25}
.pn-toggle{position:absolute;z-index:4;display:flex;border-radius:4u;background:#fff;box-shadow:0 1u 5u rgba(0,0,0,.2)}
.pn-toggle b,.pn-toggle span{padding:9u 20u;font-weight:600}
.pn-toggle span{font-weight:400;color:#555;border-left:1px solid #e5e7eb}
.pn-events{position:absolute;z-index:4;overflow:hidden;border-radius:5u;background:#fff;box-shadow:0 2u 10u rgba(0,0,0,.16)}
.pn-events p{display:flex;align-items:center;justify-content:space-between;margin:8u 8u 4u;padding:8u 10u;border:1px solid #e1e4e9;border-radius:4u;color:#9aa3ad}
.pn-events li{display:flex;gap:9u;list-style:none;padding:9u 14u;line-height:1.5}
.pn-events li i{flex:none;width:9u;height:9u;margin-top:5u;border:2.4u solid #1590ff;border-radius:3u}
.pn-events li span{white-space:normal}
.pn-legend{position:absolute;z-index:4;display:grid;grid-template-columns:auto auto;gap:8u 18u;padding:11u 14u;border-radius:5u;background:#fff;box-shadow:0 2u 10u rgba(0,0,0,.16)}
.pn-legend b{grid-column:1/-1;font-weight:700;color:#4a525c}
.pn-legend span{display:flex;align-items:center;gap:6u}
.pn-legend i{width:11u;height:11u;border-radius:50% 50% 50% 2u;transform:rotate(-45deg)}
.pn-legend-row{display:flex;gap:18u}
.pn-select{position:absolute;display:flex;align-items:center;justify-content:space-between;border-radius:4u;background:#fff;box-shadow:0 1u 4u rgba(20,30,50,.1)}
.pn-search{color:#9aa3ad}
.pn-btn{position:absolute;display:flex;align-items:center;justify-content:center;border:1px solid #d6dbe1;border-radius:4u;background:#fff;font-weight:500}
.pn-primary{border:0;background:#0a8ee0;color:#fff}
.pn-grid{position:absolute;height:1px;background:#eceef1}
.pn-tick{position:absolute;text-align:right;color:#222a33}
.pn-xlabel{position:absolute;text-align:center;color:#222a33}
.pn-bar{position:absolute;border-radius:3u 3u 0 0;transform-origin:50% 100%}
.pn-pie{position:absolute}
.pn-pie circle{transform-origin:50px 50px}
.pn-legend-list{position:absolute;display:flex;flex-direction:column;justify-content:center;gap:.55em}
.pn-legend-list li{display:flex;align-items:center;gap:.55em;list-style:none}
.pn-legend-list i{flex:none;width:.72em;height:.72em;border-radius:50%}
.pn-legend-list span{flex:1}
.pn-legend-list b{font-weight:600}
.pn-cell{position:absolute;display:flex;align-items:center;gap:7u}
.pn-cell b{font-weight:600}
.pn-end{justify-content:flex-end}
.pn-name{display:flex;flex-direction:column;gap:3u}
.pn-name b{overflow:hidden;font-weight:600;font-size:1.04em;text-overflow:ellipsis}
.pn-name em{font-style:normal;font-size:.8em;color:#4a525c}
.pn-conn{display:grid;place-items:center;width:32u;height:32u;border-radius:50%;background:#14512a;box-shadow:0 0 0 4u rgba(44,214,104,.2),0 0 14u 2u rgba(44,214,104,.5)}
.pn-conn[data-s=ocupada]{background:#a34d00;box-shadow:0 0 0 4u rgba(245,124,12,.22),0 0 14u 2u rgba(245,124,12,.55)}
.pn-conn[data-s=fora]{background:#555c65;box-shadow:0 0 0 4u rgba(134,141,150,.18)}
[data-l=tall] .pn-top{height:64u;padding:0 22u}
[data-l=tall] .pn-top img{height:25u}
[data-l=tall] .pn-user{gap:18u;font-size:19u}
[data-l=tall] .pn-view{inset:132u 0 0 0}
[data-l=tall] .pn-card{border-radius:12u}
.pn-tabs{position:absolute;left:0;right:0;top:64u;z-index:2;display:grid;grid-template-columns:repeat(3,1fr);height:68u;border-top:1px solid #eceef1;background:#fff;box-shadow:0 3u 8u -4u rgba(20,30,50,.14)}
.pn-tabs span{display:flex;align-items:center;justify-content:center;gap:10u;font-size:20u;font-weight:500;color:#5b636d;transition:color .35s}
.pn-tabs-on{position:absolute;left:0;bottom:0;width:33.3334%;height:5u;background:#0a8ee0;transition:transform .5s cubic-bezier(.32,.72,0,1)}

[data-fase="0"] :is(.pn-i0,.pn-t0){color:#fff}
[data-fase="1"] :is(.pn-i8,.pn-t1){color:#fff}
[data-fase="2"] :is(.pn-i1,.pn-t2){color:#fff}
[data-fase="0"] .pn-t0,[data-fase="1"] .pn-t1,[data-fase="2"] .pn-t2{color:#0a7fcb}
[data-fase="1"] .pn-side-on{transform:translateY(800%)}
[data-fase="2"] .pn-side-on{transform:translateY(100%)}
[data-fase="1"] .pn-tabs-on{transform:translateX(100%)}
[data-fase="2"] .pn-tabs-on{transform:translateX(200%)}

/* ---------- Com a cena montada: cada peça entra na sua vez e volta ao subir ---------- */
[data-vivo] .pn-pin{opacity:0;transform:translateY(-60%) scale(.3);transition:opacity .2s,transform .5s cubic-bezier(.32,.72,0,1)}
[data-vivo][data-pins] .pn-pin{opacity:1;transform:none;transition:opacity .3s ease calc(var(--i)*110ms),transform .7s cubic-bezier(.34,1.56,.64,1) calc(var(--i)*110ms)}
[data-vivo] .pn-events li{opacity:0;transform:translateX(-14px);transition:opacity .25s,transform .35s}
[data-vivo][data-pins] .pn-events li{opacity:1;transform:none;transition:opacity .45s ease calc(var(--i)*90ms + 200ms),transform .6s cubic-bezier(.23,1,.32,1) calc(var(--i)*90ms + 200ms)}
[data-vivo] .pn-toast{opacity:0;transform:translateY(12px) scale(.8);transform-origin:50% 100%;transition:opacity .2s,transform .3s}
[data-vivo][data-aviso] .pn-toast{opacity:1;transform:none;transition:opacity .35s ease,transform .6s cubic-bezier(.34,1.56,.64,1)}
[data-vivo][data-aviso][data-fase="0"] .pn-pin i{animation:pn-pulso 1.6s ease-out infinite}
[data-vivo] .pn-donut i{transform:rotate(-150deg);opacity:0;transition:transform .4s,opacity .3s}
[data-vivo][data-pins] .pn-donut i{transform:none;opacity:1;transition:transform 1.2s cubic-bezier(.23,1,.32,1) .15s,opacity .4s ease .15s}
[data-vivo] .pn-bar{transform:scaleY(0);transition:transform .35s ease}
[data-vivo][data-barras] .pn-bar{transform:none;transition:transform .85s cubic-bezier(.23,1.2,.32,1) calc(var(--i)*70ms + 120ms)}
[data-vivo] .pn-pie circle{opacity:0;transform:rotate(-70deg) scale(.5);transition:opacity .25s,transform .35s}
[data-vivo][data-barras] .pn-pie circle{opacity:1;transform:none;transition:opacity .35s ease calc(var(--i)*80ms + 200ms),transform .9s cubic-bezier(.23,1,.32,1) calc(var(--i)*80ms + 200ms)}
[data-vivo] .pn-legend-list li{opacity:0;transform:translateX(10px);transition:opacity .25s,transform .3s}
[data-vivo][data-barras] .pn-legend-list li{opacity:1;transform:none;transition:opacity .4s ease calc(var(--i)*70ms + 400ms),transform .5s ease calc(var(--i)*70ms + 400ms)}
[data-vivo] .pn-row{opacity:0;transform:translateY(34px);transition:opacity .25s,transform .35s}
[data-vivo][data-linhas] .pn-row{opacity:1;transform:none;transition:opacity .4s ease calc(var(--i)*65ms),transform .65s cubic-bezier(.23,1,.32,1) calc(var(--i)*65ms)}
.pn-export::after{content:"";position:absolute;inset:-5u;border:2.5u solid #0a8ee0;border-radius:8u;opacity:0;transform:scale(1.12);transition:opacity .35s,transform .45s cubic-bezier(.32,.72,0,1)}
[data-exportar] .pn-export{border-color:#0a8ee0;color:#0668a8}
[data-exportar] .pn-export::after{opacity:1;transform:none}
@keyframes pn-pulso{0%{opacity:.55;transform:scale(.35)}100%{opacity:0;transform:scale(1.9)}}
@media (prefers-reduced-motion:reduce){.pn-ui *,.pn-ui *::after{transition:none!important;animation:none!important}}
`;
