import { ColorMatrixFilter, Container, Rectangle, Sprite, Texture } from 'pixi.js';
import { H, W } from '../sim/data';
import { bake } from './art';
import { THEME_LIGHT } from './scene';

// Temperatura del fondo, bruma, intensidad, separación entre luminarias.
const LOOKS = [
  { rgb: [1.03, .99, 1.06], mist: 0x93b4e0, density: .21, gap: 355 },
  { rgb: [.93, 1.04, 1.08], mist: 0x89e5ed, density: .32, gap: 440 },
  { rgb: [1.08, .99, .97], mist: 0xffb486, density: .09, gap: 360 },
  { rgb: [.97, .98, 1.09], mist: 0x9988fb, density: .19, gap: 410 },
  { rgb: [.95, 1.07, 1.02], mist: 0x6cf6cb, density: .22, gap: 472 },
];

function fogTexture() {
  return bake(512, 128, c => {
    // Ruido interpolado en cuatro escalas, estable al desplazar la cámara.
    const hash = (x: number, y: number) => {
      const n = Math.sin(x * 57.41 + y * 113.52) * 47318;
      return n - Math.floor(n);
    };
    const lerp = (a: number, b: number, t: number) => a + (b - a) * t*t*(3-2*t);
    function noise(x: number, y: number) {
      const i = Math.floor(x), j = Math.floor(y);
      return lerp(lerp(hash(i,j),hash(i+1,j),x-i),lerp(hash(i,j+1),hash(i+1,j+1),x-i),y-j);
    }
    const pixels = c.createImageData(512,128);
    for (let y=0; y<128; y++) for (let x=0; x<512; x++) {
      const k = (y*512+x)*4;
      let value = 0;
      for (let scale=1; scale<=8; scale*=2) value += noise(x*scale/92,y*scale/42)/scale;
      const mask = Math.max(0,1-((x-256)/256)**2-((y-64)/64)**2);
      pixels.data[k] = pixels.data[k+1] = pixels.data[k+2] = 255;
      pixels.data[k+3] = 255 * Math.max(0,value-.33) * mask;
    }
    c.putImageData(pixels,0,0);
  });
}

function shaftTexture() {
  return bake(192,384,c => {
    for (let y=0; y<384; y++) {
      const radius = 8 + y*.225;
      const gradient = c.createLinearGradient(96-radius,0,96+radius,0);
      for (const stop of [0,.18,.31,.55,.7,.85,1]) {
        const a = Math.sin(Math.PI*stop) * (.8 + .2*Math.sin(stop*32));
        gradient.addColorStop(stop, 'rgba(255,255,255,'+a+')');
      }
      c.fillStyle = gradient;
      c.globalAlpha = (1-y/384)**.72;
      c.fillRect(0,y,192,1);
    }
  });
}

function reflectionTexture() {
  return bake(256,128,c => {
    for (let i=0;i<380;i++) {
      const x = Math.sin(i*513.7)*Math.sin(i*83.8);
      const y = (i*47.4)%128;
      c.fillStyle = 'white';
      c.globalAlpha = (1-Math.abs(x)) * Math.sin(y*Math.PI/128)*.7;
      c.fillRect(116+x*104,y,4+i%25,1+i%2);
    }
  });
}

function layer(parent: Container, tex: Texture, count: number) {
  return Array.from({length:count}, () => {
    const sp = new Sprite(tex);
    sp.anchor.set(.5); sp.blendMode = 'add';
    return parent.addChild(sp);
  });
}

const wrap = (x: number, width: number) => x - Math.floor(x/width)*width;

export class NightLighting {
  readonly rear = new Container();
  readonly front = new Container();
  private viewport = new Rectangle(-20,-20,W+40,H+40);
  private grade = new ColorMatrixFilter();
  private mist = fogTexture();
  private clouds = layer(this.rear,this.mist,5);
  private wisps = layer(this.front,this.mist,3);
  private beams = layer(this.rear,shaftTexture(),5);
  private water = layer(this.rear,reflectionTexture(),5);
  private pools: Sprite[];
  private reflections = Array.from({length:4}, () => this.rear.addChild(new Sprite(Texture.EMPTY)));
  private lastTheme = -1;
  private active = false;
  private offset = 0;
  private gap = 1;
  private theme = 0;

