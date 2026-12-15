// Viñetas del turno. Cada línea conserva una etapa del viaje del sol.
export function vignette(level: number, line: number) {
  const sun = '<circle cx="120" cy="128" r="31" fill="#ff9d38" stroke="#ffe67b" stroke-width="7"/><circle cx="111" cy="117" r="13" stroke="none" fill="#fff6ae"/>';
  const windows = Array.from({length:5}, (_,i)=>`<rect x="${44+i*32}" y="104" width="21" height="25" rx="3" fill="${i===line ? '#fffdb1':'#ffab47'}"/>`).join('');
  const beams = [0,1,2].map(i=>`<circle class="signal" style="animation-delay:-${i*.6}s" cx="120" cy="69" r="68" fill="none" stroke="#88fff2" stroke-width="3"/>`).join('');
  const ship = `<path fill="#9afdf6" d="M74 57Q120 -16 166 57Z"/><path fill="#605288" d="M24 63L77 44H163L216 63L167 79H73Z"/><path stroke="#ffddb0" stroke-dasharray="13 12" d="M51 62H189"/>`;
  const shots = [
    `<path d="M97 76L51 201H189L143 76Z" fill="#81fff8" opacity=".24"/>
     <g class="abduction" style="animation-delay:-${line*.88}s">${sun}</g>${ship}`,
    `<g class="cargo"><path d="M53 -10V44L120 69L187 44V-10" fill="none" stroke="#98c7d2"/>
      <rect x="30" y="69" width="180" height="113" rx="6" fill="#33517a"/>
      <path stroke="#7193ab" stroke-width="8" stroke-dasharray="10 12" d="M40 83H201M40 169H201"/>
      ${sun}</g>`,
    `<path stroke="#81b3c3" d="M10 163H230M22 175H218"/>
     <g class="express"><path fill="#e15344" d="M14 85H179Q201 85 227 145L216 154H14Z"/>
     ${windows}<path stroke="#ffdd86" d="M18 138H221"/></g>
     <text x="120" y="67" fill="#ffe39e" stroke="none" text-anchor="middle" font-size="32" font-family="monospace">04:44</text>`,
    `${beams}<path fill="#304064" stroke="#9bbed7" d="M82 200L120 66L158 200L99 156L135 124H105L141 156Z"/>
     <circle cx="120" cy="69" r="14" fill="#ff6349"/>`,
    `<g class="cargo">${ship}${sun}<path d="M72 75V169L120 199L168 169V75M93 80V180M147 80V180" fill="none" stroke="#ad9ddb" stroke-width="8"/></g>`
  ];
  return `<svg aria-hidden="true" class="story-shot" viewBox="0 0 240 220" stroke="#111328" stroke-width="5" stroke-linejoin="round">${shots[level]}</svg>`;
}
