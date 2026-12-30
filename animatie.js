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

  // ── Staan, dumbbells en gedeelde bewegingen ──
  const staanOpzij = x => lid([[x+2,196],[x+8,268],[x-2,340],[x+18,344]], 22);
  const staanVoor = beide(v => lid([[150+v*14,198],[150+v*20,268],[150+v*20,342]], 21));
  const schouderkop = (p, o) => `<circle cx="${n(p[0])}" cy="${n(p[1])}" r="9" fill="${ACCENT}" opacity="${o.toFixed(2)}"/>`;
  // Dumbbell in de lengte (hoek in graden) of recht op de kop gezien
  const halter = (h, hoek) => {
    const c = Math.cos(hoek * RAD), s = Math.sin(hoek * RAD), op = (a, b) => [h[0]+a*c-b*s, h[1]+a*s+b*c];
    return lijn([op(-14,0),op(14,0)], 6, STANG) + stip(h, 9, LIJF) + lijn([op(-16,-8),op(-16,8)], 8, STANG) + lijn([op(16,-8),op(16,8)], 8, STANG);
  };
  const schijf = h => stip(h, 14, STANG) + stip(h, 5, STAAL);

  // Zittende curl; hamer = handpalmen naar elkaar, dan staat de dumbbell een kwartslag gedraaid
  function krulZittend(p, e, fase, hamer) {
    const L = opzij([112,250], 5), S = L.schouder, el = [S[0]+2,S[1]+52], g = mix(8,145,p), hand = [el[0]+50*Math.sin(g*RAD), el[1]+50*Math.cos(g*RAD)], y = hand[1];
    return [
      vloer + stoel(112) + lijn([[84,264],[72,140]], 13, KUSSEN) + zitbeen + L.svg + arm(S, el, hand)
      + spier([S[0]+6,S[1]+14], [el[0]+5,el[1]-12], 9, e) + (hamer ? halter(hand, -g) : schijf(hand)) + pijl(fase, [186,222], [186,166]),
      vloer2 + lijn([[150,150],[150,250]], 62, KUSSEN) + lijn([[150,350],[150,284]], 10, STAAL) + lijn([[110,274],[190,274]], 16, STAAL)
      + recht(157,250,true) + zitbeenVoor
      + beide(v => { const h = [150+v*50,y]; return lid([[150+v*37,160],[150+v*45,209],h], 17) + spier([150+v*39,174], [150+v*43,196], 9, e) + stip([150+v*45,209], 6, ACCENT) + (hamer ? schijf(h) : halter(h, 0)); })
    ];
  }

  // Gestrekte arm naar voren heffen: van opzij (dichtbij = rechts, ver = links) en van voren
  function vooruitOpzij(re, li, eRe) {
    const L = opzij([92,190], 0, 93), S = L.schouder;
    const heffen = (p, ver) => {
      const a = mix(12,90,p) * RAD, b = mix(18,94,p) * RAD, el = [S[0]+52*Math.sin(a), S[1]+52*Math.cos(a)], h = [el[0]+50*Math.sin(b), el[1]+50*Math.cos(b)];
      return (ver ? `<g opacity=".55">${arm(S, el, h)}${schijf(h)}</g>` : arm(S, el, h) + schijf(h));
    };
    return vloer + lijn([[150,99],[236,99]], 3, ACCENT, 'stroke-dasharray="2 8"') + (li ? heffen(li, true) : '') + staanOpzij(92) + L.svg + heffen(re, false) + schouderkop([S[0]+3,S[1]], eRe);
  }
  function vooruitVoor(v, p, e) {
    const c = Math.cos(mix(12,90,p) * RAD), s = [150+v*36,100], el = [150+v*38,100+52*c], h = [150+v*36,100+102*c+2];
    return arm(s, el, h) + schouderkop(s, e) + halter(h, 0);
  }

  // Armen zijwaarts heffen, staand. a = bovenarm, b = onderarm, in graden vanaf recht omlaag.
  // Armen 30 graden naar voren: van voren iets korter, van opzij een stukje zichtbaar.
  const ZIJ_BEELD = ['6 6 288 358','-30 6 288 358'];
  function zijwaarts(a, b, e, fase, { onder = false, hoek = 0 } = {}) {
    const buiten = 52*Math.sin(a*RAD), buiten2 = buiten + 50*Math.sin(b*RAD), om = 52*Math.cos(a*RAD), om2 = om + 50*Math.cos(b*RAD);
    const L = opzij([104,190], hoek, 93), S = L.schouder, hand = [S[0]+4+buiten2*.5, S[1]+om2];
    const streep = y => beide(v => lijn([[150+v*88,y],[150+v*128,y]], 3, ACCENT, 'stroke-dasharray="2 8"'));
    return [
      lijn([[40,354],[260,354]], 6, STAAL) + staanVoor + recht(98,190,true) + streep(102) + (onder ? streep(176) : '')
      + beide(v => { const h = [150+v*(36+buiten2*.87), 100+om2]; return arm([150+v*36,100], [150+v*(36+buiten*.87),100+om], h) + schouderkop([150+v*36,100], e) + schijf(h); })
      + beide(v => onder ? pijl(fase, [150+v*112,238], [150+v*112,192]) : pijl(fase, [150+v*128,240], [150+v*128,192])),
      lijn([[10,354],[220,354]], 6, STAAL) + staanOpzij(104) + L.svg + arm(S, [S[0]+2+buiten*.5,S[1]+om], hand) + schouderkop(S, e) + halter(hand, 0) + pijl(fase, [200,190], [200,132])
    ];
  }

  // Voorovergebogen, armen zijwaarts omhoog. row: onderarmen blijven hangen
  function voorover(a, b, e, fase, row) {
    const L = opzij([92,204], -62), S = L.schouder, om = 52*Math.cos(a*RAD), om2 = om + 50*Math.cos(b*RAD), uit = 47*Math.sin(a*RAD), uit2 = uit + 44*Math.sin(b*RAD);
    const hand = [S[0]+2, S[1]+om2], y = 158;
    return [
      lijn([[40,354],[260,354]], 6, STAAL) + beide(v => lid([[150+v*16,190],[150+v*24,270],[150+v*24,342]], 21))
      + `<ellipse cx="150" cy="${y-4}" rx="42" ry="28" fill="${LIJF}"/>`
      + beide(v => { const h = [150+v*(36+uit2), y+om2]; return arm([150+v*36,y], [150+v*(36+uit),y+om], h) + schouderkop([150+v*36,y], e) + (row ? halter(h, 0) : schijf(h)); })
      + stip([150,y+16], 22, KAART) + stip([150,y+16], 19, LIJF) + beide(v => stip([150+v*7,y+22], 2.5, STAAL))
      + beide(v => pijl(fase, [150+v*122,304], [150+v*122,254])),
      lijn([[40,354],[250,354]], 6, STAAL) + lid([[94,208],[114,274],[94,342],[114,346]], 22) + L.svg
      + arm(S, [S[0]+1,S[1]+om], hand) + schouderkop([S[0]-2,S[1]-2], e) + (row ? schijf(hand) : halter(hand, 0)) + pijl(fase, [226,280], [226,226])
    ];
  }

  // Kabels van twee kanten naar het midden, van hoog of van laag
  function kabelFly(p, e, fase, hoog) {
    const ky = hoog ? 30 : 330, kx = 148;
    const h = v => [150+v*mix(hoog ? 126 : 92, 10, p), hoog ? mix(86,146,p) : mix(186,96,p)];
    const el = v => [150+v*mix(hoog ? 84 : 66, 50, p), hoog ? mix(100,134,p) : mix(144,118,p)];
    const L = opzij([104,190], -8, 93), S = L.schouder;
    const hand = [S[0]+mix(2,72,p), S[1]+(hoog ? mix(-12,46,p) : mix(88,-6,p))], el2 = [S[0]+mix(1,34,p), S[1]+(hoog ? mix(2,38,p) : mix(46,22,p))], K = [S[0]-28,ky];
    return [
      lijn([[2,354],[298,354]], 6, STAAL) + beide(v => lijn([[150+v*kx,350],[150+v*kx,22]], 8, STAAL) + lijn([[150+v*kx,ky],h(v)], 3, KABEL) + katrol([150+v*kx,ky]))
      + staanVoor + recht(98,190,true) + borst(98, e)
      + beide(v => arm([150+v*36,100], el(v), h(v)) + lijn([[h(v)[0],h(v)[1]-7],[h(v)[0],h(v)[1]+7]], 7, STANG))
      + beide(v => hoog ? pijl(fase, [150+v*112,150], [150+v*74,184]) : pijl(fase, [150+v*106,112], [150+v*70,76])),
      lijn([[0,354],[240,354]], 6, STAAL) + lijn([[K[0],350],[K[0],22]], 8, STAAL)
      + lid([[104,196],[84,270],[56,340],[74,346]], 21) + lid([[106,196],[138,262],[134,340],[154,344]], 22) + L.svg
      + `<path d="M${L.P([88,8])} Q${L.P([80,25],[60,19])} Q${L.P([66,6],[88,8])}Z" fill="${ACCENT}" stroke="${ACCENT}" stroke-width="4" opacity="${e}"/>`
      + lijn([K,hand], 3, KABEL) + katrol(K) + arm(S, el2, hand) + stip(hand, 5, STANG) + (hoog ? pijl(fase, [214,110], [214,166]) : pijl(fase, [214,166], [214,110]))
    ];
  }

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

    pecdeck: {
      duur: [1,1.5,1,2.6], beeld: ['-22 62 300 298','0 62 300 298'], kijk: ['Van opzij','Van boven'], spier: 'Borst',
      stappen: [['Start','Rug en hoofd tegen de leuning, voeten plat. Handgrepen op borsthoogte, armen wijd, ellebogen licht gebogen.'],['Breng je handen samen','Met een grote boog naar voren. Je ellebogen houden dezelfde knik. Adem uit.'],['Houd 1 tel vast','Handen bij elkaar voor je borst. Span je borst aan, schouders tegen de leuning.'],['Langzaam openen','In 2 à 3 tellen terug, tot je handen net voor je lijf zijn. Niet verder naar achteren. Adem in.']],
      teken(p, e, fase) {
        // a = bovenarm, b = onderarm, in graden vanaf recht opzij naar voren
        const a = mix(5,95,p) * RAD, b = a + 23 * RAD, voor = 52*Math.sin(a), voor2 = voor + 50*Math.sin(b);
        const L = opzij([112,250], 6), S = L.schouder, el = [S[0]+voor,S[1]+9], hand = [S[0]+voor2,S[1]+14];
        const sch = v => [150+v*34,250], el2 = v => [150+v*(34+52*Math.cos(a)),250-voor], h = v => [150+v*(34+52*Math.cos(a)+50*Math.cos(b)),250-voor2];
        // Hefboom van het toestel, van boven gezien aan de buitenkant van de arm
        const c = a + 11 * RAD, naast = (q, v) => [q[0]+v*22*Math.sin(c), q[1]+22*Math.cos(c)];
        return [
          vloer + lijn([[46,354],[46,76],[S[0],76]], 8, STAAL) + stoel(112) + lijn([[84,262],[70,112]], 13, KUSSEN) + lijn([[46,190],[76,190]], 7, STAAL)
          + lijn([[S[0],76],[hand[0],76],[hand[0],hand[1]-12]], 6, STAAL) + stip([S[0],76], 9, STAAL) + zitbeen + L.svg
          + `<path d="M${L.P([88,8])} Q${L.P([80,25],[60,19])} Q${L.P([66,6],[88,8])}Z" fill="${ACCENT}" stroke="${ACCENT}" stroke-width="4" opacity="${e}"/>`
          + lijn([[hand[0],hand[1]-12],[hand[0],hand[1]+12]], 9, STANG) + arm(S, el, hand) + stip(hand, 4.5, STAAL) + pijl(fase, [150,216], [206,216]),
          lijn([[112,284],[188,284]], 16, KUSSEN)
          + beide(v => lid([[150+v*16,240],[150+v*20,178]], 22)) + boven(252)
          + beide(v => `<path d="M${150+v*3},224 Q${150+v*28},222 ${150+v*40},242 Q${150+v*22},252 ${150+v*3},246Z" fill="${ACCENT}" opacity="${e}"/>`)
          + beide(v => lijn([naast(sch(v), v), naast(h(v), v), h(v)], 6, STAAL) + stip(naast(sch(v), v), 8, STAAL))
          + beide(v => arm(sch(v), el2(v), h(v)) + stip(h(v), 6, STANG)) + bovenHoofd(266) + beide(v => pijl(fase, [150+v*132,172], [150+v*90,122]))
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
      teken: (p, e, fase) => krulZittend(p, e, fase, false)
    },

    hammercurl: {
      duur: [1,1.4,1,2.6], beeld: ['24 86 232 274','34 86 232 274'], kijk: ['Van opzij','Van voren'], spier: 'Biceps en onderarm',
      stappen: [['Start','Rug tegen de leuning, armen lang. Handpalmen naar elkaar, duimen naar voren.'],['Krul omhoog','Duimen blijven boven, je polsen draaien niet. Ellebogen naast je lijf. Adem uit.'],['Houd 1 tel vast','Dumbbells vlak voor je schouders, handpalmen nog steeds naar elkaar.'],['Langzaam zakken','In 2 à 3 tellen omlaag tot je armen weer lang zijn. Adem in.']],
      teken: (p, e, fase) => krulZittend(p, e, fase, true)
    },

    cablecurl: {
      duur: [1,1.4,1,2.6], beeld: ['24 6 232 358','34 6 232 358'], kijk: ['Van opzij','Van voren'], spier: 'Biceps',
      stappen: [['Start','Kabel op de laagste stand. Sta rechtop, knieën licht gebogen, armen lang.'],['Krul omhoog','Alleen je onderarmen bewegen. Ellebogen naast je lijf, romp stil. Adem uit.'],['Houd 1 tel vast','Stang voor je bovenborst. Niet achterover hangen.'],['Langzaam zakken','In 2 à 3 tellen omlaag. Houd de kabel op spanning. Adem in.']],
      teken(p, e, fase) {
        const L = opzij([96,190], 0, 93), S = L.schouder, el = [S[0]+2,S[1]+52], a = mix(16,140,p) * RAD, hand = [el[0]+50*Math.sin(a), el[1]+50*Math.cos(a)], y = hand[1];
        return [
          vloer + lijn([[244,354],[244,200]], 8, STAAL) + lijn([[214,332],[244,332]], 7, STAAL) + staanOpzij(96) + L.svg
          + lijn([[210,328],hand], 3, KABEL) + katrol([212,332]) + arm(S, el, hand) + spier([S[0]+6,S[1]+14], [el[0]+5,el[1]-12], 9, e)
          + stip(hand, 7, STANG) + stip(hand, 3, STAAL) + pijl(fase, [182,190], [182,132]),
          vloer2 + staanVoor + recht(98,190,true) + lijn([[150,332],[150,y]], 3, KABEL) + katrol([150,334])
          + beide(v => lid([[150+v*36,100],[150+v*42,150]], 17) + spier([150+v*37,114], [150+v*41,137], 9, e))
          + lijn([[98,y],[202,y]], 8, STANG)
          + beide(v => lid([[150+v*42,150],[150+v*38,y]], 16) + stip([150+v*42,150], 6, ACCENT) + stip([150+v*38,y], 10, LIJF))
        ];
      }
    },

    lateral: {
      duur: [1,1.4,.8,2.6], beeld: ZIJ_BEELD, kijk: ['Van voren','Van opzij'], spier: 'Zijkant schouders',
      stappen: [['Start','Sta rechtop, dumbbells naast je bovenbenen. Ellebogen licht gebogen.'],['Hef zijwaarts','Leid met je ellebogen, armen iets voor je lijf. Schouders laag. Adem uit.'],['Tot schouderhoogte','Niet hoger. Handen niet boven je ellebogen uit.'],['Langzaam zakken','In 2 à 3 tellen omlaag, zonder te zwaaien. Adem in.']],
      teken: (p, e, fase) => zijwaarts(mix(8,88,p), mix(4,80,p), e, fase)
    },

    upperlimitlateral: {
      duur: [1,1,.8,1.8], beeld: ZIJ_BEELD, kijk: ['Van voren','Van opzij'], spier: 'Zijkant schouders',
      stappen: [['Start halverwege','Begin met je armen al half omhoog. Lager dan dit kom je niet.'],['Hef verder','Alleen het bovenste deel van de beweging. Schouders laag. Adem uit.'],['Net boven schouderhoogte','Even stil, romp rechtop.'],['Zak tot halverwege','Stop bij de onderste stippellijn, zo blijft er spanning op. Adem in.']],
      teken: (p, e, fase) => zijwaarts(mix(45,97,p), mix(40,92,p), Math.max(.4, e), fase, { onder: true })
    },

    cheatlateral: {
      duur: [1,.8,.8,3], beeld: ZIJ_BEELD, kijk: ['Van voren','Van opzij'], spier: 'Zijkant schouders',
      stappen: [['Start iets voorover','Buig licht vanuit je heupen, rug recht. Dumbbells naast je bovenbenen.'],['Zwaai licht omhoog','Kom rechtop en gebruik dat zetje om de dumbbells omhoog te krijgen. Adem uit.'],['Tot schouderhoogte','Rechtop, niet achterover hangen. Even vasthouden.'],['Heel langzaam zakken','In 3 tellen omlaag zonder te zwaaien. Hier zit de winst. Adem in.']],
      teken: (p, e, fase) => zijwaarts(mix(8,88,p), mix(4,80,p), e, fase, { hoek: mix(-16,0,p) })
    },

    ironcross: {
      duur: [1.2,1.6,5,2], beeld: ZIJ_BEELD, kijk: ['Van voren','Van opzij'], spier: 'Schouders',
      stappen: [['Start','Sta rechtop, buik aangespannen. Lichte dumbbells naast je lijf.'],['Armen omhoog','Hef zijwaarts tot schouderhoogte, ellebogen licht gebogen.'],['Zo lang mogelijk volhouden','Armen op schouderhoogte, schouders laag. Blijf rustig doorademen.'],['Rustig zakken','Stop als je armen zakken of je gaat hangen. Laat ze langzaam omlaag.']],
      teken: (p, e, fase) => zijwaarts(mix(8,90,p), mix(4,86,p), e, fase)
    },

    hiphugger: {
      duur: [1,1.3,.8,2.4], beeld: ['34 6 232 358','14 6 232 358'], kijk: ['Van voren','Van opzij'], spier: 'Zij- en achterkant schouders',
      stappen: [['Start','Sta rechtop, dumbbells langs je bovenbenen, handpalmen naar elkaar.'],['Trek omhoog en naar achteren','Je ellebogen gaan naar buiten en naar achteren. De dumbbells blijven dicht langs je heupen. Adem uit.'],['Stop op navelhoogte','Draai je handen iets naar buiten en houd kort vast.'],['Langzaam zakken','Rustig terug langs je heupen. Adem in.']],
      teken(p, e, fase) {
        const L = opzij([124,190], 0, 93), S = L.schouder, hand = [S[0]+mix(2,-12,p), S[1]+mix(102,70,p)];
        return [
          vloer2 + staanVoor + recht(98,190,true)
          + beide(v => { const h = [150+v*(mix(46,60,p)+14*klem((p-.6)/.4)), mix(202,168,p)]; return arm([150+v*36,100], [150+v*mix(41,72,p),mix(152,124,p)], h) + schouderkop([150+v*36,100], e) + schijf(h); })
          + beide(v => pijl(fase, [150+v*102,206], [150+v*102,154])),
          lijn([[40,354],[220,354]], 6, STAAL) + staanOpzij(124) + L.svg + arm(S, [S[0]+mix(0,-36,p),S[1]+mix(52,28,p)], hand) + schouderkop(S, e) + halter(hand, 0) + pijl(fase, [66,204], [50,154])
        ];
      }
    },

    reardeltfly: {
      duur: [1,1.4,1,2.6], beeld: ['6 90 288 272','0 90 288 272'], kijk: ['Van voren','Van opzij'], spier: 'Achterkant schouders',
      stappen: [['Start','Buig voorover vanuit je heupen, rug recht, knieën licht gebogen. Armen hangen, handpalmen naar elkaar.'],['Hef zijwaarts','Armen wijd met licht gebogen ellebogen. Je romp blijft stil. Adem uit.'],['Tot schouderhoogte','Knijp achter in je schouders, nek lang.'],['Langzaam zakken','In 2 à 3 tellen omlaag. Adem in.']],
      teken: (p, e, fase) => voorover(mix(4,82,p), mix(2,74,p), e, fase, false)
    },

    reardeltrow: {
      duur: [1,1.4,1,2.4], beeld: ['6 90 288 272','0 90 288 272'], kijk: ['Van voren','Van opzij'], spier: 'Achterkant schouders',
      stappen: [['Start','Buig voorover vanuit je heupen, rug recht, knieën licht gebogen. Armen hangen, handpalmen naar achteren.'],['Trek je ellebogen op','Ellebogen wijd naar buiten, onderarmen blijven recht naar beneden hangen. Adem uit.'],['Tot schouderhoogte','Bovenarmen in één lijn met je schouders. Even vasthouden.'],['Langzaam zakken','Rustig terug tot je armen weer lang zijn. Adem in.']],
      teken: (p, e, fase) => voorover(mix(4,84,p), 0, e, fase, true)
    },

    cablefly: {
      duur: [1,1.5,1,2.6], beeld: ['-12 6 324 358','-40 6 324 358'], kijk: ['Van voren','Van opzij'], spier: 'Borst',
      stappen: [['Start','Kabels hoog. Eén voet voor, romp iets naar voren. Armen wijd, ellebogen licht gebogen.'],['Breng je handen samen','Met een grote boog omlaag en naar elkaar toe. Je ellebogen houden dezelfde knik. Adem uit.'],['Houd 1 tel vast','Handen bij elkaar voor je borst. Span je borst aan.'],['Langzaam openen','Terug tot je handen op schouderhoogte zijn, niet achter je lijf. Adem in.']],
      teken: (p, e, fase) => kabelFly(p, e, fase, true)
    },

    lowcablefly: {
      duur: [1,1.5,1,2.6], beeld: ['-12 6 324 358','-40 6 324 358'], kijk: ['Van voren','Van opzij'], spier: 'Bovenkant borst',
      stappen: [['Start','Kabels op de laagste stand. Eén voet voor, armen laag en wijd, ellebogen licht gebogen.'],['Breng je handen omhoog samen','Met een boog naar voren en omhoog. Je ellebogen houden dezelfde knik. Adem uit.'],['Houd 1 tel vast','Handen bij elkaar op schouderhoogte. Span je bovenborst aan.'],['Langzaam openen','In 2 à 3 tellen terug naar laag en wijd. Adem in.']],
      teken: (p, e, fase) => kabelFly(p, e, fase, false)
    },

    'seated-row': {
      duur: [1,1.4,1,2.6], beeld: ['24 82 232 278','34 82 232 278'], kijk: ['Van opzij','Van achteren'], spier: 'Rug',
      stappen: [['Start','Zit rechtop, voeten op de plaat, knieën licht gebogen. Armen lang naar voren.'],['Trek naar je buik','Ellebogen langs je lijf naar achteren. Je romp blijft bijna stil. Adem uit.'],['Houd 1 tel vast','Handgreep bij je buik. Knijp je schouderbladen samen.'],['Langzaam terug','In 2 à 3 tellen tot je armen lang zijn, zonder je rug bol te maken. Adem in.']],
      teken(p, e, fase) {
        const L = opzij([84,250], mix(-6,3,p)), S = L.schouder, hand = [mix(188,122,p), mix(186,212,p)], k = mix(22,12,p);
        return [
          vloer + lijn([[84,348],[84,282]], 9, STAAL) + lijn([[50,276],[126,276]], 14, STAAL) + lijn([[244,354],[244,190]], 8, STAAL) + lijn([[224,222],[218,282]], 9, STAAL) + lijn([[221,262],[244,262]], 6, STAAL)
          + lid([[88,252],[152,230],[204,266],[210,246]], 21) + L.svg + `<path d="M${L.P([82,-13])} Q${L.P([50,-19],[18,-12])} Q${L.P([45,2],[78,5])}Z" fill="${ACCENT}" opacity="${e}"/>`
          + lijn([[240,196],hand], 3, KABEL) + katrol([242,196]) + arm(S, elleboog(S, hand), hand) + lijn([[hand[0]+4,hand[1]-9],[hand[0]+4,hand[1]+9]], 7, STANG) + pijl(fase, [214,150], [160,150]),
          vloer2 + beide(v => lid([[150+v*(33+mix(5,18,p)),mix(178,206,p)],[150+v*14,mix(186,212,p)]], 16)) + recht(157,250) + lijn([[150,350],[150,284]], 10, STAAL) + lijn([[108,274],[192,274]], 16, STAAL)
          + beide(v => `<path d="M${150+v*33},177 Q${150+v*30},209 ${150+v*7},244 Q${150+v*5},215 ${150+v*8},199 Z" fill="${ACCENT}" opacity="${e}"/>` + vlak(`M${150+v*(k-6)},163 L${150+v*(k+9)},162 L${150+v*(k-1)},193Z`, '#7f8ba6'))
          + beide(v => lid([[150+v*34,160],[150+v*(33+mix(5,18,p)),mix(178,206,p)]], 17) + stip([150+v*(33+mix(5,18,p)),mix(178,206,p)], 6, ACCENT))
          + (fase === 2 ? beide(v => pijl(1, [150+v*98,176], [150+v*62,176])) : '')
        ];
      }
    },

    dips: {
      duur: [1,2.2,.6,1.4], beeld: ['16 6 232 358','34 6 232 358'], kijk: ['Van opzij','Van voren'], spier: 'Borst en triceps',
      stappen: [['Start','Steun op gestrekte armen, schouders laag. Romp iets voorover, knieën gebogen.'],['Laat je zakken','In 2 à 3 tellen omlaag. Je ellebogen gaan naar achteren. Adem in.'],['Tot 90 graden','Stop als je bovenarmen ongeveer horizontaal zijn. Niet dieper.'],['Druk omhoog','Duw jezelf op tot je armen bijna gestrekt zijn. Adem uit.']],
      teken(p, e, fase) {
        const hoek = mix(-10,-24,p), S = [mix(122,138,p), mix(96,146,p)], H = [S[0]-95*Math.sin(-hoek*RAD), S[1]+95*Math.cos(hoek*RAD)];
        const L = opzij(H, hoek), hand = [122,196], el = elleboog(S, hand), sy = mix(94,142,p), hy = sy + 92;
        return [
          vloer + lijn([[180,204],[180,350]], 8, STAAL) + lijn([[84,204],[192,204]], 8, STANG)
          + lid([[H[0]+2,H[1]+4],[H[0]+10,H[1]+66],[H[0]-42,H[1]+88]], 21) + L.svg
          + `<path d="M${L.P([88,8])} Q${L.P([80,25],[60,19])} Q${L.P([66,6],[88,8])}Z" fill="${ACCENT}" stroke="${ACCENT}" stroke-width="4" opacity="${e}"/>`
          + arm(S, el, hand) + spier([mix(S[0],el[0],.25)-2,mix(S[1],el[1],.25)], [mix(S[0],el[0],.72)-2,mix(S[1],el[1],.72)], 8, e) + pijl(fase, [208,96], [208,154]),
          vloer2 + beide(v => lijn([[150+v*62,204],[150+v*62,350]], 8, STAAL) + stip([150+v*62,202], 9, STANG))
          + beide(v => lid([[150+v*12,hy+8],[150+v*13,hy+72]], 21)) + recht(sy, hy, true) + borst(sy, e)
          + beide(v => arm([150+v*36,sy+2], [150+v*mix(50,74,p),mix(148,162,p)], [150+v*62,194])) + pijl(fase, [246,96], [246,154])
        ];
      }
    },

    incline: {
      duur: [1,2.4,.6,1.4], beeld: ['14 62 232 298','34 62 232 298'], kijk: ['Van opzij','Van voren'], spier: 'Bovenkant borst',
      stappen: [['Start','Bank op 30 tot 45 graden, voeten plat. Dumbbells met gestrekte armen boven je schouders.'],['Laat zakken','In 2 à 3 tellen schuin naar buiten, tot naast je bovenborst. Onderarmen blijven rechtop. Adem in.'],['Voel de rek','Even stil. Ellebogen iets onder je schouders, niet dieper.'],['Druk omhoog','Omhoog en iets naar elkaar toe. Adem uit.']],
      teken(p, e, fase) {
        const L = opzij([158,258], 55), S = L.schouder, hand = [mix(S[0]+4,S[0]+16,p), mix(S[1]-98,S[1]-22,p)], el = [mix(S[0]+2,S[0]+12,p), hand[1]+48];
        const a = mix(74,-28,p) * RAD, ex = 36 + 52*Math.cos(a), ey = 178 - 52*Math.sin(a), hx = mix(42,86,p), y = ey - Math.sqrt(2500 - (hx-ex)**2);
        return [
          vloer + lijn([[164,350],[164,290]], 9, STAAL) + lijn([[78,232],[78,350]], 8, STAAL) + lijn([L.op(6,-28),L.op(140,-26)], 14, KUSSEN) + lijn([[140,284],[190,280]], 14, KUSSEN)
          + lid([[160,258],[214,240],[212,340],[230,344]], 22) + L.svg
          + `<path d="M${L.P([92,8])} Q${L.P([84,25],[62,20])} Q${L.P([68,6],[92,8])}Z" fill="${ACCENT}" stroke="${ACCENT}" stroke-width="4" opacity="${e}"/>`
          + arm(S, el, hand) + schijf(hand) + pijl(fase, [150,108], [150,166]),
          vloer2 + lijn([[150,140],[150,256]], 60, KUSSEN) + lijn([[150,350],[150,284]], 10, STAAL) + recht(176,250,true) + borst(176, e) + zitbeenVoor
          + beide(v => arm([150+v*36,178], [150+v*ex,ey], [150+v*hx,y]) + halter([150+v*hx,y], 0))
        ];
      }
    },

    frontraise: {
      duur: [1,1.4,.8,2.6], beeld: ['24 6 232 358','34 6 232 358'], kijk: ['Van opzij','Van voren'], spier: 'Voorkant schouders',
      stappen: [['Start','Sta rechtop, buik aangespannen. Dumbbells voor je bovenbenen, ellebogen licht gebogen.'],['Hef naar voren','Armen bijna gestrekt omhoog. Romp blijft stil. Adem uit.'],['Tot schouderhoogte','Niet hoger. Houd je schouders laag.'],['Langzaam zakken','In 2 à 3 tellen omlaag, zonder te zwaaien. Adem in.']],
      teken(p, e, fase) {
        return [vooruitOpzij(p, 0, e, 0) + pijl(fase, [216,186], [216,128]),
          vloer2 + staanVoor + recht(98,190,true) + beide(v => vooruitVoor(v, p, e))];
      }
    },

    isoaltfront: {
      // Om en om: fase 0 en 1 zijn de rechterarm, 2 en 3 de linkerarm
      duur: [1.5,2.4,1.5,2.4], beeld: ['24 6 232 358','34 6 232 358'], kijk: ['Van opzij','Van voren'], spier: 'Voorkant schouders',
      stappen: [['Rechterarm omhoog','Sta rechtop, buik aangespannen. Hef tot schouderhoogte. Adem uit.'],['Rechterarm zakken','In 2 à 3 tellen omlaag. Je linkerarm blijft stil. Adem in.'],['Linkerarm omhoog','Zelfde beweging links, romp draait niet mee. Adem uit.'],['Linkerarm zakken','Rustig omlaag, dan weer rechts. Adem in.']],
      teken(p, e, fase, q) {
        const h = fase % 2 ? 1 - zacht(q) : zacht(q), re = fase < 2 ? h : 0, li = fase < 2 ? 0 : h, richting = fase % 2 ? 3 : 1;
        return [vooruitOpzij(re, li, mix(.15,1,re), mix(.15,1,li)) + pijl(richting, [216,186], [216,128]),
          vloer2 + staanVoor + recht(98,190,true) + vooruitVoor(-1, re, mix(.15,1,re)) + vooruitVoor(1, li, mix(.15,1,li))
          + `<text x="${fase < 2 ? 46 : 214}" y="90">${fase < 2 ? 'rechts' : 'links'}</text>`];
      }
    },

    overhead: {
      duur: [1,1.4,.6,2.4], beeld: ['34 -24 232 386','14 -24 232 386'], kijk: ['Van voren','Van opzij'], spier: 'Schouders',
      stappen: [['Start','Sta stevig, buik en billen aangespannen. Dumbbells op oorhoogte, onderarmen recht omhoog.'],['Druk omhoog','Recht omhoog, dumbbells iets naar elkaar toe. Adem uit.'],['Bijna gestrekt','Ellebogen niet op slot. Trek je onderrug niet hol.'],['Langzaam zakken','In 2 à 3 tellen terug tot oorhoogte. Adem in.']],
      teken(p, e, fase) {
        const a = mix(-35,76,p) * RAD, ex = 36 + 52*Math.cos(a), ey = 100 - 52*Math.sin(a), hx = mix(76,48,p), y = ey - Math.sqrt(2500 - (hx-ex)**2);
        const L = opzij([116,190], 0, 93), S = L.schouder, hand = [S[0]+mix(18,5,p), y];
        return [
          vloer2 + staanVoor + recht(98,190,true)
          + beide(v => arm([150+v*36,100], [150+v*ex,ey], [150+v*hx,y]) + schouderkop([150+v*36,100], e) + halter([150+v*hx,y], 0))
          + pijl(fase, [150,22], [150,-14]),
          lijn([[40,354],[220,354]], 6, STAAL) + staanOpzij(116) + L.svg + arm(S, [S[0]+mix(16,4,p),ey], hand) + schouderkop(S, e) + schijf(hand) + pijl(fase, [186,62], [186,8])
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
