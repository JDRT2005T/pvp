// Lógica de la pelea estilo "Unite": criaturas que suben de nivel, evolucionan y escogen ataques DURANTE la pelea.
// El "anfitrión" de la sala corre esto; los demás solo dibujan lo que él manda. También lo usan las pruebas.
// Estadio cerrado y rectangular: duelo 1 contra 1 de entrenadores (cada uno con un equipo de 3 criaturas)
export const MAPA = {
  w: 1400, h: 860,
  solidos: [],                      // cambia según el piso del estadio (ver PISOS)
  pasto: [], cajas: [], salvajes: [],
  salidas: [[230, 430], [1170, 430]],   // dónde cae la esfera de cada entrenador
};
// pisos del estadio (cada pelea sale uno al azar) y sus obstáculos [x, y, radio, tipo]
export const PISOS = {
  pasto: { nombre: 'Cancha de pasto', solidos: [] },
  piedra: { nombre: 'Templo de piedra', solidos: [[700, 215, 34, 'cristal'], [700, 645, 34, 'cristal']] },
  tierra: { nombre: 'Cañón de tierra', solidos: [[480, 250, 46, 'piedra'], [920, 610, 46, 'piedra']] },
  lava: { nombre: 'Volcán', solidos: [[560, 640, 40, 'piedra'], [840, 220, 40, 'piedra']] },
};
export const usarPiso = n => { MAPA.solidos = (PISOS[n] || PISOS.pasto).solidos; };
export const EQUIPO = 3;          // criaturas por entrenador
export const STAMINA = { max: 100, dash: 30, recupera: 30, espera: .6, largo: 190 };
const RADIO = 24, VEL = 205, CAJA_VIDA = 90, CAJA_R = 22;
const nuevasCajas = () => MAPA.cajas.map(([x, y]) => ({ x, y, vida: CAJA_VIDA, listo: 0 }));
export const RONDAS_GANAR = 3, ENTRE_RONDAS = 3;   // gana el duelo el primero que gane 3 rondas
export const VIDA_X = 1.6;   // más vida a todas: las peleas duran más
export const DURACION = 210, KOS_GANAR = 10, NIVEL_MAX = 9;
// 3 barras: vida, especial (llena = ataque especial) y evolución (llena = evoluciona a la forma grande)
export const ESPECIAL = { pega: .045, recibe: .025, solo: .45 };        // cuánto sube la barra especial
export const EVO = { pega: .045, pegaSalvaje: .02, ko: 30, salvajeChico: 12, salvajeGrande: 35, ayuda: 5, solo: .4, pierde: .3 };
export const SALVAJES = {
  chico: { nombre: 'Cucarrón', vida: 260, dano: 8, xp: 45, vuelve: 25 },
  grande: { nombre: 'Rey Morrocoy', vida: 1100, dano: 18, xp: 160, vuelve: 45 },
};

