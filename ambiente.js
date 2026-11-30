/* Mostra una fascia evidente quando si usa la copia TEST (stessi dati della produzione) */
(function(){var h=location.hostname;if(!/^test[-.]|[-.]test[-.]|localhost/.test(h)&&location.pathname.indexOf("/galleon-test/")<0)return;
var d=document.createElement("div");d.textContent="⚠️ COPIA TEST — usa i dati veri: clienti, punti e coupon modificati qui cambiano anche in produzione";
d.style.cssText="position:fixed;left:0;right:0;bottom:0;z-index:99999;background:#D6453D;color:#fff;font:700 14px/1.3 system-ui,sans-serif;text-align:center;padding:8px 10px;pointer-events:none;opacity:.95";
(document.body?document.body.appendChild(d):addEventListener("DOMContentLoaded",function(){document.body.appendChild(d)}));
document.title="[TEST] "+document.title;})();
