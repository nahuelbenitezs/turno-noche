import { CHARS } from './sim/data';

const art = import.meta.env.BASE_URL + 'arte/';

// Una única franja por encima del escenario. La última acción tiene prioridad.
export class CutIn {
  private element = document.createElement('aside');
  private entrance?: Animation;

  constructor(stage: HTMLElement) {
    this.element.hidden = true;
    this.element.setAttribute('aria-hidden','true');
    stage.append(this.element);
  }

  hide() {
    this.entrance?.cancel();
    this.element.hidden = true;
  }

  special(char: number, reduced: boolean) {
    const hero = CHARS[char];
    if (!hero) return;
    const el = this.element;
    el.className = 'cut-in';
    el.style.backgroundImage = 'url(' + art + 'especiales.webp)';
    el.style.backgroundPositionY = (char * 100/3) + '%';
    el.style.setProperty('--accent', '#' + hero.color.toString(16).padStart(6,'0'));
    this.show(hero.name, hero.special, reduced, 940);
  }

  boss(level: number, title: string, reduced: boolean) {
    const el = this.element;
    el.className = 'cut-in boss-intro';
    el.style.backgroundImage = '';
    el.style.backgroundPositionY = '';
    el.style.setProperty('--accent','#ffbd61');
    el.style.setProperty('--portrait', (level%3)*50+'% '+Math.floor(level/3)*100+'%');
    this.show('Jefe de misión  /  0' + (level+1), title, reduced, 1160);
  }

  private show(caption: string, title: string, reduced: boolean, duration: number) {
    this.hide();
    const el = this.element;
    el.hidden = false;
    const name = document.createElement('small');
    name.textContent = caption;
    const move = document.createElement('b');
    move.textContent = title;
    el.replaceChildren(name,move);
    const shift = reduced ? 0 : 80;
    const anim = el.animate([
      { transform: 'translateX(-'+shift+'px)', opacity: 0, easing: 'cubic-bezier(.23,1,.32,1)' },
      { transform: 'translateX(0)', opacity: 1, offset: .16 },
      { transform: 'translateX(0)', opacity: 1, offset: .79 },
      { transform: 'translateX('+shift+'px)', opacity: 0 },
    ], {duration, fill:'both'});
    this.entrance = anim;
    anim.onfinish = () => { if (this.entrance === anim) el.hidden = true; };
  }
}