// t: proyectil | area | linea | dash | blink | escudo | invis | gancho | nova | cadena | cura
// Cada criatura tiene 2 formas (antes y después de evolucionar) y cada forma tiene SUS PROPIOS ataques:
// b = ataque normal, s1 y s2 = poderes con recarga, def = ataque especial (se usa cuando la barra especial está llena)
// t: proyectil | area | linea | haz | dash | salto | blink | escudo | invis | gancho | nova | cadena | cura | excavar
// t: proyectil | area | linea | haz (mantener = lo mueves mientras lo mantienes) | dash | agarre | rafaga | salto | blink | escudo | invis | gancho | nova | cadena | cura | excavar
export const RAREZAS = {
  comun: { nombre: 'Común', color: '#b9c6b0', precio: 120 },
  rara: { nombre: 'Rara', color: '#4fb3ff', precio: 200 },
  epica: { nombre: 'Épica', color: '#c46bff', precio: 300 },
  legendaria: { nombre: 'Legendaria', color: '#ffc531', precio: 450 },
};
export const ESPECIES = {
  fuego: {
    dano: 1.21, tipo: 'Fuego', nombres: ['Lagartín', 'Volcalagarto'], sprites: ['fuego1', 'fuego3'], color: '#ff6a2b', color2: '#ffd166', rango: 260,
    vida: 620, vel: 1.03, rol: 'Ataca de lejos',
    formas: [
      { b: { nombre: 'Ascuas', t: 'proyectil', cd: .55, dano: 18, vel: 640, dura: .6, r: 11 },
        s1: { nombre: 'Lanzallamas', t: 'haz', mantener: true, cd: 7, dano: 70, largo: 330, ancho: 22, dura: 1.4, quema: [2, 10] },
        s2: { nombre: 'Garra ígnea', t: 'agarre', cd: 7.5, dano: 15, golpes: 3, lanza: 40, largo: 130, quema: [2, 10] },
        def: { nombre: 'BOMBA ÍGNEA', t: 'area', dano: 120, alcance: 380, r: 130, espera: .6, quema: [3, 12] } },
      { b: { nombre: 'Magma', t: 'proyectil', cd: .55, dano: 30, vel: 620, dura: .65, r: 15, quema: [2, 10] },
        s1: { nombre: 'Cono infernal', t: 'haz', mantener: true, cd: 6, dano: 130, largo: 430, ancho: 32, dura: 1.6, quema: [3, 12] },
        s2: { nombre: 'Salto volcánico', t: 'salto', cd: 6.5, dano: 90, alcance: 340, r: 125, dura: .65, quema: [3, 12] },
        def: { nombre: 'ERUPCIÓN', t: 'area', dano: 200, alcance: 480, r: 200, espera: .9, quema: [3, 18] } },
    ],
  },
  agua: {
    dano: 0.924, tipo: 'Agua', nombres: ['Chigüi', 'Diluvión'], sprites: ['agua1', 'agua3'], color: '#3fa7ff', color2: '#bfe6ff', rango: 105,
    vida: 860, vel: 1.02, defensa: .85, rol: 'Aguanta mucho',
    formas: [
      { b: { nombre: 'Cabezazo', t: 'dash', corto: true, cd: .55, dano: 40, largo: 115, dura: .16 },
        s1: { nombre: 'Chorro', t: 'haz', mantener: true, cd: 6.5, dano: 75, largo: 340, ancho: 22, dura: 1.4, lento: [.8, .2] },
        s2: { nombre: 'Abrazo de río', t: 'agarre', cd: 7, dano: 16, golpes: 3, lanza: 50, largo: 125, gira: true },
        def: { nombre: 'OLA', t: 'nova', dano: 110, r: 190, espera: .2, lento: [1.5, .4] } },
      { b: { nombre: 'Golpe de marea', t: 'dash', corto: true, cd: .55, dano: 50, largo: 135, dura: .17 },
        s1: { nombre: 'Remolino', t: 'gancho', cd: 6, dano: 70, vel: 820, dura: .5, r: 16 },
        s2: { nombre: 'Hidrochorro', t: 'haz', mantener: true, cd: 6, dano: 125, largo: 440, ancho: 32, dura: 1.6, lento: [1, .25] },
        def: { nombre: 'DILUVIO', t: 'nova', dano: 160, r: 300, espera: .3, aturde: 1.4 } },
    ],
  },
  planta: {
    dano: 0.677, tipo: 'Planta', nombres: ['Armadi', 'Ceibarmor'], sprites: ['planta1', 'planta3'], color: '#57c25a', color2: '#d8ffb8', rango: 95,
    vida: 770, vel: 1.05, defensa: .95, rol: 'Pelea de cerca',
    formas: [
      { b: { nombre: 'Arañazo', t: 'dash', corto: true, cd: .48, dano: 36, largo: 105, dura: .14 },
        s1: { nombre: 'Látigo enredadera', t: 'gancho', cd: 6, dano: 55, vel: 760, dura: .5, r: 16, aturde: .9 },
        s2: { nombre: 'Rodada', t: 'dash', cd: 6, dano: 62, largo: 300, aturde: .35 },
        def: { nombre: 'TRAMPA DE RAÍCES', t: 'area', dano: 110, alcance: 360, r: 150, espera: .5, aturde: 1.3 } },
      { b: { nombre: 'Golpe de tronco', t: 'dash', corto: true, cd: .5, dano: 48, largo: 115, dura: .15 },
        s1: { nombre: 'Excavar', t: 'excavar', cd: 7, dura: 1.1, dano: 100, r: 150, aturde: .8 },
        s2: { nombre: 'Llave de raíces', t: 'agarre', cd: 7, dano: 28, golpes: 3, lanza: 70, largo: 135, estrella: true },
        def: { nombre: 'CEIBA GIGANTE', t: 'area', dano: 190, alcance: 380, r: 200, espera: .6, aturde: 1.2, curaYo: .3 } },
    ],
  },
  rayo: {
    dano: 1.264, tipo: 'Rayo', nombres: ['Tití', 'Tormentití'], sprites: ['rayo1', 'rayo3'], color: '#ffd21f', color2: '#fff6b0', rango: 240,
    vida: 690, vel: 1.15, rol: 'Rápido y escurridizo',
    formas: [
      { b: { nombre: 'Chispa', t: 'proyectil', cd: .36, dano: 19, vel: 950, dura: .5, r: 12 },
        s1: { nombre: 'Destello', t: 'blink', cd: 6, largo: 250 },
        s2: { nombre: 'Puños trueno', t: 'rafaga', cd: 6, dano: 30, golpes: 3, largo: 120, dura: .12, aturde: .15 },
        def: { nombre: 'CHISPAZO', t: 'cadena', dano: 90, alcance: 420, max: 3, aturde: .5 } },
      { b: { nombre: 'Bola eléctrica', t: 'proyectil', cd: .4, dano: 29, vel: 900, dura: .55, r: 15 },
        s1: { nombre: 'Rayo cargado', t: 'haz', mantener: true, cd: 5.5, dano: 120, largo: 480, ancho: 24, dura: 1.3, aturde: .1 },
        s2: { nombre: 'Destello', t: 'blink', cd: 5, largo: 300 },
        def: { nombre: 'TORMENTA', t: 'cadena', dano: 130, alcance: 560, max: 5, aturde: 1 } },
    ],
  },
  hielo: {
    dano: 0.919, tipo: 'Hielo', nombres: ['Nevadito', 'Osonevado'], sprites: ['hielo1', 'hielo3'], rareza: 'rara', color: '#7fd8ff', color2: '#eaf9ff', rango: 110, tienda: true,
    vida: 840, vel: 1.02, defensa: .88, rol: 'Congela y frena',
    formas: [
      { b: { nombre: 'Zarpazo helado', t: 'dash', corto: true, cd: .55, dano: 38, largo: 110, dura: .15, lento: [.5, .3] },
        s1: { nombre: 'Aliento helado', t: 'haz', mantener: true, cd: 6.5, dano: 72, largo: 300, ancho: 22, dura: 1.3, lento: [1.2, .4] },
        s2: { nombre: 'Abrazo de oso', t: 'agarre', cd: 7, dano: 17, golpes: 3, lanza: 50, largo: 125 },
        def: { nombre: 'VENTISCA', t: 'nova', dano: 105, r: 200, espera: .2, aturde: 1.1 } },
      { b: { nombre: 'Garra glacial', t: 'dash', corto: true, cd: .55, dano: 50, largo: 125, dura: .16, lento: [.6, .35] },
        s1: { nombre: 'Estacas de hielo', t: 'area', cd: 6, dano: 95, alcance: 340, r: 120, espera: .5, aturde: .7 },
        s2: { nombre: 'Prisión de hielo', t: 'trampa', cd: 7, alcance: 340, r: 66, dura: 9, atrapa: 1.7, dano: 60, lento: [1.5, .4] },
        def: { nombre: 'ERA DE HIELO', t: 'nova', dano: 165, r: 300, espera: .3, aturde: 1.6 } },
    ],
  },
  sombra: {
    dano: 1.326, tipo: 'Sombra', nombres: ['Murci', 'Murcinoche'], sprites: ['sombra1', 'sombra3'], rareza: 'rara', color: '#a56bff', color2: '#e3d0ff', rango: 210, tienda: true,
    vida: 700, vel: 1.12, rol: 'Se esconde y sorprende',
    formas: [
      { b: { nombre: 'Onda sónica', t: 'proyectil', cd: .42, dano: 27, vel: 760, dura: .5, r: 13 },
        s1: { nombre: 'Velo de sombra', t: 'invis', cd: 8, dura: 2.2, vel: 1.35 },
        s2: { nombre: 'Mordisco vampiro', t: 'agarre', cd: 7, dano: 16, golpes: 3, lanza: 40, largo: 120, roba: .6 },
        def: { nombre: 'NOCHE ETERNA', t: 'area', dano: 115, alcance: 400, r: 150, espera: .6, lento: [1.5, .45] } },
      { b: { nombre: 'Eco oscuro', t: 'proyectil', cd: .42, dano: 37, vel: 740, dura: .55, r: 16, lento: [.4, .2] },
        s1: { nombre: 'Picada nocturna', t: 'salto', cd: 6, dano: 85, alcance: 360, r: 115, dura: .55 },
        s2: { nombre: 'Velo de sombra', t: 'invis', cd: 7, dura: 2.5, vel: 1.4 },
        def: { nombre: 'ECLIPSE', t: 'nova', dano: 165, r: 280, espera: .3, aturde: 1.2 } },
    ],
  },
  roca: {
    dano: 1.022, tipo: 'Roca', nombres: ['Morroco', 'Morrocón'], sprites: ['roca1', 'roca3'], rareza: 'rara', color: '#c9955a', color2: '#f1dcb8', rango: 100, tienda: true,
    vida: 900, vel: .95, defensa: .9, rol: 'Muro de piedra',
    formas: [
      { b: { nombre: 'Cabezazo de piedra', t: 'dash', corto: true, cd: .62, dano: 41, largo: 105, dura: .15 },
        s1: { nombre: 'Arena movediza', t: 'trampa', cd: 6.5, alcance: 330, r: 74, dura: 9, atrapa: 1.5, dano: 45 },
        s2: { nombre: 'Géiser de piedra', t: 'area', cd: 6.5, dano: 60, alcance: 320, r: 85, espera: .55, vuela: 1.1 },
        def: { nombre: 'TERREMOTO', t: 'nova', dano: 120, r: 230, espera: .4, vuela: 1.2 } },
      { b: { nombre: 'Martillo de roca', t: 'dash', corto: true, cd: .62, dano: 48, largo: 120, dura: .16 },
        s1: { nombre: 'Prisión de roca', t: 'trampa', cd: 6.5, alcance: 360, r: 88, dura: 9, atrapa: 1.9, dano: 70 },
        s2: { nombre: 'Caparazón', t: 'escudo', cd: 9, escudo: 120, dura: 2.5, refleja: .25 },
        def: { nombre: 'AVALANCHA', t: 'area', dano: 195, alcance: 420, r: 200, espera: .7, vuela: 1.4 } },
    ],
  },
  psiquico: {
    dano: 1.114, tipo: 'Psíquico', nombres: ['Lechucín', 'Lechuzmente'], sprites: ['psiquico1', 'psiquico3'], color: '#ff6fd0', color2: '#ffd3f2', rango: 230, tienda: true, rareza: 'rara',
    vida: 680, vel: 1.06, rol: 'Mueve todo con la mente',
    formas: [
      { b: { nombre: 'Psicorrayo', t: 'proyectil', cd: .45, dano: 24, vel: 820, dura: .5, r: 13 },
        s1: { nombre: 'Telequinesis', t: 'area', cd: 6.5, dano: 55, alcance: 360, r: 80, espera: .35, vuela: 1.2 },
        s2: { nombre: 'Teletransporte', t: 'blink', cd: 5.5, largo: 260 },
        def: { nombre: 'ONDA MENTAL', t: 'nova', dano: 110, r: 220, espera: .3, aturde: 1.3 } },
      { b: { nombre: 'Psicoesfera', t: 'proyectil', cd: .45, dano: 34, vel: 800, dura: .55, r: 16 },
        s1: { nombre: 'Barrera mental', t: 'escudo', cd: 8, escudo: 110, dura: 2.5, refleja: .4 },
        s2: { nombre: 'Rayo mental', t: 'haz', mantener: true, cd: 6, dano: 115, largo: 440, ancho: 26, dura: 1.4, aturde: .1 },
        def: { nombre: 'COLAPSO MENTAL', t: 'area', dano: 180, alcance: 460, r: 190, espera: .6, aturde: 1.4 } },
    ],
  },
  dragon: {
    dano: 1.086, tipo: 'Dragón', nombres: ['Dragui', 'Dragonar'], sprites: ['dragon1', 'dragon3'], color: '#4f7dff', color2: '#b9d0ff', rango: 160, tienda: true, rareza: 'epica',
    vida: 780, vel: 1, defensa: .92, rol: 'Fuerte en todo',
    formas: [
      { b: { nombre: 'Garra de dragón', t: 'dash', corto: true, cd: .55, dano: 40, largo: 115, dura: .15 },
        s1: { nombre: 'Aliento de dragón', t: 'haz', mantener: true, cd: 6.5, dano: 72, largo: 320, ancho: 24, dura: 1.3, aturde: .1 },
        s2: { nombre: 'Embestida', t: 'dash', cd: 6, dano: 64, largo: 320, aturde: .35 },
        def: { nombre: 'FURIA DRAGÓN', t: 'area', dano: 120, alcance: 400, r: 160, espera: .5, aturde: .8 } },
      { b: { nombre: 'Cola dragón', t: 'dash', corto: true, cd: .55, dano: 52, largo: 130, dura: .16 },
        s1: { nombre: 'Pulso dragón', t: 'proyectil', cd: 4.5, dano: 80, vel: 620, dura: .7, r: 22, aturde: .3 },
        s2: { nombre: 'Vuelo en picada', t: 'salto', cd: 6.5, dano: 95, alcance: 360, r: 130, dura: .65 },
        def: { nombre: 'METEORO DRAGÓN', t: 'area', dano: 195, alcance: 480, r: 210, espera: .8, aturde: 1 } },
    ],
  },
  zorro: {
    dano: 1.163, tipo: 'Fuego/Rayo', tipos: ['fuego', 'rayo'], nombres: ['Zorrichispa', 'Volcazorro'], sprites: ['zorro1', 'zorro3'], color: '#ff8a1f', color2: '#ffe066', rango: 220, tienda: true, rareza: 'epica',
    vida: 670, vel: 1.12, rol: 'Combina fuego y rayo',
    formas: [
      { b: { nombre: 'Chispa ígnea', t: 'proyectil', cd: .42, dano: 22, vel: 860, dura: .5, r: 13, e: 'rayo' },
        s1: { nombre: 'Llamarada', t: 'haz', mantener: true, cd: 6.5, dano: 66, largo: 310, ancho: 22, dura: 1.3, quema: [2, 8], e: 'fuego' },
        s2: { nombre: 'Salto relámpago', t: 'blink', cd: 5.5, largo: 260, e: 'rayo' },
        def: { nombre: 'TORMENTA DE FUEGO', t: 'cadena', dano: 95, alcance: 420, max: 3, aturde: .5, e: 'rayo' } },
      { b: { nombre: 'Bola de plasma', t: 'proyectil', cd: .45, dano: 31, vel: 820, dura: .55, r: 15, quema: [1.5, 6], e: 'fuego' },
        s1: { nombre: 'Rayo de fuego', t: 'haz', mantener: true, cd: 5.5, dano: 115, largo: 460, ancho: 26, dura: 1.3, quema: [2, 8], e: 'fuego' },
        s2: { nombre: 'Jaula eléctrica', t: 'trampa', cd: 7, alcance: 360, r: 66, dura: 9, atrapa: 1.6, dano: 60, e: 'rayo' },
        def: { nombre: 'VOLCÁN ELÉCTRICO', t: 'area', dano: 190, alcance: 460, r: 200, espera: .8, quema: [3, 12], aturde: .6, e: 'fuego' } },
    ],
  },
  astral: {
    dano: 1.1, tipo: 'Dragón/Psíquico', tipos: ['dragon', 'psiquico'], nombres: ['Astrin', 'Astralón'], sprites: ['astral1', 'astral3'], color: '#9d7bff', color2: '#ffc6ef', rango: 200, tienda: true, rareza: 'legendaria',
    vida: 690, vel: 1.04, defensa: .95, rol: 'Poder de las estrellas',
    formas: [
      { b: { nombre: 'Polvo estelar', t: 'proyectil', cd: .45, dano: 25, vel: 800, dura: .5, r: 14, e: 'psiquico' },
        s1: { nombre: 'Agujero negro', t: 'gancho', cd: 6.5, dano: 52, vel: 760, dura: .5, r: 18, aturde: .7, e: 'psiquico' },
        s2: { nombre: 'Garra cósmica', t: 'dash', cd: 6, dano: 62, largo: 300, aturde: .35, e: 'dragon' },
        def: { nombre: 'LLUVIA DE ESTRELLAS', t: 'area', dano: 120, alcance: 420, r: 170, espera: .6, vuela: 1.2, e: 'psiquico' } },
      { b: { nombre: 'Cometa', t: 'proyectil', cd: .45, dano: 34, vel: 780, dura: .55, r: 17, e: 'dragon' },
        s1: { nombre: 'Rayo galáctico', t: 'haz', mantener: true, cd: 6, dano: 118, largo: 460, ancho: 28, dura: 1.4, aturde: .1, e: 'psiquico' },
        s2: { nombre: 'Viaje astral', t: 'blink', cd: 5, largo: 300, e: 'psiquico' },
        def: { nombre: 'SUPERNOVA', t: 'nova', dano: 175, r: 310, espera: .4, aturde: 1.3, e: 'dragon' } },
    ],
  },
  vapor: {
    dano: 0.936, tipo: 'Agua/Fuego', tipos: ['agua', 'fuego'], nombres: ['Vaporín', 'Calderón'], sprites: ['vapor1', 'vapor3'], color: '#ff8f6b', color2: '#cfeaff', rango: 200, tienda: true, rareza: 'epica',
    vida: 760, vel: 1.02, defensa: .92, rol: 'Agua hirviendo',
    formas: [
      { b: { nombre: 'Gota hirviendo', t: 'proyectil', cd: .45, dano: 22, vel: 760, dura: .5, r: 13, quema: [1, 5], e: 'agua' },
        s1: { nombre: 'Chorro de vapor', t: 'haz', mantener: true, cd: 6.5, dano: 60, largo: 300, ancho: 22, dura: 1.3, quema: [2, 7], lento: [.8, .2], e: 'agua' },
        s2: { nombre: 'Charco hirviendo', t: 'trampa', cd: 7, alcance: 340, r: 66, dura: 9, atrapa: 1.4, dano: 55, quema: [2, 8], e: 'fuego' },
        def: { nombre: 'GÉISER', t: 'nova', dano: 110, r: 210, espera: .3, vuela: 1.2, e: 'agua' } },
      { b: { nombre: 'Bola de vapor', t: 'proyectil', cd: .45, dano: 31, vel: 740, dura: .55, r: 16, quema: [1.5, 6], e: 'fuego' },
        s1: { nombre: 'Cañón hirviendo', t: 'haz', mantener: true, cd: 6, dano: 112, largo: 440, ancho: 30, dura: 1.5, quema: [2, 8], e: 'agua' },
        s2: { nombre: 'Abrazo hirviendo', t: 'agarre', cd: 7, dano: 18, golpes: 3, lanza: 50, largo: 125, quema: [2, 10], e: 'fuego' },
        def: { nombre: 'ERUPCIÓN DE VAPOR', t: 'area', dano: 190, alcance: 460, r: 200, espera: .8, vuela: 1.3, quema: [3, 12], e: 'fuego' } },
    ],
  },
  espina: {
    dano: 1.089, tipo: 'Planta/Sombra', tipos: ['planta', 'sombra'], nombres: ['Espinoche', 'Zarzamorte'], sprites: ['espina1', 'espina3'], color: '#7b4fd0', color2: '#c8f5a0', rango: 120, tienda: true, rareza: 'epica',
    vida: 800, vel: 1.06, defensa: .94, rol: 'Atrapa con espinas',
    formas: [
      { b: { nombre: 'Arañazo espinoso', t: 'dash', corto: true, cd: .5, dano: 36, largo: 110, dura: .15, e: 'planta' },
        s1: { nombre: 'Látigo sombrío', t: 'gancho', cd: 6.5, dano: 52, vel: 760, dura: .5, r: 16, aturde: .8, e: 'planta' },
        s2: { nombre: 'Raíces sombrías', t: 'area', cd: 6.5, dano: 60, alcance: 320, r: 90, espera: .45, aturde: .9, e: 'sombra' },
        def: { nombre: 'JARDÍN OSCURO', t: 'area', dano: 115, alcance: 400, r: 160, espera: .55, aturde: 1.2, e: 'sombra' } },
      { b: { nombre: 'Zarpa de espinas', t: 'dash', corto: true, cd: .52, dano: 48, largo: 125, dura: .16, e: 'planta' },
        s1: { nombre: 'Enredadera trampa', t: 'trampa', cd: 7, alcance: 360, r: 72, dura: 9, atrapa: 1.8, dano: 68, e: 'planta' },
        s2: { nombre: 'Mordisco de rosa', t: 'agarre', cd: 7, dano: 18, golpes: 3, lanza: 50, largo: 125, roba: .5, e: 'sombra' },
        def: { nombre: 'ROSA DE LA NOCHE', t: 'nova', dano: 170, r: 290, espera: .35, aturde: 1.3, e: 'sombra' } },
    ],
  },
};
// el ataque normal NO se spamea: recarga más lento pero pega más fuerte (como en los juegos de este estilo)
export const BASICO = { cd: 2.1, dano: 1.8 };
for (const E of Object.values(ESPECIES)) for (const f of E.formas) { f.b.cd = Math.round(f.b.cd * BASICO.cd * 100) / 100; f.b.dano = Math.round(f.b.dano * BASICO.dano); }
// bloquear y saltar
export const BLOQUEO = { gasta: 22, reduce: .2, golpe: 10, lento: .35 };
export const SALTO = { dura: .6, alto: 75, sta: 12, cd: 1.1 };
export const rarezaDe = esp => RAREZAS[ESPECIES[esp]?.rareza || 'comun'];
// tipos (cada criatura tiene 1 o 2)
export const TIPOS = {
  fuego: { nombre: 'Fuego', icono: '🔥', color: '#ff6a2b' }, agua: { nombre: 'Agua', icono: '💧', color: '#3fa7ff' }, planta: { nombre: 'Planta', icono: '🌿', color: '#57c25a' },
  rayo: { nombre: 'Rayo', icono: '⚡', color: '#ffd21f' }, hielo: { nombre: 'Hielo', icono: '🧊', color: '#7fd8ff' }, sombra: { nombre: 'Sombra', icono: '🌑', color: '#a56bff' },
  roca: { nombre: 'Roca', icono: '🪨', color: '#c9955a' }, psiquico: { nombre: 'Psíquico', icono: '🔮', color: '#ff6fd0' }, dragon: { nombre: 'Dragón', icono: '🐉', color: '#4f7dff' },
};
export const tiposDe = esp => ESPECIES[esp]?.tipos || [esp];
// fusiones: si tienes las dos, las mezclas y sale la combinada (no pierdes las que mezclas)
export const COSTO_FUSION = 100;
export const FUSIONES = [
  { a: 'agua', b: 'fuego', da: 'vapor' },
  { a: 'fuego', b: 'rayo', da: 'zorro' },
  { a: 'planta', b: 'sombra', da: 'espina' },
  { a: 'dragon', b: 'psiquico', da: 'astral' },
];
export const MEJORAS = {
  v: { nombre: 'Vida', texto: '+5% vida', max: 5 },
  d: { nombre: 'Daño', texto: '+4% daño', max: 5 },
  r: { nombre: 'Recarga', texto: '−4% tiempo de ataques', max: 5 },
  a: { nombre: 'Especial', texto: '+10% carga del ataque especial', max: 5 },
};
export const costoMejora = n => 40 * (n + 1);

