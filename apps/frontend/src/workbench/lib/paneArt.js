// Pixel drawings of the panels: small icons for their tabs and larger objects for what is shown while a panel is empty.
// Rows of characters, "." is empty (see shared/PixelArt.vue). Objects and scenery only, never a character.

const WARM = { '#': '#e9a274', '-': '#4a3226', r: '#ff6b5a', y: '#ffc94d', g: '#7ed491', b: '#211815', s: '#fff6d8', w: '#e9dfd5', l: '#b9a898' };

/** 9 x 9, two colours each. */
export const PANEL_ICONS = {
  browser: ['#4fb3d9', '#d8f3ff', ['..#####..', '.##o#o##.', '##o##o###', 'ooooooooo', '##o##o###', 'ooooooooo', '##o##o###', '.##o#o##.', '..#####..']],
  terminal: ['#e9a274', '#fff3d1', ['.........', '#########', '#.......#', '#.o.....#', '#..o....#', '#.o..oo.#', '#.......#', '#########', '.........']],
  diff: ['#7ed491', '#ff6b5a', ['...##....', '...##....', '.######..', '.######..', '...##....', '...##....', '.........', '.oooooo..', '.oooooo..']],
  files: ['#ffc94d', '#fff3d1', ['.........', '####.....', '#########', '#ooooooo#', '#########', '#########', '#########', '#########', '.........']],
  document: ['#5ec8c0', '#e4fffb', ['.######..', '.#....##.', '.#.oo.###', '.#......#', '.#.oooo.#', '.#......#', '.#.oooo.#', '.#......#', '.########']],
  plan: ['#b48cff', '#efe6ff', ['...ooo...', '#########', '#.......#', '#.o.ooo.#', '#.......#', '#.o.ooo.#', '#.......#', '#.o.oo..#', '#########']],
  tasks: ['#f08a4b', '#ffd970', ['#########', '.#ooooo#.', '..#ooo#..', '...#o#...', '...#o#...', '..#.o.#..', '.#.ooo.#.', '#########', '.........']],
  preview: ['#5aa9ff', '#fff3d1', ['.........', '#########', '#.....oo#', '#.....oo#', '#..#....#', '#.###.#.#', '#########', '#########', '.........']],
  decisions: ['#ff8fb3', '#ffe3ec', ['....#....', '.#######.', '.#..#..#.', '#o#.#.#o#', '#o#.#.#o#', '....#....', '....#....', '..#####..', '.........']]
};

