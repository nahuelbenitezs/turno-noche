const focalPoints = [[69,42],[60,54],[89,25],[79,19],[75,44],[64,38]];

// El tiempo compartido evita reiniciar la lluvia y los destellos al cambiar de interlocutor.
export function vignette(level: number, image: string, lowFx: boolean) {
  const [x,y] = focalPoints[level];
  const time = -performance.now()/1000;
  const motion = ['tractor', 'downpour', 'rail-sparks', 'broadcast', 'reactor', 'sunrise'][level];
  const dust = lowFx ? '' : Array.from({length: level === 1 ? 58 : 20}, (_,i) => {
    const left = (i*137 + i*i*21)%967;
    const top = (i*71 + i*i*3)%550;
    return `<i style="left:${left}px;top:${top}px;animation-delay:${time-i*.37}s"></i>`;
  }).join('');
  return `<div aria-hidden="true" class="cinema ${motion}"
    style="background-image:url('${image}');--x:${x}%;--y:${y}%;--offset:${time}s">
      <div class="radiance"></div>${dust}
    </div>`;
}