const dist = (a, b, c, d) => Math.hypot(a - c, b - d);
const lim = (v, a, b) => Math.max(a, Math.min(b, v));
export const etapa = p => p.etapa ? 1 : 0;
export const nombreDe = p => p.salvaje ? SALVAJES[p.tipo].nombre : ESPECIES[p.especie].nombres[etapa(p)];
// un ataque ya escogido, con su versión "+" si ya llegó al nivel
export function ataque(p, k) {
  const f = ESPECIES[p.especie]?.formas[etapa(p)];
  return f ? f[k] || null : null;
}
function stats(p) {
  const E = ESPECIES[p.especie], m = {}, et = etapa(p);   // sin mejoras: todos iguales, gana el que juegue mejor
  p.max = Math.round(E.vida * VIDA_X * (et ? 1.6 : 1));
  p.fuerza = (et ? 1.35 : 1) * (E.dano || 1);   // E.dano: ajuste fino del balance de cada criatura
  p.r = RADIO * (et ? 1.3 : 1);
  p.nivel = et + 1;   // para mostrar "forma 1 / forma 2"
}
export function nuevoMundo(sala) {
  const w = { sala, t: 0, fase: 'lobby', fin: 0, cuenta: 0, sig: 1, jug: {}, proy: [], areas: [], haces: [], trampas: [], bayas: [], cajas: [], piso: 'pasto', ev: [], ganador: null, ronda: 0 };
  usarPiso(w.piso);
  ponerSalvajes(w); return w;
}
const efVacio = () => ({ bloq: false, brinco: 0, vuela: 0, vuelaT: 0, atrapado: 0, atrapaE: null, agarra: null, agarrado: null, rafaga: 0, agarrar: false, lento: 0, lentoF: 0, cong: 0, aturde: 0, invis: 0, invisVel: 0, escudo: 0, escudoT: 0, refleja: 0, quema: 0, quemaD: 0, quemaDe: null, inv: 0, dash: 0, dashX: 0, dashY: 0, dashK: null, esquiva: false, golpeados: [], pasto: 0, canaliza: 0, bajo: 0, bajoK: null, dashCorto: false, salto: 0, saltoT: 0, saltoK: null, sx0: 0, sy0: 0, sx1: 0, sy1: 0 });
function ponerSalvajes(w) {
  for (const id of Object.keys(w.jug)) if (w.jug[id].salvaje) delete w.jug[id];
  MAPA.salvajes.forEach(([x, y, tipo], i) => {
    const S = SALVAJES[tipo];
    w.jug['s' + i] = { id: 's' + i, salvaje: true, tipo, casa: [x, y], x, y, dir: Math.PI / 2, vida: S.vida, max: S.vida, r: tipo === 'grande' ? 40 : 22, muerto: 0, cd: { b: 0 }, ef: efVacio(), kos: 0, muertes: 0, dano: 0, nivel: 1, golpe: 0 };
  });
}
export function agregarJugador(w, id, datos) {
  const ya = w.jug[id];
  const p = ya || { id, kos: 0, muertes: 0, dano: 0, defVeces: 0, nivel: 1, xp: 0 };
  const equipo = (Array.isArray(datos.equipo) && datos.equipo.length ? datos.equipo : [datos.especie]).filter(e => ESPECIES[e]).slice(0, EQUIPO);
  if (!equipo.length) equipo.push('fuego');
  Object.assign(p, { cuenta: datos.cuenta || p.cuenta || null, nombre: String(datos.nombre || 'Jugador').slice(0, 16), equipo, lado: datos.lado ?? p.lado ?? 0, mejs: datos.mejs || {}, mej: datos.mej || {}, bot: !!datos.bot, nivelBot: datos.nivelBot || 2 });
  if (!ya || w.fase === 'lobby') { p.idx = 0; p.vivos = equipo.length; }
  p.especie = equipo[Math.min(p.idx || 0, equipo.length - 1)];
  if (p.mejs[p.especie]) p.mej = p.mejs[p.especie];
  if (!ya) { reiniciar(p); renacer(w, p); p.muerto = 0; }
  stats(p);
  w.jug[id] = p; return p;
}
export const quitarJugador = (w, id) => { delete w.jug[id]; };
function reiniciar(p) {
  Object.assign(p, { etapa: 0, evo: 0, def: 0, kos: 0, muertes: 0, dano: 0, defVeces: 0, sta: STAMINA.max, staT: 0, idx: 0, vivos: (p.equipo || [p.especie]).length, siguiente: false });
  if (p.equipo) p.especie = p.equipo[0];
  stats(p);
}
// sale la siguiente criatura del equipo (la anterior cayó)
const guardarProg = p => { (p.prog ||= {})[p.especie] = { evo: p.evo || 0, etapa: p.etapa || 0, def: p.def || 0 }; };
const cargarProg = p => { const g = p.prog?.[p.especie]; if (g) Object.assign(p, g); stats(p); };
function siguienteCriatura(p) {
  guardarProg(p);
  p.idx++; p.especie = p.equipo[p.idx]; if (p.mejs?.[p.especie]) p.mej = p.mejs[p.especie];
  Object.assign(p, { etapa: 0, evo: 0, def: 0, sta: STAMINA.max, siguiente: false }); cargarProg(p);
}
const enAire = o => o.ef?.brinco > 0 && (o.z || 0) > 28;   // saltando bien alto
const jugadores = w => Object.values(w.jug).filter(p => !p.salvaje);
function renacer(w, p) {
  const [x, y] = MAPA.salidas[p.lado || 0];
  stats(p);
  Object.assign(p, { x, y, dir: p.lado ? Math.PI : 0, vida: p.max, cd: { b: 0, s1: 0, s2: 0 }, ef: { ...efVacio(), inv: 1.2 }, golpe: 0, z: 0 });
}
export function empezar(w) {
  w.marcador = {}; w.set = 1; w.ganaRonda = null;
  w.fase = 'cuenta'; w.cuenta = 3.5; w.fin = DURACION; w.proy = []; w.areas = []; w.haces = []; w.trampas = []; w.bayas = []; w.cajas = []; w.ganador = null; w.ronda++;
  const pisos = Object.keys(PISOS); w.piso = pisos[Math.floor(Math.random() * pisos.length)]; usarPiso(w.piso);
  ponerSalvajes(w);
  // duelo parejo: si uno tiene menos criaturas, los dos pelean con la misma cantidad
  const n = Math.min(w.porLado || 3, ...jugadores(w).map(p => (p.equipo || [p.especie]).length));   // los que escogieron en la sala (o menos si alguien no tiene tantas)
  for (const p of jugadores(w)) if (p.equipo) p.equipo = p.equipo.slice(0, n);
  for (const p of jugadores(w)) { p.prog = {}; reiniciar(p); p.muerto = 0; renacer(w, p); w.marcador[p.id] = 0; }
  for (const p of jugadores(w)) w.ev.push({ t: 'lanza', id: p.id, lado: p.lado, intro: 1 });
}
// otra ronda: todos vuelven a salir con su equipo completo (los K.O. y el daño se siguen sumando)
function nuevaRonda(w) {
  w.set++; w.ganaRonda = null;
  w.fase = 'cuenta'; w.cuenta = 3; w.fin = DURACION; w.proy = []; w.areas = []; w.haces = []; w.trampas = [];
  for (const p of jugadores(w)) {
    guardarProg(p); const { kos, muertes, dano, defVeces } = p; reiniciar(p); Object.assign(p, { kos, muertes, dano, defVeces }); cargarProg(p);   // la especial y la evolución NO se reinician
    p.muerto = 0; renacer(w, p); w.ev.push({ t: 'lanza', id: p.id, lado: p.lado, intro: 1 });
  }
}

