// Geanimeerde uitleg per oefening. Eén figuur, per oefening alleen de houdingen, het toestel en de stappen.
// Gebruik: oefAnimatie.heeft(key) en oefAnimatie.open(key, naam, tips).
// Nieuwe oefening toevoegen: zet hem in ANIMATIES met dezelfde key als in ALLE_OEFENINGEN.
const oefAnimatie = (() => {
  const RAD = Math.PI / 180;
  const mix = (a, b, t) => a + (b - a) * t;
  const klem = t => Math.max(0, Math.min(1, t));
  const zacht = t => t * t * (3 - 2 * t);
  const n = v => +v.toFixed(1);

  const LIJF = '#d5dceb', STAAL = '#5b6680', KUSSEN = '#8490aa', STANG = '#fff', KABEL = '#aab4c8',
        KAART = 'var(--surface)', ACCENT = '#ff7038';

  // ── Tekenhulpen ──
  const lijn = (p, w, k, extra='') => `<polyline fill="none" stroke-linecap="round" stroke-linejoin="round" points="${p.map(q => q.map(n).join()).join(' ')}" stroke="${k}" stroke-width="${w}" ${extra}/>`;
  const stip = (p, r, k) => `<circle cx="${n(p[0])}" cy="${n(p[1])}" r="${r}" fill="${k}"/>`;
  const vlak = (d, k, o=1) => `<path d="${d}" fill="${k}" stroke="${k}" stroke-width="4" stroke-linejoin="round" opacity="${n(o * 10) / 10}"/>`;
  const lid = (p, w) => lijn(p, w + 6, KAART) + lijn(p, w, LIJF);
  const spier = (a, b, w, o) => lijn([a, b], w, ACCENT, `opacity="${o.toFixed(2)}"`);
  const beide = f => f(1) + f(-1);
  const katrol = p => stip(p, 11, STAAL) + stip(p, 4, KAART);
  // Bewegingspijl: heen in fase 1, terug in fase 3
  const pijl = (fase, a, b) => {
    if (fase !== 1 && fase !== 3) return '';
    if (fase === 3) [a, b] = [b, a];
    const h = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const punt = d => [b[0] - 18 * Math.cos(h + d), b[1] - 18 * Math.sin(h + d)];
    return lijn([a, b], 7, ACCENT) + lijn([punt(.75), b, punt(-.75)], 7, ACCENT);
  };
  // Elleboog tussen schouder en hand; kant bepaalt de buigrichting
  const elleboog = (s, h, kant=1) => {
    const dx = h[0] - s[0], dy = h[1] - s[1], d = Math.hypot(dx, dy), m = Math.min(d, 101.5);
    const a = (m * m + 52 * 52 - 50 * 50) / (2 * m), o = Math.sqrt(Math.max(0, 52 * 52 - a * a)) * kant;
    return [s[0] + dx / d * a - dy / d * o, s[1] + dy / d * a + dx / d * o];
  };
  const arm = (s, e, h, w=17) => lid([s, e, h], w) + stip(e, 6, ACCENT) + stip(h, 10, LIJF);

  // ── Lichaam ──
  // Van opzij, kijkend naar rechts. hoek: graden achterover (90 = liggend op de rug)
  function opzij(heup, hoek, schouder=95) {
    const u = [-Math.sin(hoek * RAD), -Math.cos(hoek * RAD)], f = [-u[1], u[0]];
    const op = (a, b) => [heup[0] + u[0] * a + f[0] * b, heup[1] + u[1] * a + f[1] * b];
    const P = (...z) => z.map(v => op(...v).map(n).join()).join(' ');
    return { op, P, schouder: op(schouder, 0),
      svg: `<path d="M${P([-10,-15])} Q${P([45,-20],[schouder-9,-12])} Q${P([schouder+5,-4],[schouder,7])} Q${P([80,24],[60,19])} Q${P([25,13],[-8,15])}Z" fill="${LIJF}" stroke="${LIJF}" stroke-width="6" stroke-linejoin="round"/>`
        + lijn([op(96,0), op(115,3)], 15, LIJF) + stip(op(135,6), 19, LIJF) };
  }
  // Van voren of achteren; ogen alleen van voren
  function recht(sy, hy, voor) {
    const X = 150;
    return `<path d="M${X-37},${n(sy)} Q${X-20},${n(sy-12)} ${X},${n(sy-14)} Q${X+20},${n(sy-12)} ${X+37},${n(sy)} L${X+30},${n(sy+34)} L${X+21},${hy-18} L${X+25},${hy+12} L${X-25},${hy+12} L${X-21},${hy-18} L${X-30},${n(sy+34)}Z" fill="${LIJF}" stroke="${LIJF}" stroke-width="8" stroke-linejoin="round"/>`
      + lijn([[X,sy-10],[X,sy-22]], 16, LIJF) + stip([X,sy-42], 19, LIJF)
      + (voor ? beide(v => stip([X+v*7,sy-44], 2.5, STAAL)) : '');
  }
  // Van boven, kijkend naar de bovenkant van het beeld
  const boven = y => `<ellipse cx="150" cy="${y}" rx="46" ry="20" fill="${LIJF}"/>`;
  const bovenHoofd = y => `<circle cx="150" cy="${y-6}" r="22" fill="${KAART}"/>` + stip([150,y-26], 5, LIJF) + stip([150,y-6], 19, LIJF);
  const borst = (sy, o) => beide(v => vlak(`M${150+v*5},${sy+9} Q${150+v*30},${sy+2} ${150+v*31},${sy+20} Q${150+v*20},${sy+38} ${150+v*5},${sy+32}Z`, ACCENT, o));

  const zitbeen = lid([[122,250],[190,250],[188,340],[206,344]], 22);
  const zitbeenVoor = beide(v => lid([[150+v*20,262],[150+v*30,268],[150+v*32,342]], 20));
  const vloer = lijn([[40,354],[244,354]], 6, STAAL), vloer2 = lijn([[60,354],[240,354]], 6, STAAL);
  const stoel = x => lijn([[x-2,348],[x-2,280]], 9, STAAL) + lijn([[x-30,276],[x+36,276]], 14, STAAL);

  // ── Oefeningen ──
  // duur: seconden per fase (start, heen, vasthouden, terug)
  // teken(p, e, fase, q): p = 0 begin tot 1 eind van de beweging, e = spierspanning 0 tot 1
  const ANIMATIES = {
    pulldown: {
      duur: [1,1.6,1,3], beeld: ['24 6 232 358','34 6 232 358'], kijk: ['Van opzij','Van achteren'], spier: 'Brede rugspier',
      stappen: [['Start','Armen lang, stang iets breder dan je schouders. Bovenbenen klem onder de rol.'],['Trek omlaag','Eerst je schouders laag, dan je ellebogen naar beneden. Adem uit.'],['Houd 1 tel vast','Stang bij je bovenborst. Knijp je schouderbladen samen.'],['Langzaam terug','In 3 tellen omhoog tot je armen weer lang zijn. Adem in.']],
      teken(p, e, fase, q) {
        const s = [0, zacht(klem(q / .35)), 1, 1 - zacht(klem((q - .65) / .35))][fase];
        if (fase === 1) p = zacht(klem((q - .18) / .82));
        const sy = mix(150,160,s), hoek = mix(69,-55,p) * RAD, ex = 33 + 52 * Math.cos(hoek), ey = sy - 52 * Math.sin(hoek), y = ey - mix(47,36,p);
        const L = opzij([120,250], mix(5,14,p), mix(99,93,s)), hand = [mix(138,129,p), y], el = elleboog(L.schouder, hand), k = mix(22, 12, Math.max(s * .4, p));
        return [
          vloer + lijn([[244,354],[244,22],[135,22]], 8, STAAL) + stoel(110) + lijn([[244,226],[180,223]], 6, STAAL)
          + lijn([[139,28],hand], 3, KABEL) + katrol([135,26])
          + lijn([[118,167],[210,167]], 3, ACCENT, 'stroke-dasharray="2 8"') + `<text x="156" y="190">tot hier</text>`
          + zitbeen + stip([176,223], 13, KUSSEN) + L.svg
          + `<path d="M${L.P([82,-13])} Q${L.P([50,-19],[18,-12])} Q${L.P([45,2],[78,5])}Z" fill="${ACCENT}" opacity="${e}"/>`
          + lijn([[hand[0]-7,y],[hand[0]+7,y]], 9, STANG) + arm(L.schouder, el, hand) + stip(hand, 4.5, STAAL) + pijl(fase, [182,88], [182,146]),
          vloer2 + lijn([[150,8],[150,20]], 8, STAAL) + lijn([[150,28],[150,y]], 3, KABEL) + katrol([150,24])
          + lijn([[58,y+9],[74,y],[226,y],[242,y+9]], 8, STANG)
          + beide(v => lid([[150+v*18,262],[150+v*38,300],[150+v*38,344]], 20)) + lijn([[104,240],[196,240]], 20, KUSSEN) + lijn([[150,350],[150,284]], 10, STAAL)
          + recht(sy, 250)
          + beide(v => `<path d="M${150+v*33},${sy+20} Q${150+v*30},${sy+52} ${150+v*7},244 Q${150+v*5},${sy+58} ${150+v*8},${sy+42} Z" fill="${ACCENT}" opacity="${e}"/>` + vlak(`M${150+v*(k-6)},${sy+6} L${150+v*(k+9)},${sy+5} L${150+v*(k-1)},${sy+36}Z`, '#7f8ba6'))
          + beide(v => arm([150+v*33,sy+2], [150+v*ex,ey], [150+v*72,y]))
          + lijn([[108,273],[192,273]], 16, STAAL)
        ];
      }
    },

    chestpress: {
      duur: [1,1.4,.6,2.6], beeld: ['24 62 232 298','34 62 232 298'], kijk: ['Van opzij','Van boven'], spier: 'Borst',
      stappen: [['Start','Rug en hoofd tegen de leuning, voeten plat. Handgrepen op borsthoogte.'],['Druk naar voren','Druk de handgrepen rustig van je af. Adem uit.'],['Bijna gestrekt','Stop vlak voordat je ellebogen op slot gaan. Schouders blijven tegen de leuning.'],['Langzaam terug','In 2 à 3 tellen terug, tot je ellebogen naast je lijf zijn. Adem in.']],
      teken(p, e, fase) {
        const L = opzij([112,250], 6), hand = [mix(140,194,p), mix(182,176,p)], S = L.schouder;
        const el0 = elleboog(S, hand), m = [(S[0]+hand[0])/2, (S[1]+hand[1])/2], el = [mix(m[0],el0[0],.85), mix(m[1],el0[1],.85)];
        const h = v => [150+v*mix(56,42,p), mix(218,158,p)], sch = v => [150+v*34,250];
        return [
          vloer + lijn([[46,354],[46,76],[154,76]], 8, STAAL) + stoel(112) + lijn([[84,262],[70,112]], 13, KUSSEN) + lijn([[46,190],[76,190]], 7, STAAL)
          + lijn([[154,76],hand], 6, STAAL) + stip([154,76], 9, STAAL) + zitbeen + L.svg
          + `<path d="M${L.P([88,8])} Q${L.P([80,25],[60,19])} Q${L.P([66,6],[88,8])}Z" fill="${ACCENT}" stroke="${ACCENT}" stroke-width="4" opacity="${e}"/>`
          + lijn([[hand[0],hand[1]-9],[hand[0],hand[1]+9]], 9, STANG) + arm(S, el, hand) + stip(hand, 4.5, STAAL) + pijl(fase, [168,214], [222,214]),
          lijn([[112,284],[188,284]], 16, KUSSEN) + beide(v => lijn([[150+v*100,316],[150+v*100,h(v)[1]],[150+v*30,h(v)[1]]], 7, STAAL) + lijn([[h(v)[0]-12,h(v)[1]],[h(v)[0]+12,h(v)[1]]], 9, STANG))
          + beide(v => lid([[150+v*16,240],[150+v*20,178]], 22)) + boven(252)
          + beide(v => `<path d="M${150+v*3},224 Q${150+v*28},222 ${150+v*40},242 Q${150+v*22},252 ${150+v*3},246Z" fill="${ACCENT}" opacity="${e}"/>`)
          + beide(v => arm(sch(v), elleboog(sch(v), h(v), v), h(v))) + bovenHoofd(266) + pijl(fase, [150,150], [150,98])
        ];
      }
    },

    triceps: {
      duur: [1,1.2,1,2.4], beeld: ['24 6 232 358','34 6 232 358'], kijk: ['Van opzij','Van voren'], spier: 'Triceps (achterkant bovenarm)',
      stappen: [['Start','Sta rechtop, knieën licht gebogen. Ellebogen tegen je zij, onderarmen schuin omhoog.'],['Duw omlaag','Alleen je onderarmen bewegen. Je ellebogen blijven op hun plek. Adem uit.'],['Houd 1 tel vast','Armen gestrekt, stang voor je bovenbenen. Span je triceps aan.'],['Langzaam terug','Laat de stang rustig omhoog komen tot net boven je ellebogen. Adem in.']],
      teken(p, e, fase) {
        const L = opzij([104,190], -6, 93), S = L.schouder, el = [S[0]-2,S[1]+52], a = mix(118,14,p) * RAD, hand = [el[0]+50*Math.sin(a), el[1]+50*Math.cos(a)], y = hand[1];
        return [
          vloer + lijn([[244,354],[244,22],[186,22]], 8, STAAL) + lijn([[190,28],hand], 3, KABEL) + katrol([186,26])
          + lid([[106,196],[114,268],[102,340],[122,344]], 22) + L.svg + arm(S, el, hand)
          + spier([S[0]-6,S[1]+12], [el[0]-5,el[1]-10], 8, e) + stip(hand, 7, STANG) + stip(hand, 3, STAAL) + pijl(fase, [200,120], [200,178]),
          vloer2 + beide(v => lid([[150+v*14,198],[150+v*20,268],[150+v*20,342]], 21)) + recht(98,190,true)
          + beide(v => lid([[150+v*36,100],[150+v*42,150]], 17))
          + lijn([[150,8],[150,y]], 3, KABEL) + lijn([[112,y],[188,y]], 8, STANG)
          + beide(v => lid([[150+v*42,150],[150+v*24,y]], 16) + stip([150+v*42,150], 6, ACCENT) + stip([150+v*24,y], 10, LIJF))
        ];
      }
    },

    facepull: {
      duur: [1,1.5,1,2.6], beeld: ['24 14 232 346','34 14 232 346'], kijk: ['Van opzij','Van boven'], spier: 'Achterkant schouders',
      stappen: [['Start','Sta stevig, kabel op hoofdhoogte of iets hoger. Armen lang naar voren.'],['Trek naar je gezicht','Ellebogen hoog en naar buiten. Trek het touw uit elkaar. Adem uit.'],['Houd 1 tel vast','Handen naast je oren. Knijp je schouderbladen samen.'],['Langzaam terug','Rustig terug tot je armen lang zijn. Romp blijft stil. Adem in.']],
      teken(p, e, fase) {
        const L = opzij([92,190], 2, 93), S = L.schouder, hand = [mix(180,108,p), mix(72,58,p)], el = [mix(S[0]+48,S[0]-12,p), mix(85,94,p)];
        const hk = mix(-8,96,p) * RAD, el2 = v => [150+v*(34+52*Math.sin(hk)), 250-52*Math.cos(hk)], h2 = v => [150+v*mix(10,38,p), mix(156,232,p)], t = [150, h2(1)[1]-mix(26,20,p)];
        return [
          vloer + lijn([[244,354],[244,30]], 8, STAAL) + lijn([[236,46],[hand[0]+16,hand[1]-2]], 3, KABEL) + katrol([238,46])
          + lid([[94,196],[100,268],[88,340],[108,344]], 22) + L.svg + lijn([[hand[0]+18,hand[1]-2],hand], 6, STANG) + arm(S, el, hand)
          + stip([S[0]-6,S[1]+3], 9, LIJF) + `<circle cx="${n(S[0]-6)}" cy="${n(S[1]+3)}" r="9" fill="${ACCENT}" opacity="${e}"/>` + pijl(fase, [208,104], [150,104]),
          lijn([[110,60],[190,60]], 8, STAAL) + lijn([[150,66],t], 3, KABEL) + katrol([150,64]) + beide(v => lijn([t,h2(v)], 6, STANG)) + boven(252)
          + beide(v => arm([150+v*34,250], el2(v), h2(v))) + beide(v => `<ellipse cx="${150+v*34}" cy="260" rx="13" ry="9" fill="${ACCENT}" opacity="${e}"/>`)
          + bovenHoofd(252) + (fase === 2 ? beide(v => pijl(1, [150+v*52,292], [150+v*20,292])) : pijl(fase, [205,130], [205,182]))
        ];
      }
    },

    bankdrukken: {
      duur: [1,2.4,.6,1.4], beeld: ['24 98 232 256','34 98 232 256'], kijk: ['Van opzij','Van boven'], spier: 'Borst',
      stappen: [['Start','Plat op de bank, voeten plat op de grond. Stang met gestrekte armen boven je schouders.'],['Laat zakken','In 2 à 3 tellen naar het midden van je borst. Ellebogen schuin naar buiten, onder de stang. Adem in.'],['Raak je borst licht','Even stil, niet laten stuiteren. Polsen recht.'],['Druk omhoog','Druk de stang terug tot boven je schouders. Adem uit.']],
      teken(p, e, fase) {
        const L = opzij([187,238], 90), S = L.schouder, hand = [mix(95,118,p), mix(139,204,p)], el = [hand[0], hand[1]+46], y = mix(172,202,p);
        return [
          lijn([[40,344],[244,344]], 6, STAAL) + lijn([[70,344],[70,150]], 7, STAAL) + lijn([[60,144],[70,152],[80,152]], 6, STAAL)
          + lijn([[84,340],[84,268]], 8, STAAL) + lijn([[176,340],[176,268]], 8, STAAL) + lijn([[42,264],[194,264]], 13, KUSSEN)
          + lid([[190,238],[232,228],[226,328],[242,334]], 22) + L.svg
          + `<ellipse cx="118" cy="224" rx="21" ry="8" fill="${ACCENT}" opacity="${e}"/>`
          + arm(S, el, hand) + `<circle cx="${n(hand[0])}" cy="${n(hand[1])}" r="27" fill="none" stroke="${STAAL}" stroke-width="7"/>` + stip(hand, 7, STANG) + pijl(fase, [168,142], [168,194]),
          lijn([[150,124],[150,250]], 56, KUSSEN) + beide(v => lid([[150+v*16,262],[150+v*36,300],[150+v*40,350]], 21)) + recht(168,250,true) + borst(168, e)
          + beide(v => lid([[150+v*34,170],[150+v*mix(56,72,p),mix(172,208,p)],[150+v*72,y]], 17))
          + lijn([[46,y],[254,y]], 6, STANG) + beide(v => lijn([[150+v*103,y-26],[150+v*103,y+26]], 11, STAAL) + stip([150+v*72,y], 10, LIJF))
        ];
      }
    },

    curls: {
      duur: [1,1.4,1,2.6], beeld: ['24 86 232 274','34 86 232 274'], kijk: ['Van opzij','Van voren'], spier: 'Biceps',
      stappen: [['Start','Rug tegen de leuning, armen lang langs je lijf, handpalmen naar voren.'],['Krul omhoog','Alleen je onderarmen bewegen. Ellebogen blijven naast je lijf. Adem uit.'],['Houd 1 tel vast','Dumbbells vlak voor je schouders. Span je biceps aan.'],['Langzaam zakken','In 2 à 3 tellen omlaag tot je armen weer lang zijn. Adem in.']],
      teken(p, e, fase) {
        const L = opzij([112,250], 5), S = L.schouder, el = [S[0]+2,S[1]+52], a = mix(8,145,p) * RAD, hand = [el[0]+50*Math.sin(a), el[1]+50*Math.cos(a)], y = hand[1];
        return [
          vloer + stoel(112) + lijn([[84,264],[72,140]], 13, KUSSEN) + zitbeen + L.svg + arm(S, el, hand)
          + spier([S[0]+6,S[1]+14], [el[0]+5,el[1]-12], 9, e) + stip(hand, 14, STANG) + stip(hand, 5, STAAL) + pijl(fase, [186,222], [186,166]),
          vloer2 + lijn([[150,150],[150,250]], 62, KUSSEN) + lijn([[150,350],[150,284]], 10, STAAL) + lijn([[110,274],[190,274]], 16, STAAL)
          + recht(157,250,true) + zitbeenVoor
          + beide(v => { const h = [150+v*50,y]; return lid([[150+v*37,160],[150+v*45,209],h], 17) + spier([150+v*39,174], [150+v*43,196], 9, e) + stip([150+v*45,209], 6, ACCENT)
              + lijn([[h[0]-13,y],[h[0]+13,y]], 6, STANG) + stip(h, 9, LIJF) + lijn([[h[0]-15,y-8],[h[0]-15,y+8]], 8, STANG) + lijn([[h[0]+15,y-8],[h[0]+15,y+8]], 8, STANG); })
        ];
      }
    },
  };

  // ── Venster ──
  const CSS = `
    #oef-anim{position:fixed;inset:0;margin:auto;width:100%;max-width:480px;max-height:100%;border:0;background:var(--bg);color:var(--text);padding:16px;border-radius:var(--radius);overflow-y:auto}
    #oef-anim::backdrop{background:rgba(0,0,0,.7)}
    #oef-anim .kop{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:12px}
    #oef-anim h2{margin:0;font-size:20px}
    #oef-anim .kop button{min-height:44px;flex-shrink:0}
    #oef-anim .beeld{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));background:var(--surface);border:1px solid var(--border);border-radius:var(--radius);overflow:hidden}
    #oef-anim figure{padding:8px 2px 4px}#oef-anim figure+figure{border-left:1px solid var(--border)}
    #oef-anim figcaption{text-align:center;font-size:13px;color:var(--muted)}
    #oef-anim svg{display:block;width:100%;height:auto}
    #oef-anim svg text{font-size:17px;font-weight:600;fill:var(--text)}
    #oef-anim .spier{font-size:13px;color:var(--muted);margin:8px 0}
    #oef-anim .spier::before{content:'';display:inline-block;width:10px;height:10px;border-radius:50%;background:${ACCENT};margin-right:6px}
    #oef-anim .knoppen{display:flex;gap:8px;margin-bottom:10px}
    #oef-anim .knoppen button{min-height:44px;width:auto}#oef-anim .knoppen button:first-child{flex:1}
    #oef-anim [aria-pressed=true]{border-color:${ACCENT};color:${ACCENT}}
    #oef-anim .stap{display:block;position:relative;overflow:hidden;width:100%;text-align:left;font:inherit;font-size:14px;line-height:1.4;color:var(--muted);background:var(--surface);border:1px solid var(--border);border-radius:var(--radius);padding:9px 12px;margin-bottom:6px;cursor:pointer}
    #oef-anim .stap b{display:block;font-size:15px;color:var(--text)}
    #oef-anim .stap.nu{border-color:${ACCENT};color:var(--text)}#oef-anim .stap.nu b{color:${ACCENT}}
    #oef-anim .stap i{position:absolute;left:0;bottom:0;width:100%;height:3px;background:${ACCENT};transform:scaleX(0);transform-origin:left}`;

  let dlg, oef, t = 0, speelt = false, traag = false, vorig = 0, frame = 0;
  const $ = s => dlg.querySelector(s);

  function maakVenster() {
    document.head.insertAdjacentHTML('beforeend', `<style>${CSS}</style>`);
    document.body.insertAdjacentHTML('beforeend', `<dialog id="oef-anim" aria-labelledby="oef-anim-titel">
      <div class="kop"><h2 id="oef-anim-titel"></h2><button class="btn btn-sm btn-ghost" data-doe="sluit">✕ Sluiten</button></div>
      <div class="tips"></div>
      <div class="beeld"><figure><figcaption></figcaption><svg aria-hidden="true"></svg></figure><figure><figcaption></figcaption><svg aria-hidden="true"></svg></figure></div>
      <div class="spier"></div>
      <div class="knoppen"><button class="btn btn-secondary" data-doe="speel"></button><button class="btn btn-ghost" data-doe="traag" aria-pressed="false">Halve snelheid</button></div>
      <div class="stappen"></div></dialog>`);
    dlg = document.getElementById('oef-anim');
    dlg.addEventListener('close', () => cancelAnimationFrame(frame));
    dlg.addEventListener('click', ev => {
      if (ev.target === dlg) {
        // Klik naast het venster sluit; de eigen rand van het venster telt niet mee
        const r = dlg.getBoundingClientRect();
        if (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom) dlg.close();
        return;
      }
      const knop = ev.target.closest('button');
      if (!knop) return;
      if (knop.dataset.doe === 'sluit') return dlg.close();
      if (knop.dataset.doe === 'speel') speelt = !speelt;
      if (knop.dataset.doe === 'traag') { traag = !traag; knop.setAttribute('aria-pressed', traag); }
      if (knop.dataset.stap) naarStap(+knop.dataset.stap);
      toon();
    });
  }

  // Stilzetten halverwege een stap, daar is de houding het duidelijkst
  function naarStap(i) { speelt = false; t = oef.duur.slice(0, i).reduce((a, b) => a + b, 0) + oef.duur[i] * .55; }

  function toon() {
    let rest = t, fase = 0;
    while (fase < 3 && rest >= oef.duur[fase]) rest -= oef.duur[fase++];
    const q = klem(rest / oef.duur[fase]);
    const p = [0, zacht(q), 1, 1 - zacht(q)][fase];
    oef.teken(p, mix(.15, 1, p), fase, q).forEach((s, i) => dlg.querySelectorAll('svg')[i].innerHTML = s);
    dlg.querySelectorAll('.stap').forEach((b, i) => {
      b.classList.toggle('nu', i === fase);
      b.querySelector('i').style.transform = `scaleX(${i === fase ? q : 0})`;
    });
    $('[data-doe=speel]').textContent = speelt ? 'Pauze' : 'Afspelen';
  }

  function tik(nu) {
    const dt = Math.min(.05, (nu - vorig) / 1000);
    vorig = nu;
    if (speelt) { t = (t + dt * (traag ? .5 : 1)) % oef.duur.reduce((a, b) => a + b); toon(); }
    frame = requestAnimationFrame(tik);
  }

  function open(key, naam, tips=[]) {
    if (!ANIMATIES[key]) return;
    if (!dlg) maakVenster();
    oef = ANIMATIES[key];
    t = 0;
    speelt = !matchMedia('(prefers-reduced-motion:reduce)').matches;
    $('h2').textContent = naam;
    $('.tips').innerHTML = tips.map(x => `<div class="kies-tip" style="margin:0 0 10px">⚠️ ${x}</div>`).join('');
    dlg.querySelectorAll('figcaption').forEach((f, i) => f.textContent = oef.kijk[i]);
    dlg.querySelectorAll('svg').forEach((s, i) => s.setAttribute('viewBox', oef.beeld[i]));
    $('.spier').textContent = oef.spier;
    $('.stappen').innerHTML = oef.stappen.map(([kop, tekst], i) => `<button class="stap" data-stap="${i}"><b>${i + 1}. ${kop}</b>${tekst}<i></i></button>`).join('');
    toon();
    dlg.showModal();
    dlg.scrollTop = 0;
    cancelAnimationFrame(frame);
    vorig = performance.now();
    frame = requestAnimationFrame(tik);
  }

  return { open, heeft: key => key in ANIMATIES };
})();