  constructor(glow: Texture) {
    this.pools = layer(this.rear,glow,5);
  }

  update(background: Container, theme: number, cam: number, t: number, low: boolean) {
    const look = LOOKS[theme];
    this.theme = theme;
    this.gap = look.gap;
    this.offset = theme === 0 ? 145 : 220;
    if (this.active !== !low || this.lastTheme !== theme) {
      this.active = !low;
      this.lastTheme = theme;
      const [r,g,b] = look.rgb;
      // Conserva negros legibles. El filtro no toca actores, señales ni interfaz.
      this.grade.matrix = [
        r,-.024,-.01,0,.002,
        -.014,g,-.01,0,.004,
        -.01,-.01,b,0,.009,
        0,0,0,1,0,
      ];
      background.filterArea = this.viewport;
      background.filters = low ? null : [this.grade];
      this.front.visible = !low;
    }
    // Pixi aplica worldTransform a filterArea. Compensar el desplazamiento
    // para que la máscara cubra la vista también al final del recorrido.
    this.viewport.x = cam - 20;
    this.rear.x = cam;
    this.front.x = cam;
    for (let i=0;i<this.beams.length;i++) {
      const beam = this.beams[i], pool = this.pools[i], water = this.water[i];
      const x = wrap(this.offset+i*this.gap-cam,5*this.gap);
      const px = x > W+200 ? x-5*this.gap : x;
      beam.visible = pool.visible = px > -200 && px < W+200;
      water.visible = beam.visible && !low && theme < 2;
      if (!beam.visible) continue;
      const pulse = .94+.06*Math.sin(t*.036+i);
      beam.tint = pool.tint = water.tint = THEME_LIGHT[theme];
      beam.anchor.set(.5,0); beam.position.set(px-36,theme===0 ? 153 : 0);
      beam.height = theme===0 ? 298 : 452;
      beam.width = theme===2 ? 130 : 260; beam.skew.x = .12;
      beam.alpha = (theme===0 ? .21 : .15)*pulse;
      pool.position.set(px,414); pool.width=270; pool.height=67; pool.alpha=.24*pulse;
      water.position.set(px,458); water.alpha=.29*pulse;
      water.scale.x = .93+.07*Math.sin(t*.045+i);
    }
    for (const group of [this.clouds,this.wisps]) {
      const front = group === this.wisps;
      if (low && front) continue;
      for (let i=0;i<group.length;i++) {
        const sp = group[i];
        sp.visible = !low || i<3;
        const speed = front ? .48 : .19;
        const size = front ? 630 : 780;
        sp.x = wrap(i*577 - t*speed - cam*(front?1.13:.67), W+size) - size/2;
        sp.y = (front ? 514 : 302) + Math.sin(i*11+t*.008)*32;
        sp.width = size; sp.height = front ? 112 : 184;
        sp.tint = look.mist; sp.alpha = look.density*(front ? .53 : 1);
      }
    }
  }

  reflect(slot: number, body: Sprite | undefined, x: number, y: number, grounded: boolean) {
    const image = this.reflections[slot];
    image.visible = this.active && this.theme < 2 && grounded && !!body;
    if (!image.visible || !body) return;
    image.texture = body.texture;
    image.anchor.copyFrom(body.anchor);
    image.position.set(x-this.rear.x,y+3);
    image.scale.set(body.scale.x, -body.scale.y*.56);
    image.skew.x = .11;
    image.tint = 0xabc9ef;
    image.alpha = this.theme === 1 ? .24 : .17;
  }

  shade(x: number) {
    if (!this.active) return 0xffffff;
    const d = Math.abs(wrap(x-this.offset+this.gap/2,this.gap)-this.gap/2);
    const shadow = Math.min(1,d/150);
    const warm = this.theme===0 || this.theme===2;
    const r = 255 - Math.round(shadow*31);
    const g = 255 - Math.round(shadow*21+(warm?9:0)*(1-shadow));
    const b = 255 - Math.round(shadow*8+(warm?28:3)*(1-shadow));
    return (r<<16)|(g<<8)|b;
  }
}