// ---------- barras: evolución y especial ----------
function darEvo(w, p, n) {
  if (!p || p.salvaje || p.etapa) return;
  p.evo = Math.min(100, (p.evo || 0) + n);
  if (p.evo >= 100) {   // ¡evoluciona! más grande, más fuerte y con otros ataques
    const vidaAntes = p.max;
    p.etapa = 1; p.evo = 100; stats(p);
    p.vida = Math.min(p.max, p.vida + (p.max - vidaAntes) + p.max * .3);
    p.cd = { b: 0, s1: 0, s2: 0 };
    w.ev.push({ t: 'evoluciona', id: p.id, nombre: nombreDe(p) });
  }
}
function darEspecial(w, p, n) {
  if (!p || p.salvaje || p.def >= 100) return;
  p.def = Math.min(100, p.def + n * (1 + .1 * (p.mej?.a || 0)));
  if (p.def >= 100) w.ev.push({ t: 'defListo', id: p.id });
}
// ---------- daño ----------
function danar(w, de, a, base, opc = {}) {
  if (!a || a.muerto || a.ef.inv > 0 || (de && de.id === a.id)) return 0;
  let d = Math.round(base * (de?.fuerza || 1) * (ESPECIES[a.especie]?.defensa || 1));
  if (a.ef.escudo > 0) {
    const q = Math.min(a.ef.escudo, d); a.ef.escudo -= q; d -= q; w.ev.push({ t: 'escudo', id: a.id });
    if (a.ef.refleja && de && !opc.reflejo) danar(w, a, de, q * a.ef.refleja / (a.fuerza || 1), { reflejo: true });
  }
  // bloqueando y de frente: casi no le hace daño ni lo aturde; si se le acaba la stamina, se le rompe la guardia
  let bloqueado = false;
  if (a.ef.bloq && de && de !== a && !opc.agarre && !opc.silencio) {
    const ang = Math.atan2(de.y - a.y, de.x - a.x), dif = Math.abs(Math.atan2(Math.sin(ang - a.dir), Math.cos(ang - a.dir)));
    if (dif < 1.9) {
      bloqueado = true; d = Math.round(d * BLOQUEO.reduce); a.sta = (a.sta ?? 0) - BLOQUEO.golpe - d * .15; a.staT = w.t;
      w.ev.push({ t: 'bloqueo', id: a.id });
      if (a.sta <= 0) { a.sta = 0; a.ef.bloq = false; a.ef.aturde = Math.max(a.ef.aturde, .9); w.ev.push({ t: 'rompe', id: a.id }); }
    }
  }
  a.vida -= d;
  if (de && de !== a) {
    if (!a.salvaje) de.dano += d;
    if (!de.salvaje) { darEspecial(w, de, d * ESPECIAL.pega); darEvo(w, de, d * (a.salvaje ? EVO.pegaSalvaje : EVO.pega)); }
    if (!a.salvaje) darEspecial(w, a, d * ESPECIAL.recibe);
    a.ultimo = de.id; a.ultimoT = w.t;
  }
  if (bloqueado) opc = { empuje: opc.empuje ? [opc.empuje[0], opc.empuje[1], opc.empuje[2] * .4] : undefined };
  if (opc.quema) { a.ef.quema = opc.quema[0]; a.ef.quemaD = opc.quema[1]; a.ef.quemaDe = de?.id; }
  if (opc.lento) { a.ef.lento = opc.lento[0]; a.ef.lentoF = opc.lento[1]; }
  if (opc.vuela && !a.salvaje && !a.ef.agarrado) { a.ef.vuela = a.ef.vuelaT = opc.vuela; a.ef.aturde = Math.max(a.ef.aturde, opc.vuela); w.ev.push({ t: 'vuela', id: a.id }); }
  if (opc.empuje && !(a.salvaje && a.tipo === 'grande')) { const [ex, ey, f] = opc.empuje, d = dist(a.x, a.y, ex, ey) || 1; a.x += (a.x - ex) / d * f; a.y += (a.y - ey) / d * f; empujar(a); }
  if (opc.aturde) a.ef.aturde = Math.max(a.ef.aturde, opc.aturde * (a.salvaje ? .5 : 1));
  if (a.ef.invis > 0) a.ef.invis = 0;
  if (de && de !== a && !a.salvaje && d > 0 && !opc.sinCombo && !opc.silencio) {
    if (a.comboDe === de.id && w.t - (a.comboT || 0) < 1.1) a.comboN = (a.comboN || 1) + 1; else a.comboN = 1;
    a.comboDe = de.id; a.comboT = w.t;
    if (a.comboN >= 2 && !opc.silencio) w.ev.push({ t: 'combo', de: de.id, a: a.id, n: a.comboN });
  }
  if (!opc.silencio) w.ev.push({ t: 'dmg', id: a.id, v: d, de: de?.id, e: de?.especie });
  if (a.vida <= 0) morir(w, a, de || w.jug[a.ultimo]);
  return d;
}
function morir(w, a, de) {
  a.vida = 0; a.ef.invis = 0;
  if (a.salvaje) {
    a.muerto = SALVAJES[a.tipo].vuelve; a.ultimo = null;
    if (de && !de.salvaje) { darEvo(w, de, a.tipo === 'grande' ? EVO.salvajeGrande : EVO.salvajeChico); if (a.tipo === 'grande') { darEspecial(w, de, 30); for (const o of jugadores(w)) if (o !== de && dist(o.x, o.y, de.x, de.y) < 400 && !o.muerto) darEvo(w, o, EVO.ayuda); } }
    w.ev.push({ t: 'koSalvaje', a: a.id, de: de?.id, tipo: a.tipo });
    return;
  }
  a.muertes++; a.vivos = Math.max(0, (a.vivos || 1) - 1);
  if (de && de !== a && !de.salvaje) { de.kos++; darEvo(w, de, EVO.ko); }
  if (a.vivos > 0) { a.muerto = 2.4; a.siguiente = true; }        // el entrenador lanza la siguiente esfera
  else { a.muerto = 999; w.ev.push({ t: 'ko', a: a.id, de: de?.salvaje ? null : de?.id }); if (w.fase === 'pelea') terminar(w); return; }
  // los que ayudaron también ganan
  for (const o of jugadores(w)) if (o !== a && o !== de && !o.muerto && dist(o.x, o.y, a.x, a.y) < 450) darEvo(w, o, EVO.ayuda);
  w.ev.push({ t: 'ko', a: a.id, de: de?.salvaje ? null : de?.id });
}
// un entrenador se va de la sala en plena pelea: pierde
export function rendirse(w, id) {
  const p = w.jug[id]; if (!p) return;
  p.vivos = 0; p.muerto = 999;
  if (w.fase === 'pelea' || w.fase === 'cuenta' || w.fase === 'entre') { w.marcador ||= {}; terminar(w, true); }
}
function terminar(w, rindio) {
  // la ronda la gana el que tenga más criaturas en pie (y si empatan, el que tenga más vida)
  const tabla = jugadores(w).sort((a, b) => (b.vivos || 0) - (a.vivos || 0) || (b.muerto ? 0 : b.vida / b.max) - (a.muerto ? 0 : a.vida / a.max) || b.dano - a.dano);
  const gana = tabla[0]?.id || null;
  w.marcador ||= {};
  if (gana) w.marcador[gana] = (w.marcador[gana] || 0) + 1;
  if (!rindio && gana && w.marcador[gana] < RONDAS_GANAR && tabla.length > 1) {   // todavía nadie llega a 3: otra ronda
    w.fase = 'entre'; w.cuenta = ENTRE_RONDAS; w.ganaRonda = gana;
    w.ev.push({ t: 'ronda', ganador: gana, set: w.set, marcador: { ...w.marcador } });
    return;
  }
  w.fase = 'fin'; w.cuenta = 9;
  w.ganador = gana;
  w.ev.push({ t: 'fin', ganador: w.ganador });
}

// ---------- cajas ----------
function golpearCaja(w, c, d) {
  if (c.vida <= 0) return;
  c.vida -= d; w.ev.push({ t: 'astilla', x: c.x, y: c.y });
  if (c.vida <= 0) { c.vida = 0; c.listo = 25; w.ev.push({ t: 'caja', x: c.x, y: c.y }); w.bayas.push({ id: w.sig++, x: c.x, y: c.y, dura: 20 }); }
}
const cajasVivas = w => (w.cajas || []).filter(c => c.vida > 0);
const distSeg = (px, py, x1, y1, dx, dy, largo) => { const t = lim((px - x1) * dx + (py - y1) * dy, 0, largo); return dist(px, py, x1 + dx * t, y1 + dy * t); };

