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
const preguntas = [
  ['¿Cuánto cuesta el SOAT para moto en 2027?', `En 2027, el SOAT de una moto de menos de 100 c.c. cuesta ${$(fila(11))}; de 100 a 200 c.c., ${$(fila(12))}; y de más de 200 c.c., ${$(fila(13))}. Para un ciclomotor son ${$(fila(10))}.`],
  ['¿Cuánto cuesta el SOAT para un carro familiar en 2027?', `Para un carro familiar modelo 2018 en adelante, el SOAT cuesta ${$(fila(51))} si tiene menos de 1500 c.c., ${$(fila(52))} de 1500 a 2500 c.c. y ${$(fila(53))} si tiene más de 2500 c.c. Si es modelo 2017 o anterior, cuesta ${$(fila(51, 1))}, ${$(fila(52, 1))} y ${$(fila(53, 1))}, en el mismo orden.`],
  ['¿Cuánto cuesta el SOAT para una camioneta en 2027?', `Para camperos y camionetas modelo 2018 en adelante cuesta ${$(fila(21))} con menos de 1500 c.c., ${$(fila(22))} de 1500 a 2500 c.c. y ${$(fila(23))} con más de 2500 c.c. En modelos 2017 o anteriores va de ${$(fila(21, 1))} a ${$(fila(23, 1))}.`],
  ['¿Cuánto cuesta el SOAT para un taxi en 2027?', `Para taxis modelo 2018 en adelante cuesta ${$(fila(71))} con menos de 1500 c.c. y ${$(fila(72))} de 1500 a 2500 c.c. En modelos 2017 o anteriores son ${$(fila(71, 1))} y ${$(fila(72, 1))}.`],
  ['¿Qué cubre el SOAT y qué no?', 'El SOAT cubre a las personas que resultan lesionadas o fallecen en un accidente de tránsito: conductor, pasajeros y peatones. No paga los daños de los vehículos ni el robo. Para eso existe el <a href="{{root}}cotizar/autos/">seguro de carro</a>, que es voluntario.'],
  ['¿Por qué un carro más viejo paga más SOAT?', 'En carros familiares, camionetas, taxis y vehículos de seis o más pasajeros, la tarifa sube cuando el vehículo cumple 10 años. Por eso la tabla separa los modelos 2018 en adelante de los 2017 o anteriores. En las motos la edad no cambia el precio.'],
  ['¿Qué incluye el total a pagar?', `El total suma tres valores: la prima del seguro, una contribución del 52 % de esa prima para el sistema de salud (ADRES) y la tasa RUNT de ${$(d.runt)}.`],
];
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
    <div class="btn-row soat-band__btns"><a class="btn btn--light" href="{{link:soat}}" target="_blank" rel="noopener">Comprar mi SOAT{{icon:external:icon--sm}}</a><a class="btn btn--outline-light" href="#preguntas">Preguntas frecuentes</a></div>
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

<section class="section section--flush-top" id="preguntas" aria-labelledby="preguntas-t">
  <div class="container faq-layout">
    <div class="head reveal">
      <p class="eyebrow">Preguntas frecuentes</p>
      <h2 id="preguntas-t"><span class="dim">Cuánto cuesta el SOAT</span> en 2027.</h2>
    </div>
    <div class="acc reveal">${preguntas.map(([q, r], i) => `
      <details${i ? '' : ' open'}>
        <summary>${q}</summary>
        <div class="faq__body acc__body"><p>${r}</p></div>
      </details>`).join('')}
    </div>
  </div>
</section>
`;
writeFileSync(new URL('../src/pages/tarifas-soat.html', import.meta.url), html);
console.log('✓ src/pages/tarifas-soat.html');
