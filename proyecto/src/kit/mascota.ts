// Mascota del canal (nudo turquesa de seis bucles), trazada a partir de
// public/mascota/mascota_transparente.svg (viewBox 1200×1200) con Path2D.
// Se anima por partes sin deformarla: brazos y guantes giran rígidos desde el hombro,
// el nudo gira despacio, los ojos parpadean, las pupilas miran y la boca se abre con la voz.
import { Ctx, glow } from "./core";

const INK = "#18222F";
const CREAM = "#FFF9E6";
const RIBBONS = ["#14D3D6", "#0BC5CE", "#35E5E4", "#10CCD1", "#26DADD", "#09B8CA"];

const P = (d: string) => new Path2D(d);
const LOOP = P("M -66,-48 L -76,-107 Q -86,-160 -32,-181 Q 28,-200 64,-157 L 104,-92");
const ARM_L = P("M367 646 C308 636 284 647 245 689 C220 714 202 706 184 698");
const ARM_R = P("M849 627 C918 610 932 540 922 469 C918 441 911 418 897 392");
const LEG_L = P("M502 811 C493 844 480 902 486 945");
const LEG_R = P("M696 810 C709 854 719 898 718 945");
const SHOE_L = P("M492 924 C463 930 422 950 406 974 C391 1002 410 1015 447 1014 L514 1010 C540 1008 546 985 531 966 C525 955 514 941 492 924Z");
const SHOE_R = P("M710 926 C731 926 783 942 802 969 C822 999 803 1016 772 1016 L701 1011 C674 1007 665 987 680 965 C691 949 698 938 710 926Z");
const SOLE_L = P("M414 987 Q464 993 532 983");
const SOLE_R = P("M682 983 Q738 996 799 987");
const FACE = P("M486 461 C550 430 663 441 702 488 C742 539 732 627 682 669 C639 707 548 707 490 673 C445 646 432 586 443 530 C450 496 462 477 486 461Z");
const SHINE = P("M468 513 C482 474 515 469 540 466");
const MOUTH = P("M548 625 Q599 633 652 625 C652 665 628 682 599 684 C572 683 548 658 548 625Z");
const TONGUE = P("M574 668 C585 649 616 649 634 670 Q603 692 574 668Z");
const EYE_HL_L = P("M535 543 Q541 527 552 524");
const EYE_HL_R = P("M624 543 Q631 527 641 524");
// Máscara de murciélago (oficial desde 2026-11-02): orejas, capucha recortada a la cara y lentes blancas
const MASK_INK = "#1E2430";
const EAR_L = P("M478 476 L470 362 Q474 352 482 360 L548 446 Z");
const EAR_R = P("M636 444 L702 352 Q711 345 714 356 L708 486 Z");
const COWL = P("M400 400 L800 400 L800 720 L752 720 Q735 640 690 618 Q640 612 598 616 Q556 612 506 618 Q462 640 446 720 L400 720 Z");
const COWL_SHINE = P("M470 520 C482 484 515 470 545 466");
const LENS_L = P("M500 540 Q520 512 584 528 Q578 570 540 584 Q506 576 500 540Z");
const LENS_R = P("M692 540 Q672 512 608 528 Q614 570 652 584 Q686 576 692 540Z");
const GLOVE_R = P("M879 420 C856 407 851 390 843 369 C836 347 839 332 849 328 C859 324 868 332 877 348 L869 303 C866 286 875 278 885 281 C900 284 901 305 904 331 L904 280 C904 260 912 252 923 257 C934 262 934 279 932 319 L949 292 C958 278 970 280 974 290 C980 304 968 321 954 340 C979 324 996 331 997 342 C999 357 980 369 960 383 C950 393 944 413 933 426 C922 443 897 440 879 420Z");
const GLOVE_R_D1 = P("M875 418 Q905 401 930 426");
const GLOVE_R_D2 = P("M901 348 Q910 339 921 344");
const GLOVE_L = P("M203 696 C187 674 178 655 166 651 C151 646 145 660 153 674 L165 688 L125 672 C111 666 101 671 102 681 C102 692 124 707 141 714 L117 710 C102 707 96 716 106 725 C116 735 141 741 160 743 C164 763 177 776 195 771 C207 768 226 753 233 735 C238 720 221 705 203 696Z");
const GLOVE_L_D = P("M161 741 Q178 727 199 728");