// ---------- ataques ----------
const enemigos = (w, p) => Object.values(w.jug).filter(o => o.id !== p.id && !o.muerto);
const escondido = (w, o, desde) => o.ef.invis > 0 || o.ef.bajo > 0 || (o.ef.pasto && !(desde && (desde.ef.pasto === o.ef.pasto || dist(desde.x, desde.y, o.x, o.y) < 110)));
function apuntar(w, p, acc, alcance) {   // tocar sin arrastrar = apunta solo al enemigo más cercano (primero a jugadores)
  const ax = +acc.ax || 0, ay = +acc.ay || 0, m = Math.hypot(ax, ay);
  if (acc.auto || m < .15) {
    const vis = enemigos(w, p).filter(o => !escondido(w, o, p) && (!o.salvaje || o.ultimo === p.id || dist(p.x, p.y, o.x, o.y) < (alcance || 300)))
      .sort((a, b) => (!!a.salvaje - !!b.salvaje) * 150 + dist(p.x, p.y, a.x, a.y) - dist(p.x, p.y, b.x, b.y))[0];
    if (vis && dist(p.x, p.y, vis.x, vis.y) < (alcance || 600) + 220) { const d = dist(p.x, p.y, vis.x, vis.y) || 1; return { dx: (vis.x - p.x) / d, dy: (vis.y - p.y) / d, d }; }
    return { dx: Math.cos(p.dir), dy: Math.sin(p.dir), d: (alcance || 300) * .7 };
  }
  return { dx: ax / m, dy: ay / m, d: lim(m, 0, 1) * (alcance || 300) };
}
function usar(w, p, acc) {
  if (acc.k === 'elegir') {   // escoger ataque nuevo
    return; const k = acc.slot; if ((k === 's1' || k === 's2') && !p.elige[k] && (acc.op === 'a' || acc.op === 'b')) { p.elige[k] = acc.op; w.ev.push({ t: 'aprende', id: p.id, n: ESPECIES[p.especie][k][acc.op].nombre }); }
    return;
  }
  if (p.muerto || p.ef.aturde > 0 || p.ef.bajo > 0 || p.ef.salto > 0 || p.ef.agarra || p.ef.agarrado || w.fase !== 'pelea') return;
  const k = acc.k;
  if (k === 'salto') {   // brinco: en el aire esquivas lo que va por el piso (bolas, rayos, áreas, embestidas)
    if ((p.z || 0) > 1 || p.ef.brinco > 0 || p.ef.vuela > 0 || (p.cd.salto || 0) > 0 || (p.sta ?? 0) < SALTO.sta) return;
    p.sta -= SALTO.sta; p.staT = w.t; p.cd.salto = SALTO.cd; p.ef.brinco = SALTO.dura; p.ef.bloq = false;
    w.ev.push({ t: 'brinca', id: p.id, x: p.x, y: p.y }); return;
  }
  if (p.ef.bloq && k !== 'dash' && k !== 'soltar') return;   // cubriéndote no puedes atacar
  if (k === 'soltar') { for (const h of w.haces) if (h.de === p.id && h.mantener && h.total - h.dura > .35) h.dura = Math.min(h.dura, .08); return; }
  if (k === 'dash') {   // esquivar: un impulso rápido que gasta stamina
    if ((p.sta ?? 0) < STAMINA.dash || p.ef.dash > 0) return;
    p.sta -= STAMINA.dash; p.staT = w.t;
    let dx = +acc.ax || 0, dy = +acc.ay || 0, m = Math.hypot(dx, dy);
    if (m < .2) { dx = Math.cos(p.dir); dy = Math.sin(p.dir); m = 1; }
    const dur = .16; p.ef.dash = dur; p.ef.dashX = dx / m * STAMINA.largo / dur; p.ef.dashY = dy / m * STAMINA.largo / dur;
    p.ef.golpeados = []; p.ef.esquiva = true; p.ef.dashCorto = false; p.ef.inv = Math.max(p.ef.inv, .2); p.ef.canaliza = 0;
    w.ev.push({ t: 'esquiva', id: p.id, x: p.x, y: p.y });
    return;
  }
  if (k === 'def') {
    if (p.def < 100) return;
    p.def = 0; p.defVeces++; p.golpe = .5; p.pose = ataque(p, 'def')?.t;
    return lanzar(w, p, ataque(p, 'def'), acc, 'def');
  }
  if (!['b', 's1', 's2'].includes(k) || p.cd[k] > 0) return;
  const s = ataque(p, k); if (!s) return;
  p.cd[k] = s.cd * (1 - .04 * (p.mej?.r || 0));
  p.pose = s.t; p.golpe = ['dash', 'rafaga', 'agarre'].includes(s.t) ? .25 : .4;   // cuánto dura la postura del ataque
  lanzar(w, p, s, acc, k);
}
function lanzar(w, p, s, acc, k) {
  const a = apuntar(w, p, acc, s.alcance || (s.vel ? s.vel * s.dura : s.largo || s.r));
  p.dir = Math.atan2(a.dy, a.dx);
  if (s.t !== 'invis' && p.ef.invis > 0) p.ef.invis = 0;
  const base = { de: p.id, e: s.e || p.especie, k, s: s.mejorado ? 1 : 0 };
  if (s.t === 'proyectil' || s.t === 'gancho') {
    w.proy.push({ id: w.sig++, ...base, x: p.x + a.dx * p.r, y: p.y + a.dy * p.r, vx: a.dx * s.vel, vy: a.dy * s.vel, r: s.r, dura: s.dura, gancho: s.t === 'gancho', golpeados: [] });
  } else if (s.t === 'area') {
    w.areas.push({ id: w.sig++, ...base, x: lim(p.x + a.dx * Math.min(a.d, s.alcance), 20, MAPA.w - 20), y: lim(p.y + a.dy * Math.min(a.d, s.alcance), 20, MAPA.h - 20), r: s.r, espera: s.espera, total: s.espera });
    if (s.curaYo) p.vida = Math.min(p.max, p.vida + p.max * s.curaYo);
  } else if (s.t === 'trampa') {   // deja una trampa en el piso: el que la pise queda atrapado
    const x = lim(p.x + a.dx * Math.min(a.d, s.alcance), 30, MAPA.w - 30), y = lim(p.y + a.dy * Math.min(a.d, s.alcance), 30, MAPA.h - 30);
    w.trampas = (w.trampas || []).filter(q => q.de !== p.id || q.k !== k);   // una por ataque
    w.trampas.push({ id: w.sig++, de: p.id, e: base.e, k, x, y, r: s.r, dura: s.dura, arma: .5 });
    w.ev.push({ t: 'trampaPuesta', x, y, e: base.e });
  } else if (s.t === 'nova') {
    w.areas.push({ id: w.sig++, ...base, sigue: true, x: p.x, y: p.y, r: s.r, espera: s.espera, total: s.espera });
  } else if (s.t === 'linea') {
    const x2 = p.x + a.dx * s.largo, y2 = p.y + a.dy * s.largo;
    for (const c of cajasVivas(w)) if (distSeg(c.x, c.y, p.x, p.y, a.dx, a.dy, s.largo) < s.ancho + CAJA_R) golpearCaja(w, c, s.dano);
    for (const o of enemigos(w, p)) {
      const t = lim(((o.x - p.x) * a.dx + (o.y - p.y) * a.dy) / s.largo, 0, 1), cx = p.x + a.dx * s.largo * t, cy = p.y + a.dy * s.largo * t;
      if (dist(cx, cy, o.x, o.y) < s.ancho + o.r) danar(w, p, o, s.dano, { aturde: s.aturde, quema: s.quema });
    }
    w.ev.push({ t: 'linea', x1: p.x, y1: p.y, x2, y2, e: s.e || p.especie, k });
  } else if (s.t === 'cadena') {
    const objs = enemigos(w, p).filter(o => dist(p.x, p.y, o.x, o.y) < s.alcance && !escondido(w, o, p)).sort((x, y) => (!!x.salvaje - !!y.salvaje) * 200 + dist(p.x, p.y, x.x, x.y) - dist(p.x, p.y, y.x, y.y)).slice(0, s.max);
    let ox = p.x, oy = p.y;
    for (const o of objs) { w.ev.push({ t: 'linea', x1: ox, y1: oy, x2: o.x, y2: o.y, e: s.e || p.especie, gordo: k === 'def' ? 1 : 0 }); danar(w, p, o, s.dano, { aturde: s.aturde }); ox = o.x; oy = o.y; }
  } else if (s.t === 'dash') {
    const dur = s.dura || .2;
    p.ef.dash = dur; p.ef.dashX = a.dx * s.largo / dur; p.ef.dashY = a.dy * s.largo / dur; p.ef.golpeados = []; p.ef.dashK = k; p.ef.dashCorto = !!s.corto; p.ef.esquiva = false; p.ef.agarrar = false;
    if (!s.corto) p.ef.inv = Math.max(p.ef.inv, dur);
  } else if (s.t === 'salto') {
    // salto de verdad: vuela por encima de todo y al caer golpea a los de alrededor
    const d = Math.min(a.d, s.alcance);
    Object.assign(p.ef, { salto: s.dura, saltoT: s.dura, saltoK: k, sx0: p.x, sy0: p.y, sx1: lim(p.x + a.dx * d, p.r, MAPA.w - p.r), sy1: lim(p.y + a.dy * d, p.r, MAPA.h - p.r) });
    p.ef.inv = Math.max(p.ef.inv, s.dura * .8);
  } else if (s.t === 'blink') {
    const x1 = p.x, y1 = p.y;
    p.x = lim(p.x + a.dx * s.largo, p.r, MAPA.w - p.r); p.y = lim(p.y + a.dy * s.largo, p.r, MAPA.h - p.r); empujar(p);
    p.ef.inv = Math.max(p.ef.inv, .3); w.ev.push({ t: 'blink', x1, y1, x2: p.x, y2: p.y, e: s.e || p.especie });
  } else if (s.t === 'escudo') {
    p.ef.escudo = s.escudo * p.fuerza; p.ef.escudoT = s.dura; p.ef.refleja = s.refleja || 0; w.ev.push({ t: 'escudoOn', id: p.id });
  } else if (s.t === 'invis') {
    p.ef.invis = s.dura; p.ef.invisVel = s.vel; w.ev.push({ t: 'humo', x: p.x, y: p.y, e: p.especie });
  } else if (s.t === 'haz') {
    // rayo continuo: sale de la boca; si es de "mantener", lo vas moviendo con el dedo y se curva (y al soltar se acaba)
    w.haces.push({ id: w.sig++, ...base, dx: a.dx, dy: a.dy, largo: s.largo, ancho: s.ancho, dura: s.dura, total: s.dura, tick: 0, mantener: !!s.mantener });
    p.ef.canaliza = s.dura;
  } else if (s.t === 'agarre' || s.t === 'rafaga') {
    // se lanza contra el enemigo; si lo toca: agarre = lo levanta, le pega y lo tira; ráfaga = varios golpes seguidos
    const dur = .17; p.ef.dash = dur; p.ef.dashX = a.dx * s.largo / dur; p.ef.dashY = a.dy * s.largo / dur; p.ef.golpeados = []; p.ef.dashK = k; p.ef.dashCorto = true; p.ef.esquiva = false;
    p.ef.agarrar = s.t === 'agarre'; if (s.t === 'rafaga') p.ef.rafaga = (s.golpes || 3) - 1;
  } else if (s.t === 'excavar') {
    p.ef.bajo = s.dura; p.ef.bajoK = k; p.ef.inv = Math.max(p.ef.inv, s.dura); w.ev.push({ t: 'excava', x: p.x, y: p.y, id: p.id });
  } else if (s.t === 'cura') {
    p.vida = Math.min(p.max, p.vida + p.max * s.cura); w.ev.push({ t: 'cura', id: p.id });
  }
  w.ev.push({ t: 'ataque', id: p.id, k, n: s.nombre });
}
let CAJAS = [];   // cajas paradas (las usa empujar; el teléfono las pone con usarCajas)
export const usarCajas = cs => { CAJAS = (cs || []).filter(c => c.vida > 0); };
function empujar(p) {
  for (const c of CAJAS) { const d = dist(p.x, p.y, c.x, c.y), m = CAJA_R + p.r * .8; if (d < m && d > 0) { p.x = c.x + (p.x - c.x) / d * m; p.y = c.y + (p.y - c.y) / d * m; } }
  for (const [x, y, r] of MAPA.solidos) { const d = dist(p.x, p.y, x, y), m = r + p.r * .8; if (d < m && d > 0) { p.x = x + (p.x - x) / d * m; p.y = y + (p.y - y) / d * m; } }
  p.x = lim(p.x, p.r, MAPA.w - p.r); p.y = lim(p.y, p.r, MAPA.h - p.r);
}
// la misma cuenta la usa el teléfono para que tu criatura se mueva sin esperar al anfitrión
export function velocidad(p) {
  if (p.salvaje) return 150;
  let v = VEL * (ESPECIES[p.especie]?.vel || 1) * (p.ef.invis > 0 ? p.ef.invisVel || 1.3 : 1) * (1 + (p.etapa ? .04 : 0));
  if (p.ef.lento > 0) v *= 1 - p.ef.lentoF;
  if (p.ef.canaliza > 0) v *= .35;          // echando un rayo casi no te mueves
  if (p.ef.bajo > 0) v *= 1.5;              // bajo tierra vas rápido
  if (p.ef.aturde > 0) v = 0;
  return v;
}
export function mover(p, mx, my, dt) {
  const m = Math.hypot(mx, my); if (m < .1 || !Number.isFinite(m)) return;
  const f = Math.min(1, m) / m, v = velocidad(p);
  p.x += mx * f * v * dt; p.y += my * f * v * dt; empujar(p);
}
const enPasto = p => { const i = MAPA.pasto.findIndex(([x, y, r]) => dist(p.x, p.y, x, y) < r); return i + 1; };