export const PANE_ART = {
  // a page with a ringed planet
  window: { palette: { ...WARM, o: '#2b1f19', p: '#ff8fb3', P: '#ffd3e0' }, rows: [
    '.###################.',
    '#-r-y-g--ooooooooo--#',
    '#####################',
    '#bbbbbbbbbbbbbbbbbbb#',
    '#bbsbbbbbbbbbbbbsbbb#',
    '#bbbbbbbbpppbbbbbbbb#',
    '#bbbbbbbppPppbbbbbbb#',
    '#bbbbyyppPppppyybbbb#',
    '#bbbbbbyyyyyyybbbbbb#',
    '#bbsbbbbpppppbbsbbbb#',
    '#bbbbbbbbpppbbbbbbbb#',
    '#bbbbbbbbbbbbbbbbbbb#',
    '.###################.'
  ] },
  // a page with a warning sign
  broken: { palette: { ...WARM, l: '#5a463a', k: '#3a2413' }, rows: [
    '.###############.',
    '#-r-y-g---------#',
    '#################',
    '#bbbbbbbbbbbbbbb#',
    '#bllllllbbbbbbbb#',
    '#bbbbbbbbbbyybbb#',
    '#bllllbbbbyyyybb#',
    '#bbbbbbbbbykkybb#',
    '#blllllbbyykkyyb#',
    '#bbbbbbbbyykkyyb#',
    '#blllbbbyyykkyyy#',
    '#bbbbbbbyyyyyyyy#',
    '.######yyyykkyyyy',
    '.......yyyyyyyyyy'
  ] },
  // two ends of a cable that are not connected
  unplugged: { palette: { '#': '#e9a274', o: '#c77f52', w: '#f8f2eb', c: '#744a31', y: '#ffc94d' }, rows: [
    '.....####..y..####.....',
    '.....####ww...####.....',
    '.....####...y.####.....',
    'cccccoooo..y..ooooccccc',
    'cccccoooo...y.ooooccccc',
    '.....####..y..####.....',
    '.....####ww...####.....',
    '.....####..y..####.....'
  ] },
  moon: { palette: { y: '#ffd970', s: '#fff6d8' }, rows: [
    '....yyyy...',
    '..yyyy.....',
    '.yyyy......',
    '.yyy......s',
    'yyyy.......',
    'yyyy...s...',
    'yyyy.......',
    '.yyyy.....y',
    '.yyyyy..yy.',
    '..yyyyyyy..',
    '....yyy....'
  ] },
  terminal: { palette: WARM, rows: [
    '.#############.',
    '#-r-y-g-------#',
    '###############',
    '#bbbbbbbbbbbbb#',
    '#bgbbbbbbbbbbb#',
    '#bbgbbbbbbbbbb#',
    '#bbbgbbbbbbbbb#',
    '#bbgbbbbbbbbbb#',
    '#bgbbwwwwbbbbb#',
    '#bbbbbbbbbbbbb#',
    '.#############.'
  ] },
  diff: { palette: { ...WARM, a: '#ffc94d' }, rows: [
    'wwwwww...wwwwww',
    'wllllw...wllllw',
    'wwwwww...wwwwww',
    'wrrrrw.a.wggggw',
    'wwwwww.aawwwwww',
    'wlllwwaaawllllw',
    'wwwwww.aawwwwww',
    'wrrwww.a.wgggww',
    'wwwwww...wwwwww',
    'wllllw...wlllww',
    'wwwwww...wwwwww'
  ] },
  files: { palette: { '#': '#d99a3c', o: '#ffc94d', w: '#f8f2eb', l: '#b9a898' }, rows: [
    '....wwwwwwww...',
    '....wllllllw...',
    '#####wwwwwww...',
    '######wllllw...',
    '#############..',
    '#oooooooooooooo',
    '#oooooooooooooo',
    '#ooooooooooooo.',
    '#ooooooooooooo.',
    '#oooooooooooo..',
    '.###########...'
  ] },
  plan: { palette: { '#': '#a8693d', c: '#e9a274', w: '#f3e7da', l: '#b9a898', g: '#5fb877', o: '#e08a55' }, rows: [
    '....ccc....',
    '.###ccc###.',
    '#wwwwwwwww#',
    '#wgwwllllw#',
    '#wwwwwwwww#',
    '#wgwwlllww#',
    '#wwwwwwwww#',
    '#wowwllllw#',
    '#wwwwwwwww#',
    '#wowwllwww#',
    '#wwwwwwwww#',
    '.#########.'
  ] },
  tasks: { palette: { '#': '#e9a274', w: '#3a2d26', s: '#ffc94d' }, rows: [
    '###########',
    '.#wwwwwww#.',
    '.#sssssss#.',
    '..#sssss#..',
    '...#sss#...',
    '....#s#....',
    '....#s#....',
    '...#wsw#...',
    '..#wwsww#..',
    '.#wwsssww#.',
    '.#sssssss#.',
    '###########'
  ] },
  preview: { palette: { '#': '#a8693d', b: '#2a3145', y: '#ffd970', g: '#5f8f62' }, rows: [
    '###############',
    '#bbbbbbbbbbbbb#',
    '#bbbbbbbbbyybb#',
    '#bbbbbbbbbyybb#',
    '#bbbbgbbbbbbbb#',
    '#bbbgggbbbbbbb#',
    '#bbgggggbbgbbb#',
    '#bgggggggggggb#',
    '#ggggggggggggg#',
    '###############'
  ] }
};

/** What stands on the ground at night. */
export const SCENERY = {
  moon: { palette: { y: '#ffe9ae', o: '#f0c987' }, rows: [
    '....yyyy....',
    '..yyyyyyyy..',
    '.yyyyyoyyyy.',
    '.yyoyyyyyyy.',
    'yyyyyyyyooyy',
    'yyyyyyyyooyy',
    'yyooyyyyyyyy',
    'yyooyyyyyyyy',
    '.yyyyyyoyyy.',
    '.yyyyyyyyyo.',
    '..yyyyyyyy..',
    '....yyyy....'
  ] },
  house: { palette: { r: '#a8563a', c: '#744a31', w: '#b98559', l: '#ffd970', d: '#6b3f2a' }, rows: [
    '...........cc..',
    '......rr...cc..',
    '.....rrrr..cc..',
    '....rrrrrr.cc..',
    '...rrrrrrrrcc..',
    '..rrrrrrrrrrrr.',
    '.rrrrrrrrrrrrrr',
    '..wwwwwwwwwwww.',
    '..wllwwddwwllw.',
    '..wllwwddwwllw.',
    '..wwwwwddwwwww.'
  ] },
  tree: { palette: { g: '#3f5340', G: '#5d7a58', t: '#6b4630' }, rows: [
    '....g....',
    '...ggg...',
    '...gGg...',
    '..ggggg..',
    '...ggg...',
    '..gGggg..',
    '.ggggggg.',
    '..ggggg..',
    '.ggGgggg.',
    'ggggggggg',
    '....t....',
    '....t....'
  ] }
};

/** The outline of hills as an SVG path that can be repeated: `width` cells wide, on `height` cells, one cell a step. */
export function hills(width, height, waves) {
  let path = `M0 ${height}`;
  for (let x = 0; x < width; x++) {
    const up = Math.round(waves.reduce((sum, [size, times, shift]) => sum + size * (1 + Math.sin((x / width * times + shift) * 2 * Math.PI)) / 2, 1));
    path += `V${height - Math.min(height, up)}H${x + 1}`;
  }
  return `${path}V${height}Z`;
}
