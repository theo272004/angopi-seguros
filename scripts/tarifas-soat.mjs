// Genera src/pages/tarifas-soat.html a partir de src/data/tarifas-soat-2027.json.
// Las cifras salen de la circular de la Superintendencia Financiera (ver «fuente» en el JSON). Cada fila se comprueba:
// prima + contribución + tasa RUNT = valor total, y la contribución es el 52 % de la prima. Si una no cuadra, no se genera la página.
// Uso: node scripts/tarifas-soat.mjs && node scripts/build.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const d = JSON.parse(readFileSync(new URL('../src/data/tarifas-soat-2027.json', import.meta.url), 'utf8'));
const $ = (n) => '$' + n.toLocaleString('es-CO').replace(/\./g, '.');
for (const c of d.clases) for (const t of c.tablas) for (const f of t.filas) {
  if (f[4] - f[2] - f[3] !== d.runt) throw new Error(`Clase ${c.n}, código ${f[0]}: la suma no cuadra`);
  if (f[3] !== Math.floor((f[2] * 52) / 10000) * 100) throw new Error(`Clase ${c.n}, código ${f[0]}: la contribución no es el 52 % de la prima`);
}
const tabla = (t) => `
          ${t.t ? `<h3 class="soat-sub">${t.t}</h3>` : ''}
          <table class="soat-table">
            <thead><tr><th scope="col">Código</th><th scope="col">Vehículo</th><th scope="col" class="num">Prima</th><th scope="col" class="num">Contribución</th><th scope="col" class="num">Total a pagar</th></tr></thead>
            <tbody>${t.filas.map(([cod, v, p, c, tot]) => `
              <tr><td class="cod">${cod}</td><td class="veh">${v}</td><td class="num" data-l="Prima">${$(p)}</td><td class="num" data-l="Contribución">${$(c)}</td><td class="num tot" data-l="Total">${$(tot)}</td></tr>`).join('')}
            </tbody>
          </table>`;
const fila = (cod, i = 0) => d.clases.flatMap((c) => c.tablas).flatMap((t) => t.filas).filter((f) => f[0] === cod)[i][4];
const html = `---
title: Precio del SOAT 2027: tarifas para moto y carro | Angopi
description: Cuánto cuesta el SOAT en 2027 según tu vehículo. Motos desde ${$(fila(10))} y carros familiares desde ${$(fila(51))}. Tabla completa con el total a pagar.
path: tarifas-soat/
nav: personas
crumb: Tarifas SOAT 2027
light: true
---
<!-- Página generada con scripts/tarifas-soat.mjs: editar src/data/tarifas-soat-2027.json, no este archivo -->
<section class="soat-hero">
  <div class="frame soat-band">
    <div class="soat-band__txt">
      <nav class="breadcrumbs" aria-label="Ruta de navegación"><ol><li><a href="{{root}}">Inicio</a></li><li><a href="{{root}}personas/#soat">Personas</a></li><li aria-current="page">Tarifas SOAT 2027</li></ol></nav>
      <h1 id="titulo"><span class="dim">Tarifas</span> SOAT 2027.</h1>
      <p>Precios vigentes desde el 1 de enero de 2027. El total a pagar ya incluye la contribución y la tasa&nbsp;RUNT.</p>
    </div>
    <div class="btn-row soat-band__btns"><a class="btn btn--light" href="{{link:soat}}" target="_blank" rel="noopener">Comprar mi SOAT{{icon:external:icon--sm}}</a></div>
  </div>
</section>

<section class="soat" aria-labelledby="titulo">
  <div class="soat-layout">
    <nav class="card soat-pick" aria-labelledby="soat-pick-t">
      <h2 id="soat-pick-t">¿Qué vehículo tienes?</h2>
      <ul class="soat-pick__list">${d.clases.map((c) => `<li><a href="#clase-${c.n}"><span class="soat-card__icon">{{icon:${c.icono}}}</span><span><b>${c.nombre}</b><small>Desde ${$(Math.min(...c.tablas.flatMap((t) => t.filas.map((f) => f[4]))))}</small></span></a></li>`).join('')}</ul>
      <p class="soat-pick__help">¿No sabes cuál es tu clase? <a href="{{wa:¡Hola! Quiero saber cuánto cuesta el SOAT de mi vehículo.}}" target="_blank" rel="noopener">Te ayudamos por WhatsApp</a></p>
    </nav>
    <div class="soat-list">${d.clases.map((c) => `
      <article class="card soat-card" id="clase-${c.n}" aria-labelledby="clase-${c.n}-t">
        <header class="soat-card__head"><span class="soat-card__icon">{{icon:${c.icono}}}</span><div><p class="soat-card__kicker">Clase ${c.n}</p><h2 id="clase-${c.n}-t">${c.nombre}</h2></div></header>
        <div class="soat-card__body">${c.tablas.map(tabla).join('')}
        </div>
      </article>`).join('')}
      <p class="soat-note">Tarifas máximas de la <a href="${d.url.replace(/&/g, '&amp;')}" target="_blank" rel="noopener">${d.fuente}</a>. Los valores pueden cambiar según disposición del Gobierno. ¿Dudas sobre tu clase? <a href="{{wa:¡Hola! Quiero saber cuánto cuesta el SOAT de mi vehículo.}}" target="_blank" rel="noopener">Escríbenos por WhatsApp</a>.</p>
    </div>
  </div>
</section>
`;
writeFileSync(new URL('../src/pages/tarifas-soat.html', import.meta.url), html);
console.log('✓ src/pages/tarifas-soat.html');