// ---------- un paso del mundo ----------
// entradas: { id: { mx, my, acc: [ {k, ax, ay, auto} | {k:'elegir', slot, op} ] } }
export function paso(w, dt, entradas = {}) {
  w.t += dt;
  w.haces ||= []; w.bayas ||= []; w.cajas ||= [];
  usarCajas(w.cajas); usarPiso(w.piso);
  if (w.fase === 'cuenta') { w.cuenta -= dt; if (w.cuenta <= 0) { w.fase = 'pelea'; w.ev.push({ t: 'ya' }); } }
  if (w.fase === 'fin') { w.cuenta -= dt; if (w.cuenta <= 0) w.fase = 'lobby'; }
  if (w.fase === 'entre') { w.cuenta -= dt; if (w.cuenta <= 0) nuevaRonda(w); }
  w.trampas = (w.trampas || []).filter(q => {
    q.dura -= dt; q.arma = Math.max(0, q.arma - dt); if (q.dura <= 0) return false;
    if (q.arma > 0) return true;
    const de = w.jug[q.de], s = de && ataque(de, q.k) || {};
    for (const o of Object.values(w.jug)) if (!o.salvaje && !o.muerto && o.id !== q.de && dist(o.x, o.y, q.x, q.y) < q.r + o.r * .4) {
      o.ef.atrapado = s.atrapa || 1.4; o.ef.atrapaE = q.e; o.ef.aturde = Math.max(o.ef.aturde, s.atrapa || 1.4); o.x = q.x; o.y = q.y;
      danar(w, de, o, s.dano || 40, { quema: s.quema, lento: s.lento });
      w.ev.push({ t: 'atrapa', id: o.id, x: q.x, y: q.y, e: q.e, n: s.nombre });
      return false;
    }
    return true;
  });
  if (w.fase === 'pelea') { w.fin -= dt; if (w.fin <= 0) { w.fin = 0; terminar(w); } }
  const peleando = w.fase === 'pelea' || w.fase === 'cuenta';
  for (const p of Object.values(w.jug)) {
    const ent = entradas[p.id] || {};
    if (!p.salvaje) for (const a of (ent.acc || []).filter(a => a.k === 'elegir')) usar(w, p, a);
    if (p.muerto) {
      if (peleando) { p.muerto -= dt; if (p.muerto <= 0) { p.muerto = 0; if (p.salvaje) { p.vida = p.max; p.x = p.casa[0]; p.y = p.casa[1]; } else { if (p.siguiente) siguienteCriatura(p); renacer(w, p); w.ev.push({ t: 'lanza', id: p.id, lado: p.lado }); } } }
      continue;
    }
    const ef = p.ef;
    for (const k of ['lento', 'cong', 'aturde', 'invis', 'inv', 'escudoT', 'canaliza', 'atrapado']) ef[k] = Math.max(0, (ef[k] || 0) - dt);
    if (ef.vuela > 0) {   // va por los aires: sube y baja en arco
      ef.vuela = Math.max(0, ef.vuela - dt); const q = 1 - ef.vuela / (ef.vuelaT || 1); p.z = Math.sin(q * Math.PI) * 130;
      if (ef.vuela <= 0) { p.z = 0; w.ev.push({ t: 'aterriza', x: p.x, y: p.y, r: 60, e: p.especie, cae: 1 }); }
    }
    if (ef.bajo > 0) {   // excavando: al acabarse el tiempo sale del piso golpeando a los de alrededor
      ef.bajo -= dt;
      if (ef.bajo <= 0) {
        ef.bajo = 0; const s = ataque(p, ef.bajoK || 's2') || {};
        for (const o of enemigos(w, p)) if (dist(p.x, p.y, o.x, o.y) < (s.r || 120) + o.r * .5) danar(w, p, o, s.dano || 60, { aturde: s.aturde, empuje: [p.x, p.y, 70] });
        for (const c of cajasVivas(w)) if (dist(p.x, p.y, c.x, c.y) < (s.r || 120) + CAJA_R) golpearCaja(w, c, s.dano || 60);
        w.ev.push({ t: 'boom', x: p.x, y: p.y, r: s.r || 120, e: p.especie, crater: 1 }); w.ev.push({ t: 'sale', id: p.id });
      }
    }
    if (ef.escudoT <= 0) { ef.escudo = 0; ef.refleja = 0; }
    for (const k of Object.keys(p.cd)) p.cd[k] = Math.max(0, p.cd[k] - dt);
    p.golpe = Math.max(0, (p.golpe || 0) - dt);
    ef.pasto = enPasto(p);
    if (w.fase === 'lobby' || w.fase === 'fin') p.vida = p.max;
    if (p.salvaje) { if (peleando) pensarSalvaje(w, p, dt); continue; }
    if (w.t - (p.staT || 0) > STAMINA.espera) p.sta = Math.min(STAMINA.max, (p.sta ?? STAMINA.max) + STAMINA.recupera * dt);
    if (peleando) {
      darEvo(w, p, dt * EVO.solo);           // las barras suben un poquito solas
      darEspecial(w, p, dt * ESPECIAL.solo);
    }
    if (ef.agarra) {   // está agarrando a alguien: lo sostiene al frente, le pega y al final lo lanza
      const g = ef.agarra, o = w.jug[g.a], s = ataque(p, g.k) || {};
      if (!o || o.muerto) { ef.agarra = null; }
      else {
        g.t -= dt; g.tick -= dt;
        const dx = Math.cos(p.dir), dy = Math.sin(p.dir), gira = s.gira ? Math.sin(w.t * 18) * .9 : 0;
        o.x = p.x + Math.cos(p.dir + gira) * (p.r + o.r) * .9; o.y = p.y + Math.sin(p.dir + gira) * (p.r + o.r) * .9; o.z = 26 + Math.sin(w.t * 20) * 6;
        o.ef.aturde = Math.max(o.ef.aturde, .25);
        if (g.tick <= 0 && g.n > 0) { g.tick = .28; g.n--; danar(w, p, o, s.dano || 18, { quema: s.quema, agarre: true }); if (s.roba) { p.vida = Math.min(p.max, p.vida + (s.dano || 18) * s.roba * (p.fuerza || 1)); w.ev.push({ t: 'cura', id: p.id }); } w.ev.push({ t: 'golpe', x: o.x, y: o.y, e: p.especie, k: g.k, a: Math.round(p.dir * 100) / 100, id: o.id }); }
        if (g.t <= 0) {   // ¡lo lanza!
          ef.agarra = null; o.ef.agarrado = null; o.z = 0;
          danar(w, p, o, s.lanza || 40, { agarre: true, aturde: .6, empuje: [p.x - dx * 30, p.y - dy * 30, s.estrella ? 60 : 230] });
          w.ev.push({ t: 'lanzado', id: o.id, de: p.id, x: o.x, y: o.y, e: p.especie, estrella: s.estrella ? 1 : 0 });
        }
      }
    }
    if (ef.agarrado) { if (!w.jug[ef.agarrado]?.ef.agarra) { ef.agarrado = null; p.z = 0; } }
    else if (ef.agarra) { /* quieto mientras agarra */ }
    else if (ef.salto > 0) {
      ef.salto -= dt; const q = Math.min(1, 1 - ef.salto / ef.saltoT);
      p.x = ef.sx0 + (ef.sx1 - ef.sx0) * q; p.y = ef.sy0 + (ef.sy1 - ef.sy0) * q; p.z = Math.sin(q * Math.PI) * 95;
      if (ef.salto <= 0) {   // aterriza
        ef.salto = 0; p.z = 0; empujar(p);
        const s = ataque(p, ef.saltoK || 's2') || {};
        for (const o of enemigos(w, p)) if (dist(p.x, p.y, o.x, o.y) < (s.r || 90) + o.r * .5) danar(w, p, o, s.dano || 50, { quema: s.quema, empuje: [p.x, p.y, 80] });
        for (const c of cajasVivas(w)) if (dist(p.x, p.y, c.x, c.y) < (s.r || 90) + CAJA_R) golpearCaja(w, c, s.dano || 50);
        w.ev.push({ t: 'aterriza', x: p.x, y: p.y, r: s.r || 90, e: p.especie });
      }
    } else if (ef.dash > 0) {
      const x0 = p.x, y0 = p.y, qx = ef.dashX * dt, qy = ef.dashY * dt;
      ef.dash -= dt; p.x += qx; p.y += qy; empujar(p);
      const s = ataque(p, ef.dashK || 's1') || {};
      // ¿se estrelló contra una piedra o un árbol? rebota y queda aturdido un momentico
      const avanzo = ((p.x - x0) * qx + (p.y - y0) * qy) / (Math.hypot(qx, qy) ** 2 || 1);
      if (ef.dash <= 0) { ef.esquiva = false; ef.rafaga = 0; ef.agarrar = false; }
      if (ef.esquiva) { /* esquivando: no golpea ni se estrella */ }
      else if (avanzo < .4 && !ef.dashCorto) { ef.dash = 0; ef.aturde = Math.max(ef.aturde, .35); p.x -= qx * 2; p.y -= qy * 2; empujar(p); w.ev.push({ t: 'choca', x: p.x + qx * 3, y: p.y + qy * 3, id: p.id }); }
      if (!ef.esquiva) for (const c of cajasVivas(w)) if (dist(p.x, p.y, c.x, c.y) < p.r + CAJA_R + 6 && !ef.golpeados.includes('c' + c.x + c.y)) { ef.golpeados.push('c' + c.x + c.y); golpearCaja(w, c, s.dano || 30); if (ef.dashCorto) ef.dash = 0; }
      if (!ef.esquiva) for (const o of enemigos(w, p)) if (!ef.golpeados.includes(o.id) && !enAire(o) && dist(p.x, p.y, o.x, o.y) < p.r + o.r + (ef.dashCorto ? 14 : 8)) {
        ef.golpeados.push(o.id);
        danar(w, p, o, s.dano || 40, { quema: s.quema, aturde: s.aturde, lento: s.lento, empuje: [p.x - ef.dashX * .01, p.y - ef.dashY * .01, ef.dashCorto ? 40 : 60] });
        w.ev.push({ t: 'golpe', x: (p.x + o.x) / 2, y: (p.y + o.y) / 2, e: p.especie, k: ef.dashK, a: Math.round(Math.atan2(ef.dashY, ef.dashX) * 100) / 100, id: o.id });
        if (ef.agarrar && !o.salvaje && !(o.ef.agarra || o.ef.agarrado)) {   // ¡lo agarró!
          ef.dash = 0; ef.agarrar = false; const s2 = ataque(p, ef.dashK) || {};
          ef.agarra = { a: o.id, k: ef.dashK, t: (s2.golpes || 3) * .28 + .25, tick: .15, n: s2.golpes || 3 }; o.ef.agarrado = p.id;
          p.dir = Math.atan2(o.y - p.y, o.x - p.x); w.ev.push({ t: 'agarra', id: p.id, a: o.id, e: p.especie, n: s2.nombre });
          break;
        }
        if (ef.rafaga > 0) { ef.rafaga--; ef.golpeados = []; const d0 = dist(p.x, p.y, o.x, o.y) || 1, dur = .12, l = 110; ef.dash = dur; ef.dashX = (o.x - p.x) / d0 * l / dur; ef.dashY = (o.y - p.y) / d0 * l / dur; p.x -= (o.x - p.x) / d0 * 30; p.y -= (o.y - p.y) / d0 * 30; empujar(p); break; }   // siguiente golpe de la ráfaga
        if (ef.dashCorto) { ef.dash = 0; const d = Math.hypot(ef.dashX, ef.dashY) || 1; p.x -= ef.dashX / d * 8; p.y -= ef.dashY / d * 8; empujar(p); break; }   // el golpe corto rebota en el enemigo
      }
    } else {
      const lentoB = p.ef.bloq ? BLOQUEO.lento : 1, mx = lim(+ent.mx || 0, -1, 1) * lentoB, my = lim(+ent.my || 0, -1, 1) * lentoB;
      mover(p, mx, my, dt);
      if (p.ef.bloq) { const o = enemigos(w, p).filter(o => !o.salvaje && !o.muerto).sort((a, b) => dist(p.x, p.y, a.x, a.y) - dist(p.x, p.y, b.x, b.y))[0]; if (o) p.dir = Math.atan2(o.y - p.y, o.x - p.x); }   // se cubre mirando al rival
      else if (Math.hypot(mx, my) > .2 && !(ent.acc || []).length) p.dir = Math.atan2(my, mx);
    }
    if (ent.apunta) p.apunta = ent.apunta;
    // mantener BLOQUEAR: gasta stamina mientras te cubres
    const puedeB = !!ent.bloq && w.fase === 'pelea' && (p.sta ?? 0) > 4 && !(ef.aturde > 0) && !ef.agarra && !ef.agarrado && !(ef.dash > 0) && !(ef.brinco > 0) && !(ef.canaliza > 0);
    if (puedeB) { if (!ef.bloq) w.ev.push({ t: 'cubre', id: p.id }); ef.bloq = true; p.sta = Math.max(0, (p.sta ?? 0) - BLOQUEO.gasta * dt); p.staT = w.t; } else ef.bloq = false;
    if (ef.brinco > 0) { ef.brinco = Math.max(0, ef.brinco - dt); const q = 1 - ef.brinco / SALTO.dura; p.z = Math.sin(q * Math.PI) * SALTO.alto; if (ef.brinco <= 0) p.z = 0; }
    for (const a of (ent.acc || []).filter(a => a.k !== 'elegir').slice(0, 4)) usar(w, p, a);
    if (ef.quema > 0) { ef.quema -= dt; p._q = (p._q || 0) + ef.quemaD * dt; if (p._q >= 1) { const d = Math.floor(p._q); p._q -= d; const q = w.jug[ef.quemaDe]; danar(w, q, p, d / (q?.fuerza || 1), { silencio: true }); } }
    // curarse despacito si nadie te pega hace rato
    if (peleando && w.t - (p.ultimoT || -99) > 6) p.vida = Math.min(p.max, p.vida + p.max * .03 * dt);
  }
  // las criaturas no se atraviesan: se empujan entre ellas (las grandes pesan más)
  const cuerpos = Object.values(w.jug).filter(p => !p.muerto && !(p.ef.salto > 0) && !(p.ef.bajo > 0));
  for (let i = 0; i < cuerpos.length; i++) for (let j = i + 1; j < cuerpos.length; j++) {
    const a = cuerpos[i], b = cuerpos[j], d = dist(a.x, a.y, b.x, b.y), m = (a.r + b.r) * .85;
    if (d >= m || d === 0) continue;
    const ma = a.r * a.r, mb = b.r * b.r, sobra = m - d, ux = (b.x - a.x) / d, uy = (b.y - a.y) / d;
    a.x -= ux * sobra * mb / (ma + mb); a.y -= uy * sobra * mb / (ma + mb); b.x += ux * sobra * ma / (ma + mb); b.y += uy * sobra * ma / (ma + mb);
    empujar(a); empujar(b);
  }
  // proyectiles
  for (const b of w.proy) {
    b.dura -= dt; b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.x < 0 || b.y < 0 || b.x > MAPA.w || b.y > MAPA.h) b.dura = 0;
    for (const [x, y, r] of MAPA.solidos) if (dist(b.x, b.y, x, y) < r + b.r * .5) { b.dura = 0; w.ev.push({ t: 'choque', x: b.x, y: b.y, e: b.e }); }
    for (const c of cajasVivas(w)) if (b.dura > 0 && dist(b.x, b.y, c.x, c.y) < CAJA_R + b.r) { golpearCaja(w, c, (de0 => (de0 && ataque(de0, 'b')?.dano) || 20)(w.jug[b.de])); b.dura = 0; w.ev.push({ t: 'golpe', x: b.x, y: b.y, e: b.e }); }
    if (b.dura <= 0) continue;
    const de = w.jug[b.de];
    for (const o of Object.values(w.jug)) {
      if (o.id === b.de || o.muerto || b.golpeados.includes(o.id) || dist(b.x, b.y, o.x, o.y) > b.r + o.r || enAire(o)) continue;
      const s = (de && !de.salvaje && ataque(de, b.k)) || ESPECIES[b.e].formas[0].b;
      danar(w, de, o, s.dano, { quema: s.quema, lento: s.lento, aturde: s.aturde });
      if (s.empuja) { const d = Math.hypot(b.vx, b.vy) || 1; o.x += b.vx / d * s.empuja; o.y += b.vy / d * s.empuja; empujar(o); }
      if (b.gancho && de && !de.muerto) { const d = dist(o.x, o.y, de.x, de.y) || 1; o.x = de.x + (o.x - de.x) / d * (de.r + o.r + 14); o.y = de.y + (o.y - de.y) / d * (de.r + o.r + 14); empujar(o); o.ef.aturde = Math.max(o.ef.aturde, .35); w.ev.push({ t: 'jalon', id: o.id, de: de.id }); }
      w.ev.push({ t: 'golpe', x: b.x, y: b.y, e: b.e, k: b.k, a: Math.round(Math.atan2(b.vy, b.vx) * 100) / 100, id: o.id });
      b.golpeados.push(o.id); b.dura = 0; break;
    }
  }
  w.proy = w.proy.filter(b => b.dura > 0);
  // áreas (avisan antes de caer)
  for (const a of w.areas) {
    const de = w.jug[a.de];
    if (a.sigue && de && !de.muerto) { a.x = de.x; a.y = de.y; }
    a.espera -= dt;
    if (a.espera <= 0) {
      const s = (de && ataque(de, a.k)) || {};
      for (const o of Object.values(w.jug)) if (o.id !== a.de && !o.muerto && !enAire(o) && dist(a.x, a.y, o.x, o.y) < a.r + o.r * .6) danar(w, de, o, s.dano || 50, { quema: s.quema, aturde: s.aturde, lento: s.lento, vuela: s.vuela, empuje: [a.x, a.y, a.k === 'def' ? 90 : 45] });
      for (const c of cajasVivas(w)) if (dist(a.x, a.y, c.x, c.y) < a.r + CAJA_R) golpearCaja(w, c, s.dano || 50);
      w.ev.push({ t: 'boom', x: a.x, y: a.y, r: a.r, e: a.e, k: a.k, def: a.k === 'def' ? 1 : 0 });
    }
  }
  w.areas = w.areas.filter(a => a.espera > 0);
  // rayos continuos: se cortan con árboles/piedras/cajas y entre ellos (choque de rayos)
  for (const h of w.haces) {
    const de = w.jug[h.de];
    if (!de || de.muerto || de.ef.aturde > 0) { h.dura = 0; continue; }
    if (h.mantener && de.apunta) {   // lo vas moviendo: gira poquito a poco hacia donde apuntas (por eso se curva)
      const obj = Math.atan2(de.apunta[1], de.apunta[0]), ang = Math.atan2(h.dy, h.dx); let d = Math.atan2(Math.sin(obj - ang), Math.cos(obj - ang));
      const giro = Math.max(-3.2 * dt, Math.min(3.2 * dt, d)), na = ang + giro; h.dx = Math.cos(na); h.dy = Math.sin(na); de.dir = na;
    }
    h.x1 = de.x + h.dx * de.r * .8; h.y1 = de.y + h.dy * de.r * .8; h.len = h.largo; h.choque = null; h.caja = null;
    for (const [x, y, r] of MAPA.solidos) { const t = (x - h.x1) * h.dx + (y - h.y1) * h.dy; if (t > 0 && t < h.len && dist(x, y, h.x1 + h.dx * t, h.y1 + h.dy * t) < r * .8) h.len = Math.max(0, t - r * .6); }
    for (const c of cajasVivas(w)) { const t = (c.x - h.x1) * h.dx + (c.y - h.y1) * h.dy; if (t > 0 && t < h.len && dist(c.x, c.y, h.x1 + h.dx * t, h.y1 + h.dy * t) < CAJA_R) { h.len = t; h.caja = c; } }
  }
  for (const h of w.haces) for (const g of w.haces) {
    if (h === g || h.de === g.de || h.dura <= 0 || g.dura <= 0) continue;
    // de frente (en la misma línea): chocan a mitad de camino entre los dos
    if (h.dx * g.dx + h.dy * g.dy < -.9) {
      const t = (g.x1 - h.x1) * h.dx + (g.y1 - h.y1) * h.dy, lado = Math.abs((g.x1 - h.x1) * h.dy - (g.y1 - h.y1) * h.dx);
      if (t > 0 && lado < h.ancho + g.ancho && t < h.largo + g.largo) { const m = Math.min(h.len, t / 2); h.len = m; h.choque = [h.x1 + h.dx * m, h.y1 + h.dy * m]; }
      continue;
    }
    const den = h.dx * g.dy - h.dy * g.dx; if (Math.abs(den) < .05) continue;
    const t = ((g.x1 - h.x1) * g.dy - (g.y1 - h.y1) * g.dx) / den, u = ((g.x1 - h.x1) * h.dy - (g.y1 - h.y1) * h.dx) / den;
    if (t > 0 && t < h.len && u > 0 && u < g.len) { h.len = t; h.choque = [h.x1 + h.dx * t, h.y1 + h.dy * t]; }
  }
  for (const h of w.haces) {
    if (h.dura <= 0) continue;
    h.x2 = h.x1 + h.dx * h.len; h.y2 = h.y1 + h.dy * h.len;
    h.tick -= dt;
    if (h.tick <= 0) {
      h.tick = .1;
      const de = w.jug[h.de], s = ataque(de, h.k) || {}, parte = (s.dano || 60) * .1 / h.total;
      for (const o of enemigos(w, de)) if (!enAire(o) && distSeg(o.x, o.y, h.x1, h.y1, h.dx, h.dy, h.len) < h.ancho + o.r * .7) danar(w, de, o, parte, { quema: s.quema, lento: s.lento, aturde: s.aturde, silencio: Math.random() < .5, sinCombo: true });
      if (h.caja && h.caja.vida > 0 && !h.choque) golpearCaja(w, h.caja, parte * 1.5);
      if (h.choque) w.ev.push({ t: 'vapor', x: h.choque[0], y: h.choque[1] });
    }
    h.dura -= dt;
  }
  w.haces = w.haces.filter(h => h.dura > 0);
  // bayas que sueltan las cajas, y cajas que vuelven a aparecer
  for (const b of w.bayas) {
    b.dura -= dt;
    for (const p of jugadores(w)) if (!p.muerto && p.vida < p.max && b.dura > 0 && dist(p.x, p.y, b.x, b.y) < p.r + 14) { p.vida = Math.min(p.max, p.vida + p.max * .25); b.dura = 0; w.ev.push({ t: 'cura', id: p.id }); }
  }
  w.bayas = w.bayas.filter(b => b.dura > 0);
  for (const c of w.cajas) if (c.vida <= 0) { c.listo -= dt; if (c.listo <= 0 && !Object.values(w.jug).some(p => !p.muerto && dist(p.x, p.y, c.x, c.y) < 60)) { c.vida = CAJA_VIDA; w.ev.push({ t: 'cajaVuelve', x: c.x, y: c.y }); } }
}
// criaturas salvajes: si les pegas te persiguen un rato y muerden; si no, vuelven a su casa
function pensarSalvaje(w, p, dt) {
  const S = SALVAJES[p.tipo], ob = w.jug[p.ultimo];
  const lejosCasa = dist(p.x, p.y, p.casa[0], p.casa[1]);
  if (ob && !ob.muerto && w.t - p.ultimoT < 5 && lejosCasa < 380) {
    const d = dist(p.x, p.y, ob.x, ob.y);
    p.dir = Math.atan2(ob.y - p.y, ob.x - p.x);
    if (d > p.r + ob.r + 6) mover(p, Math.cos(p.dir), Math.sin(p.dir), dt);
    else if (p.cd.b <= 0) { p.cd.b = 1.2; p.golpe = .3; danar(w, p, ob, S.dano * (1 + w.t / 90)); }
  } else {
    p.ultimo = null;
    if (lejosCasa > 8) { p.dir = Math.atan2(p.casa[1] - p.y, p.casa[0] - p.x); mover(p, Math.cos(p.dir), Math.sin(p.dir), dt); }
    p.vida = Math.min(p.max, p.vida + p.max * .2 * dt);
  }
}