const SH_L: [number, number] = [367, 646];
const SH_R: [number, number] = [849, 627];
const HIP_L: [number, number] = [502, 811];
const HIP_R: [number, number] = [696, 810];

export type Mascot = {
  x: number; // centro de los pies (lienzo)
  y: number;
  s?: number; // 1 = 1200 px de viewBox → ~770 px de alto
  t: number;
  talk?: number; // 0..1 apertura de boca
  armR?: number; // giro del brazo derecho (rad, + = hacia fuera/abajo)
  armL?: number; // giro del brazo izquierdo (rad, + = hacia arriba)
  look?: [number, number]; // pupilas -1..1
  blink?: boolean;
  dir?: 1 | -1;
  alpha?: number;
  bob?: boolean;
  aura?: number; // brillo turquesa detrás
  mascara?: boolean; // máscara de murciélago (por defecto true; false = mascota antigua sin máscara)
  capa?: boolean; // capa de vigilante (por defecto true desde 2026-11-07; false = sin capa)
  viento?: number; // 0..1.5 cuánto ondea la capa (por defecto 0.7)
};

const rotAround = (ctx: Ctx, [px, py]: [number, number], a: number) => {
  ctx.translate(px, py);
  ctx.rotate(a);
  ctx.translate(-px, -py);
};

// Capa de vigilante (Adnan, 2026-11-07): índigo con forro turquesa y borde inferior festoneado tipo ala.
// Se dibuja en el espacio local de la mascota (viewBox 1200), detrás de brazos, piernas y nudo.
const drawCapa = (ctx: Ctx, t: number, wind: number) => {
  const w = (k: number) => Math.sin(t * 4.2 + k) * 26 * wind + Math.sin(t * 7.3 + k * 2) * 10;
  const bottom = 1010;
  const left = 230 - 40 * wind + w(0);
  const right = 970 + 40 * wind + w(1.3);
  const path = new Path2D();
  path.moveTo(430, 470);
  path.bezierCurveTo(360, 600, left + 20, 800, left, bottom + w(0.4) * 0.5);
  const n = 5;
  for (let i = 0; i < n; i++) {
    const x0 = left + ((right - left) * i) / n;
    const x1 = left + ((right - left) * (i + 1)) / n;
    const y0 = bottom + w(i * 0.9) * 0.5;
    const y1 = bottom + w((i + 1) * 0.9) * 0.5;
    path.quadraticCurveTo((x0 + x1) / 2, Math.min(y0, y1) - 70, x1, y1);
  }
  path.bezierCurveTo(right - 20, 800, 840, 600, 770, 470);
  path.closePath();
  ctx.save();
  ctx.translate(-12, 10);
  ctx.scale(1.02, 1);
  ctx.fillStyle = "#0BB7C2";
  ctx.fill(path);
  ctx.restore();
  const g = ctx.createLinearGradient(0, 450, 0, 1020);
  g.addColorStop(0, "#2E3878");
  g.addColorStop(1, "#161B3F");
  ctx.save();
  ctx.fillStyle = g;
  ctx.strokeStyle = "#0B0F22";
  ctx.lineWidth = 10;
  ctx.fill(path);
  ctx.stroke(path);
  ctx.strokeStyle = "rgba(255,255,255,0.08)";
  ctx.lineWidth = 8;
  [0.3, 0.5, 0.7].forEach((f, i) => {
    const x = left + (right - left) * f;
    ctx.beginPath();
    ctx.moveTo(600 + (x - 600) * 0.3, 560);
    ctx.quadraticCurveTo(x + w(i) * 0.6, 800, x, 960);
    ctx.stroke();
  });
  ctx.restore();
};

