// What's on the soundboard. The page, the checklist under it and the player
// all read from here.
//
// To swap a song, change its entry. Only title, artist, year and note are
// needed: a song with no `art` gets a plain card with its name on it, and one
// with no `clip` is looked up on iTunes when somebody presses it.
//
//   { title: 'Centerfield', artist: 'John Fogerty', year: 1985,
//     note: 'Why this one is here.', colors: ['#2e6f8e', '#f2b632'] },
//
// Drawn cards live in src/components/cards.
import type { SoundName } from '../lib/sounds';

export interface Thing {
  title: string;
  /** which sound in src/lib/sounds.ts */
  sound: SoundName;
  /** what you're hearing, like a subtitle */
  heard: string;
  note: string;
  /** file name in src/components/cards */
  art: string;
}

export interface Song {
  title: string;
  artist: string;
  year: number;
  note: string;
  art?: string;
  /** two colours for the plain card */
  colors?: [string, string];
  /** played from the notes in src/lib/organ.ts instead of a clip */
  organ?: true;
  /** Apple Music page, and Apple's 30-second preview of the song */
  apple?: string;
  clip?: string;
  /** Spotify track id */
  spotify?: string;
}

export const things: Thing[] = [
  {
    title: 'Rookie',
    art: 'Rookie',
    sound: 'pop',
    heard: 'ball hits glove',
    note: "Pitcher, third, short, outfield. I've been playing since I was four.",
  },
  {
    title: 'Redbird',
    art: 'Redbird',
    sound: 'cardinal',
    heard: 'a cardinal singing',
    note: 'I was born about half an hour from St. Louis, so it was always going to be the Cardinals.',
  },
  {
    title: '245',
    art: 'Bench',
    sound: 'plates',
    heard: 'plates clank',
    note: 'My bench. Two plates and a ten on each side.',
  },
  {
    title: 'Pickup',
    art: 'Pickup',
    sound: 'swish',
    heard: 'swish, then the ball bouncing',
    note: "Basketball at the local rec, when I'm not in the gym or on the field.",
  },
  {
    title: '2K',
    art: 'TwoK',
    sound: 'release',
    heard: 'green release',
    note: 'LeBron is my main.',
  },
  {
    title: 'VEX',
    art: 'Vex',
    sound: 'motor',
    heard: 'a motor spins up',
    note: 'I qualified for Worlds twice and got as high as 14th in the world. Now I coach a middle school team.',
  },
  {
    title: 'Debate',
    art: 'Debate',
    sound: 'timer',
    heard: 'timer beeps',
    note: 'Public Forum captain. You get four minutes for the first speech, and then this goes off.',
  },
  {
    title: 'Biotech',
    art: 'Biotech',
    sound: 'pipette',
    heard: 'pipette clicks, drop lands',
    note: 'I started the biotech club at my school. We do DNA extraction, tissue culture and genetic engineering in weekly labs.',
  },
  {
    title: 'Heart',
    art: 'Heart',
    sound: 'heartbeat',
    heard: 'a heartbeat',
    note: "One patient's heart from my hydrogel project. Blue is healthy muscle, red is scar, and the gel goes in the green and yellow in between.",
  },
];

const APPLE = 'https://music.apple.com/us/album/';
const CLIPS = 'https://audio-ssl.itunes.apple.com/itunes-assets/';

export const songs: Song[] = [
  {
    title: 'Take Me Out to the Ball Game',
    artist: 'Jack Norworth and Albert Von Tilzer',
    year: 1908,
    art: 'BallGame',
    organ: true,
    note: 'Neither of the two guys who wrote it had ever been to a ball game. Your browser plays this one itself, on an organ.',
  },
  {
    title: 'Deep in the Heart of Texas',
    artist: 'Gene Autry',
    year: 1942,
    art: 'HeartOfTexas',
    note: 'The BBC banned it during working hours that year, worried that factory workers would put down their tools to clap.',
    apple: `${APPLE}deep-in-the-heart-of-texas/192769429?i=192772436`,
    clip: `${CLIPS}AudioPreview221/v4/ce/da/7a/ceda7a8c-9be8-76ad-2987-67a28924f725/mzaf_11587909657348610525.plus.aac.p.m4a`,
  },
  {
    title: 'Johnny B. Goode',
    artist: 'Chuck Berry',
    year: 1958,
    art: 'JohnnyBGoode',
    note: "It's on the records NASA put on both Voyager probes, which are in interstellar space now.",
    apple: `${APPLE}johnny-b-goode/1425230909?i=1425230917`,
    clip: `${CLIPS}AudioPreview211/v4/e5/e3/7d/e5e37d79-825b-5412-c7d3-17e0c0858e97/mzaf_2407643628638675650.plus.aac.p.m4a`,
    spotify: '2QfiRTz5Yc8DdShCxG1tB2',
  },
  {
    title: 'Hells Bells',
    artist: 'AC/DC',
    year: 1980,
    art: 'HellsBells',
    note: "Ryan Helsley used to come in from the Cardinals' bullpen to this with the stadium lights off.",
    spotify: '69QHm3pustz01CJRwdo20z',
  },
  {
    title: 'In the Air Tonight',
    artist: 'Phil Collins',
    year: 1981,
    art: 'InTheAir',
    note: 'LeBron put this on the NBA 2K14 soundtrack.',
    spotify: '7Dbg5O9nNWu6SWxDjJ9qoq',
  },
  {
    title: 'Yoshimi Battles the Pink Robots, Pt. 1',
    artist: 'The Flaming Lips',
    year: 2002,
    art: 'Yoshimi',
    note: 'A whole song about fighting robots. Yoshimi is a real person, the drummer in Boredoms, and she plays on the album.',
    spotify: '0ccCwNzXvr1Yoz91vKz31Z',
  },
  {
    title: 'Your Hand in Mine',
    artist: 'Explosions in the Sky',
    year: 2003,
    art: 'HandInMine',
    note: 'Austin band. It ended up in the Friday Night Lights movie.',
    apple: `${APPLE}your-hand-in-mine/318951781?i=318951791`,
    clip: `${CLIPS}AudioPreview211/v4/60/2c/3b/602c3bf0-3af7-83d8-6143-a58f97bc0ab7/mzaf_11439595106264992892.plus.aac.p.m4a`,
    spotify: '5NdxiycRi3nP2v7RJoAJIT',
  },
  {
    title: 'Colors',
    artist: 'Black Pumas',
    year: 2019,
    art: 'Colors',
    note: 'Eric Burton used to busk with it before the band. His spot in Austin was Sixth and Congress.',
    apple: `${APPLE}colors/1459935143?i=1459935484`,
    clip: `${CLIPS}AudioPreview211/v4/02/7c/f7/027cf730-de9d-cee0-7434-13649f4f7c2c/mzaf_7335463530370623613.plus.aac.p.m4a`,
    spotify: '6d4FWjx72iuRWzn1HwywLK',
  },
  {
    title: 'Texas Sun',
    artist: 'Khruangbin and Leon Bridges',
    year: 2020,
    art: 'TexasSun',
    note: 'Khruangbin is from Houston and Leon Bridges is from Fort Worth. Put this on for the drive between them.',
    apple: `${APPLE}texas-sun/1485581308?i=1485581309`,
    clip: `${CLIPS}AudioPreview221/v4/64/0d/bc/640dbc64-93ac-1322-20bf-0c929bfcadb6/mzaf_10048206250487462970.plus.aac.p.m4a`,
    spotify: '24ntSW3QVJzR79lHAAOTaY',
  },
];