// ---------- bots ----------
const memoria = {};
// dificultad de los bots: 1 Fácil · 2 Normal · 3 Difícil · 4 Experto
export const DIFICULTAD = {
  1: { nombre: 'Fácil', error: .3, basico: .25, poder: .03, bloq: .3, salto: .03, esquiva: .5, vel: .75, especial: .5 },
  2: { nombre: 'Normal', error: .14, basico: .5, poder: .08, bloq: 1, salto: .12, esquiva: 1.1, vel: 1, especial: 1 },
  3: { nombre: 'Difícil', error: .04, basico: .85, poder: .18, bloq: 2, salto: .28, esquiva: 1.6, vel: 1, especial: 1 },
  4: { nombre: 'Experto', error: .02, basico: .95, poder: .22, bloq: 2.4, salto: .35, esquiva: 1.8, vel: 1, especial: 1 },
};
export function pensarBot(w, p) {
  const acc = [];
  if (p.muerto || w.fase !== 'pelea' && w.fase !== 'cuenta') return { mx: 0, my: 0, acc };
  const E = ESPECIES[p.especie], N = DIFICULTAD[p.nivelBot] || DIFICULTAD[2], m = memoria[p.id] ||= { lado: Math.random() < .5 ? 1 : -1, cambio: 0, error: N.error };
  m.cambio -= 1 / 30; if (m.cambio <= 0) { m.lado *= -1; m.cambio = 1 + Math.random() * 2; }
  const todos = enemigos(w, p).filter(o => !escondido(w, o, p));
  const gente = todos.filter(o => !o.salvaje).sort((a, b) => dist(p.x, p.y, a.x, a.y) - dist(p.x, p.y, b.x, b.y));
  // si no hay nadie cerca va por salvajes para subir de nivel
  const salv = todos.filter(o => o.salvaje && (o.tipo === 'chico' || p.etapa)).sort((a, b) => dist(p.x, p.y, a.x, a.y) - dist(p.x, p.y, b.x, b.y))[0];
  let obj = gente[0];
  const yaPeleando = p.ultimoT && w.t - p.ultimoT < 3 && w.jug[p.ultimo] && !w.jug[p.ultimo].salvaje;
  if (salv && (!obj || (!yaPeleando && dist(p.x, p.y, obj.x, obj.y) > 520 && dist(p.x, p.y, salv.x, salv.y) < 900))) obj = salv;
  let mx = 0, my = 0;
  if (p.vida < p.max * .3 && obj && !obj.salvaje) { const d = dist(p.x, p.y, obj.x, obj.y) || 1; mx = -(obj.x - p.x) / d; my = -(obj.y - p.y) / d; }   // huye
  if (obj) {
    const d = dist(p.x, p.y, obj.x, obj.y) || 1, dx = (obj.x - p.x) / d, dy = (obj.y - p.y) / d;
    if (!mx && !my) {
      const quiero = obj.salvaje ? Math.min(E.rango, 140) : E.rango, f = d > quiero + 40 ? 1 : d < quiero - 60 ? -1 : 0;
      const lado = obj.salvaje ? 0 : .8;
      mx = dx * f - dy * m.lado * lado; my = dy * f + dx * m.lado * lado;
    }
    // se aparta de las trampas y de las áreas que van a reventar (como haría una persona que las ve)
    for (const q of [...(w.trampas || []), ...w.areas]) if (q.de !== p.id && (q.espera == null || q.espera > .08)) { const qd = dist(q.x, q.y, p.x, p.y) || 1; if (qd < q.r + p.r + 40) { const f = (q.espera == null ? 1.2 : 2) * (1 - qd / (q.r + p.r + 40)) + .4; mx += (p.x - q.x) / qd * f; my += (p.y - q.y) / qd * f; } }
    for (const b of w.proy) if (b.de !== p.id) { const bd = dist(b.x, b.y, p.x, p.y); if (bd < 220 && ((p.x - b.x) * b.vx + (p.y - b.y) * b.vy) > 0) { const n = Math.hypot(b.vx, b.vy) || 1; mx += -b.vy / n * m.lado * N.esquiva; my += b.vx / n * m.lado * N.esquiva; if (bd < 140 && (p.sta ?? 0) >= 60 && Math.random() < .12) acc.push({ k: 'dash', ax: -b.vy / n * m.lado, ay: b.vx / n * m.lado }); } }
    const ang = Math.atan2(dy, dx) + m.error * (Math.random() * 2 - 1), tiro = { ax: Math.cos(ang), ay: Math.sin(ang) };
    if (d < ((B => B.largo ? B.largo + p.r + obj.r : B.vel * B.dura + obj.r + 20)(ataque(p, 'b'))) && p.cd.b <= 0 && Math.random() < N.basico) acc.push({ k: 'b', ...tiro });
    for (const k of ['s1', 's2']) {
      const s = ataque(p, k); if (!s || p.cd[k] > 0 || Math.random() > N.poder) continue;
      const alc = s.alcance || s.largo || (s.vel ? s.vel * s.dura : s.r) || 200;
      if (['escudo', 'cura'].includes(s.t)) { if (p.vida < p.max * .65 && d < 400) acc.push({ k, ax: 0, ay: 0 }); }
      else if (s.t === 'invis') { if (!obj.salvaje && d < 420) acc.push({ k, ax: 0, ay: 0 }); }
      else if (s.t === 'excavar') { if (!obj.salvaje && d < 300) acc.push({ k, ax: 0, ay: 0 }); }
      else if (s.t === 'blink') { if (p.vida < p.max * .45) acc.push({ k, ax: -tiro.ax, ay: -tiro.ay }); else if (d > 380 && !obj.salvaje) acc.push({ k, ...tiro }); }
      else if (d < alc + 20) acc.push({ k, ax: tiro.ax * Math.min(1, d / alc), ay: tiro.ay * Math.min(1, d / alc) });
    }
    const D = ataque(p, 'def'), alcD = D.alcance || D.largo || D.r;
    if (p.def >= 100 && !obj.salvaje && d < alcD * .85 && Math.random() < N.especial) acc.push({ k: 'def', ax: dx * Math.min(1, d / (D.alcance || d)), ay: dy * Math.min(1, d / (D.alcance || d)) });
  } else { mx = (1000 - p.x) / 1000; my = (650 - p.y) / 650; }
  // bloquea si le viene un rayo o un golpe de cerca; salta las bolas que le llegan
  let bloq = false;
  if (m.bloqT > 0) { m.bloqT -= 1 / 30; bloq = true; }
  else if ((p.sta ?? 0) > 45) {
    const rayo = (w.haces || []).some(h => h.de !== p.id && h.x2 != null && distSeg(p.x, p.y, h.x1, h.y1, h.dx, h.dy, h.len || h.largo) < h.ancho + p.r + 10);
    const cerca = gente[0] && dist(p.x, p.y, gente[0].x, gente[0].y) < 110 && gente[0].golpe > 0;
    if ((rayo && Math.random() < .25 * N.bloq) || (cerca && Math.random() < .08 * N.bloq)) { m.bloqT = .5 + Math.random() * .5; bloq = true; }
  }
  if ((p.sta ?? 0) > 35 && !bloq) for (const b of w.proy) if (b.de !== p.id) { const bd = dist(b.x, b.y, p.x, p.y); if (bd < 110 && ((p.x - b.x) * b.vx + (p.y - b.y) * b.vy) > 0 && Math.random() < N.salto) { acc.push({ k: 'salto' }); break; } }
  if (bloq) { acc.length = 0; mx *= .3; my *= .3; }
  mx *= N.vel; my *= N.vel;
  const ob = obj; return { mx, my, acc, bloq, apunta: ob ? [ob.x - p.x, ob.y - p.y] : null };
}