export const mascot = (ctx: Ctx, m: Mascot) => {
  const s = (m.s ?? 0.45) * 1;
  const dir = m.dir ?? 1;
  const t = m.t;
  const bob = m.bob === false ? 0 : Math.sin(t * 3.2) * 7;
  const armR = m.armR ?? 0;
  const armL = m.armL ?? 0;
  const talk = Math.max(0, Math.min(1, m.talk ?? 0));
  const [lx, ly] = m.look ?? [0, 0];
  if ((m.aura ?? 0.6) > 0) glow(ctx, m.x, m.y - 420 * s, 520 * s, "rgba(20,211,214,0.45)", m.aura ?? 0.6);
  ctx.save();
  ctx.globalAlpha = m.alpha ?? 1;
  ctx.translate(m.x, m.y + bob * s);
  ctx.scale(s * dir, s);
  ctx.translate(-600, -1016);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  if (m.capa !== false) drawCapa(ctx, t, m.viento ?? 0.7);
  // brazos (detrás del cuerpo)
  ctx.strokeStyle = INK;
  ctx.save();
  rotAround(ctx, SH_L, armL);
  ctx.lineWidth = 35;
  ctx.stroke(ARM_L);
  ctx.restore();
  ctx.save();
  rotAround(ctx, SH_R, armR);
  ctx.lineWidth = 36;
  ctx.stroke(ARM_R);
  ctx.restore();
  // piernas: leve balanceo, zapatos rígidos con cada pierna
  const sway = Math.sin(t * 3.2) * 0.025;
  [
    [LEG_L, HIP_L, SHOE_L, SOLE_L, sway],
    [LEG_R, HIP_R, SHOE_R, SOLE_R, -sway],
  ].forEach(([leg, hip, shoe, sole, a]) => {
    ctx.save();
    rotAround(ctx, hip as [number, number], a as number);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 34;
    ctx.stroke(leg as Path2D);
    ctx.fillStyle = CREAM;
    ctx.lineWidth = 8;
    ctx.fill(shoe as Path2D);
    ctx.stroke(shoe as Path2D);
    ctx.lineWidth = 6;
    ctx.stroke(sole as Path2D);
    ctx.restore();
  });
  // nudo: contorno + cintas, giro lento
  ctx.save();
  ctx.translate(600, 577);
  ctx.scale(1.19, 1.19);
  ctx.rotate(t * 0.22 + Math.sin(t * 1.3) * 0.05);
  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 3);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 73;
    ctx.stroke(LOOP);
    ctx.restore();
  }
  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 3);
    ctx.strokeStyle = RIBBONS[i];
    ctx.lineWidth = 58;
    ctx.stroke(LOOP);
    ctx.restore();
  }
  ctx.restore();
  const masked = m.mascara !== false;
  // orejas de murciélago (detrás del contorno de la cara)
  if (masked) {
    ctx.fillStyle = MASK_INK;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 10;
    [EAR_L, EAR_R].forEach((e) => { ctx.fill(e); ctx.stroke(e); });
  }
  // rostro
  ctx.fillStyle = "#12CFD3";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 10;
  ctx.fill(FACE);
  ctx.stroke(FACE);
  ctx.save();
  ctx.globalAlpha *= 0.8;
  ctx.strokeStyle = "#8CFFF4";
  ctx.lineWidth = 13;
  ctx.stroke(SHINE);
  ctx.restore();
  if (masked) {
    // capucha recortada a la cara + brillo, contorno de cara encima
    ctx.save();
    ctx.clip(FACE);
    ctx.fillStyle = MASK_INK;
    ctx.fill(COWL);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 9;
    ctx.stroke(COWL);
    ctx.globalAlpha *= 0.55;
    ctx.strokeStyle = "#56637A";
    ctx.lineWidth = 12;
    ctx.stroke(COWL_SHINE);
    ctx.restore();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 10;
    ctx.stroke(FACE);
    // lentes blancas: parpadean (cierre vertical) y se desplazan un poco con la mirada
    ctx.save();
    ctx.translate(lx * 4, ly * 3);
    ctx.translate(0, 550);
    ctx.scale(1, m.blink ? 0.12 : 1);
    ctx.translate(0, -550);
    ctx.fillStyle = "#FFF9EB";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 8;
    [LENS_L, LENS_R].forEach((l) => { ctx.fill(l); ctx.stroke(l); });
    ctx.restore();
  } else {
    // ojos (parpadeo = cierre vertical alrededor del centro del ojo)
    const eyeK = m.blink ? 0.08 : 1;
    ([
      [543, -9, 552, -7, EYE_HL_L],
      [649, 8, 640, 8, EYE_HL_R],
    ] as [number, number, number, number, Path2D][]).forEach(([ex, er, px, pr, hl]) => {
      ctx.save();
      ctx.translate(0, 550);
      ctx.scale(1, eyeK);
      ctx.translate(0, -550);
      ctx.beginPath();
      ctx.ellipse(ex, 550, 37, 54, (er * Math.PI) / 180, 0, Math.PI * 2);
      ctx.fillStyle = "#FFF9EB";
      ctx.fill();
      ctx.lineWidth = 8;
      ctx.strokeStyle = INK;
      ctx.stroke();
      if (!m.blink) {
        ctx.save();
        ctx.translate(lx * 11, ly * 10);
        ctx.beginPath();
        ctx.ellipse(px, 556, 21, 37, (pr * Math.PI) / 180, 0, Math.PI * 2);
        ctx.fillStyle = "#18171B";
        ctx.fill();
        ctx.strokeStyle = "#FFF9E9";
        ctx.lineWidth = 7;
        ctx.stroke(hl);
        ctx.restore();
      }
      ctx.restore();
    });
  }
  // boca: se abre hacia abajo desde el labio superior
  ctx.save();
  ctx.translate(0, 627);
  ctx.scale(1, 0.32 + 0.68 * talk);
  ctx.translate(0, -627);
  ctx.fillStyle = "#4B2026";
  ctx.fill(MOUTH);
  ctx.fillStyle = "#F57480";
  ctx.fill(TONGUE);
  ctx.restore();
  ctx.save();
  ctx.translate(0, 627);
  ctx.scale(1, 0.32 + 0.68 * talk);
  ctx.translate(0, -627);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 8;
  ctx.stroke(MOUTH);
  ctx.restore();
  // guantes (delante), rígidos con su brazo
  ctx.fillStyle = CREAM;
  ctx.strokeStyle = INK;
  ctx.save();
  rotAround(ctx, SH_R, armR);
  ctx.lineWidth = 7.5;
  ctx.fill(GLOVE_R);
  ctx.stroke(GLOVE_R);
  ctx.lineWidth = 6;
  ctx.stroke(GLOVE_R_D1);
  ctx.lineWidth = 4;
  ctx.stroke(GLOVE_R_D2);
  ctx.restore();
  ctx.save();
  rotAround(ctx, SH_L, armL);
  ctx.lineWidth = 7.5;
  ctx.fill(GLOVE_L);
  ctx.stroke(GLOVE_L);
  ctx.lineWidth = 5;
  ctx.stroke(GLOVE_L_D);
  ctx.restore();
  ctx.restore();
  // posiciones útiles en el lienzo
  const toCanvas = (q: [number, number], piv: [number, number], a: number): [number, number] => {
    const dx = q[0] - piv[0];
    const dy = q[1] - piv[1];
    const rx = piv[0] + dx * Math.cos(a) - dy * Math.sin(a);
    const ry = piv[1] + dx * Math.sin(a) + dy * Math.cos(a);
    return [m.x + (rx - 600) * s * dir, m.y + bob * s + (ry - 1016) * s];
  };
  return { handR: toCanvas([920, 330], SH_R, armR), handL: toCanvas([140, 700], SH_L, armL), head: [m.x, m.y - 440 * s] as [number, number] };
};

// Gestos habituales (giros de brazos en rad)
export const GEST = {
  idle: (t: number) => ({ armR: 0.9 + Math.sin(t * 2.1) * 0.06, armL: -0.15 + Math.sin(t * 1.7) * 0.05 }),
  wave: (t: number) => ({ armR: Math.sin(t * 9) * 0.28, armL: -0.1 }),
  point: (t: number) => ({ armR: 0.25 + Math.sin(t * 2) * 0.04, armL: -0.1 }), // mano arriba, señalando
  explain: (t: number) => ({ armR: 0.7 + Math.sin(t * 4.3) * 0.22, armL: 0.25 + Math.sin(t * 3.7 + 1) * 0.2 }),
  cheer: (t: number) => ({ armR: Math.sin(t * 10) * 0.12, armL: 1.2 + Math.sin(t * 10) * 0.12 }),
  shrug: (t: number) => ({ armR: 1.0, armL: 0.55 + Math.sin(t * 2) * 0.05 }),
};