// ---------- lo que se manda por internet ----------
const r1 = v => Math.round(v * 10) / 10;
const EF0 = efVacio();
// solo lo necesario y redondeado: así cada foto pesa poquito y llega más rápido
const FIJOS = ['nombre', 'bot', 'nivelBot', 'mej', 'fuerza', 'equipo', 'lado'];
export function foto(w, completa = true) {
  return {
    sala: w.sala, piso: w.piso, porLado: w.porLado || 3, t: r1(w.t), fase: w.fase,
    cola: completa ? w.cola : undefined, nombres: completa ? Object.fromEntries((w.cola || []).map(id => [id, w.datos?.[id]?.nombre || '?'])) : undefined, fin: r1(w.fin), cuenta: r1(w.cuenta), sig: w.sig, ganador: w.ganador, ronda: w.ronda, set: w.set || 1, marcador: w.marcador || undefined, ganaRonda: w.ganaRonda || undefined,
    jug: Object.fromEntries(Object.values(w.jug).map(p => {
      const ef = {};
      for (const [k, v] of Object.entries(p.ef)) if (v && k !== 'golpeados' && (p.ef.dash > 0 || !['dashX', 'dashY', 'dash', 'dashK'].includes(k))) ef[k] = typeof v === 'number' ? r1(v) : v;
      const q = { id: p.id, x: r1(p.x), y: r1(p.y), dir: Math.round(p.dir * 100) / 100, vida: Math.round(p.vida), max: p.max, r: r1(p.r), cd: Object.fromEntries(Object.entries(p.cd).map(([k, v]) => [k, r1(v)])), ef, muerto: r1(p.muerto), golpe: r1(p.golpe || 0) };
      if (p.golpe > 0 && p.pose) q.pose = p.pose;
      if (p.z > 0) q.z = r1(p.z);
      if (p.ultimo) { q.ultimo = p.ultimo; q.ultimoT = r1(p.ultimoT); }
      if (p.salvaje) { delete q.max; delete q.r; delete q.cd; if (!q.golpe) delete q.golpe; if (!Object.keys(ef).length) delete q.ef; if (!q.muerto) delete q.muerto; q.salvaje = 1; }   // lo fijo se rearma con completar()
      else Object.assign(q, { nombre: p.nombre, especie: p.especie, nivel: p.nivel, etapa: p.etapa || 0, evo: Math.round(p.evo || 0), def: Math.round(p.def), sta: Math.round(p.sta ?? 100), idx: p.idx || 0, vivos: p.vivos ?? 1, equipo: p.equipo, lado: p.lado || 0, kos: p.kos, muertes: p.muertes, dano: Math.round(p.dano), defVeces: p.defVeces, fuerza: Math.round(p.fuerza * 1000) / 1000 });
      if (p.bot) { q.bot = true; q.nivelBot = p.nivelBot; } if (p.mej && Object.values(p.mej).some(Boolean)) q.mej = p.mej;
      if (!completa && !p.salvaje) for (const k of FIJOS) delete q[k];   // lo que casi no cambia va solo en algunas fotos
      return [p.id, q];
    })),
    proy: w.proy.map(b => ({ id: b.id, de: b.de, e: b.e, k: b.k, s: b.s || undefined, x: r1(b.x), y: r1(b.y), vx: Math.round(b.vx), vy: Math.round(b.vy), r: b.r, dura: r1(b.dura), gancho: b.gancho || undefined, golpeados: b.golpeados.length ? b.golpeados : undefined })),
    areas: w.areas.map(a => ({ ...a, x: r1(a.x), y: r1(a.y), espera: r1(a.espera) })),
    trampas: (w.trampas || []).map(q => ({ id: q.id, de: q.de, e: q.e, x: r1(q.x), y: r1(q.y), r: q.r, dura: r1(q.dura), arma: r1(q.arma) })),
    haces: (w.haces || []).filter(h => h.x2 != null).map(h => ({ id: h.id, de: h.de, e: h.e, k: h.k, dx: h.dx, dy: h.dy, largo: h.largo, ancho: h.ancho, dura: r1(h.dura), total: h.total, tick: h.tick, mantener: h.mantener || undefined, x1: r1(h.x1), y1: r1(h.y1), x2: r1(h.x2), y2: r1(h.y2), choque: h.choque ? h.choque.map(r1) : undefined })),
    bayas: w.bayas || [], cajas: completa ? (w.cajas || []).map(c => ({ x: c.x, y: c.y, vida: Math.round(c.vida), listo: r1(c.listo) })) : undefined,
  };
}
// las criaturas salvajes viajan sin lo que nunca cambia (casa, vida máxima, tamaño): aquí se rearma
const fijosVistos = {};
let cajasVistas = [], colaVista = { cola: [], nombres: {} };
export function completar(f) {
  if (f.cajas) cajasVistas = f.cajas; else f.cajas = cajasVistas;   // las cajas solo viajan cuando cambian
  if (f.cola) colaVista = { cola: f.cola, nombres: f.nombres }; else Object.assign(f, colaVista);
  for (const p of Object.values(f.jug)) if (!p.salvaje) {
    if (p.especie) fijosVistos[p.id] = Object.fromEntries(FIJOS.map(k => [k, p[k]]));
    else if (fijosVistos[p.id]) for (const k of FIJOS) if (fijosVistos[p.id][k] !== undefined) p[k] = fijosVistos[p.id][k];
  }
  for (const p of Object.values(f.jug)) if (p.salvaje && !p.casa) {
    const [x, y, tipo] = MAPA.salvajes[+p.id.slice(1)], S = SALVAJES[tipo];
    Object.assign(p, { salvaje: true, tipo, casa: [x, y], max: S.vida, r: tipo === 'grande' ? 40 : 22, nivel: 1, cd: { b: 0 }, ef: p.ef || {}, muerto: p.muerto || 0, golpe: p.golpe || 0 });
  }
  return f;
}
// el que queda de anfitrión arma el mundo completo desde la última foto
export function desdeFoto(f) {
  const w = { ...structuredClone(completar(f)), ev: [] };
  for (const p of Object.values(w.jug)) {
    p.ef = { ...EF0, ...p.ef, golpeados: [] };
    if (!p.salvaje) { p.mej ||= {}; p.bot = !!p.bot; p.cd = { b: 0, s1: 0, s2: 0, ...p.cd }; stats(p); }
  }
  for (const b of w.proy) b.golpeados ||= [];
  return w;
}
export const _interno = { jugadores, escondido, enPasto };
export const fotoCompleta = f => Object.values(f.jug).every(p => p.salvaje || p.especie);
