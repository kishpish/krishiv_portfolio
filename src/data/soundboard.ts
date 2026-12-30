// What's on the soundboard: nine things, then nine songs.
//
// To swap a song, change its entry. Only title, artist and year are needed:
//
//   { title: 'Centerfield', artist: 'John Fogerty', year: 1985 },
//
// Its clip is looked up on iTunes. To put a picture on the card, save one in
// public/media/cards and add `photo: { file: 'centerfield.webp' }`.
import type { SoundName } from '../lib/sounds';

export interface Photo {
  /** in public/media/cards */
  file: string;
  /** Who took it, what they called it and where they posted it, for the credits
      at the bottom of the page. Leave these out for your own pictures. */
  by?: string;
  title?: string;
  link?: string;
}

export interface Thing {
  title: string;
  /** the words under the picture */
  line: string;
  /** which sound in src/lib/sounds.ts */
  sound: SoundName;
  /** what the sound is, for people using a screen reader */
  heard: string;
  /** top of the card, bottom, title, and the line */
  colors: [string, string, string, string];
  photo: Photo;
}

export interface Song {
  title: string;
  artist: string;
  year: number;
  /** a layout in src/components/cards; without one it gets the plain card */
  card?: string;
  photo?: Photo;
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

const FLICKR = 'https://www.flickr.com/photos/';

export const things: Thing[] = [
  {
    title: 'Rookie',
    line: 'Pitcher',
    sound: 'pop',
    heard: 'ball hits glove',
    colors: ['#2f73b8', '#f0b429', '#ffe9a8', '#1d1a16'],
    photo: { file: 'rookie.webp' },
  },
  {
    title: 'Redbird',
    line: 'Edwardsville',
    sound: 'cardinal',
    heard: 'a cardinal singing',
    colors: ['#f2c230', '#b8282b', '#f0493f', '#fff8e6'],
    photo: { file: 'redbird.webp', title: 'cardinal', by: 'Dawn Huczek', link: `${FLICKR}31064702@N05/6027046409/` },
  },
  {
    title: '245',
    line: 'Bench press',
    sound: 'plates',
    heard: 'plates clank',
    colors: ['#7a4aa0', '#f08aa8', '#ffd23f', '#1d1a16'],
    photo: { file: 'bench.webp', title: 'Weightlifting', by: 'Usodesita', link: `${FLICKR}tamaranai/6657818369` },
  },
  {
    title: 'Pickup',
    line: 'The local rec',
    sound: 'swish',
    heard: 'swish, then the ball bouncing',
    colors: ['#e4702b', '#4f3527', '#fff0c9', '#fff8e6'],
    photo: { file: 'pickup.webp', title: 'Basketball', by: 'Sha Star', link: `${FLICKR}13273047@N07/6673317739` },
  },
  {
    title: '2K',
    line: 'LeBron main',
    sound: 'release',
    heard: 'green release',
    colors: ['#1f8f63', '#f1c93b', '#fff8e6', '#1d1a16'],
    photo: { file: 'twok.webp', title: 'LeBron James', by: 'Steve Jurvetson', link: `${FLICKR}jurvetson/8388085381` },
  },
  {
    title: 'VEX',
    line: 'Worlds, twice',
    sound: 'motor',
    heard: 'a motor spins up',
    colors: ['#d23c32', '#2b3a67', '#fff8e6', '#fff8e6'],
    photo: { file: 'vex.webp', title: 'VEX Robotics Competition', by: 'Bytemarks', link: `${FLICKR}bytemarks/3090799704` },
  },
  {
    title: 'Debate',
    line: 'Public forum',
    sound: 'timer',
    heard: 'timer beeps',
    colors: ['#3fa9b5', '#c9336b', '#fff36b', '#fff8e6'],
    photo: { file: 'debate.webp', title: 'Stopwatch', by: 'William Warby', link: `${FLICKR}wwarby/3296379139` },
  },
  {
    title: 'Biotech',
    line: 'Club founder',
    sound: 'pipette',
    heard: 'pipette clicks, drop lands',
    colors: ['#8fbf4a', '#24539c', '#fff8e6', '#fff8e6'],
    photo: { file: 'biotech.webp', title: 'PipetteTip', by: 'Conor Lawless', link: `${FLICKR}conchur/6484420123` },
  },
  {
    title: 'Heart',
    line: 'MRI to model',
    sound: 'heartbeat',
    heard: 'a heartbeat',
    colors: ['#26366f', '#cb3036', '#ff8f8a', '#fff8e6'],
    photo: { file: 'heart.webp' },
  },
];

const APPLE = 'https://music.apple.com/us/album/';
const CLIPS = 'https://audio-ssl.itunes.apple.com/itunes-assets/';

export const songs: Song[] = [
  {
    title: 'Take Me Out to the Ball Game',
    artist: 'Jack Norworth and Albert Von Tilzer',
    year: 1908,
    card: 'BallGame',
    photo: { file: 'ball-game.webp', title: 'vintage baseball-2661-Edit', by: 'digboston', link: `${FLICKR}weeklydig/9043931158` },
    organ: true,
  },
  {
    title: 'Deep in the Heart of Texas',
    artist: 'Gene Autry',
    year: 1942,
    card: 'HeartOfTexas',
    photo: {
      file: 'heart-of-texas.webp',
      title: 'Sing it with me: "The stars at night shine big and bright... Deep in the heart of Texas!"',
      by: 'Samson Loo',
      link: `${FLICKR}sql_samson/5056537921`,
    },
    apple: `${APPLE}deep-in-the-heart-of-texas/192769429?i=192772436`,
    clip: `${CLIPS}AudioPreview221/v4/ce/da/7a/ceda7a8c-9be8-76ad-2987-67a28924f725/mzaf_11587909657348610525.plus.aac.p.m4a`,
  },
  {
    title: 'Johnny B. Goode',
    artist: 'Chuck Berry',
    year: 1958,
    card: 'JohnnyBGoode',
    photo: { file: 'johnny-b-goode.webp', title: 'Chuck Berry', by: 'mcdlttx', link: `${FLICKR}mcdlttx/3189706908` },
    apple: `${APPLE}johnny-b-goode/1425230909?i=1425230917`,
    clip: `${CLIPS}AudioPreview211/v4/e5/e3/7d/e5e37d79-825b-5412-c7d3-17e0c0858e97/mzaf_2407643628638675650.plus.aac.p.m4a`,
    spotify: '2QfiRTz5Yc8DdShCxG1tB2',
  },
  {
    title: 'Hells Bells',
    artist: 'AC/DC',
    year: 1980,
    card: 'HellsBells',
    photo: { file: 'hells-bells.webp', title: 'AC/DC Stade de France', by: 'Andrey Damo', link: `${FLICKR}andreydamo/18393767589` },
    spotify: '69QHm3pustz01CJRwdo20z',
  },
  {
    title: 'In the Air Tonight',
    artist: 'Phil Collins',
    year: 1981,
    card: 'InTheAir',
    photo: { file: 'in-the-air.webp', title: 'drum set', by: 'Hitchster', link: `${FLICKR}hitchster/14283287613` },
    spotify: '7Dbg5O9nNWu6SWxDjJ9qoq',
  },
  {
    title: 'Yoshimi Battles the Pink Robots, Pt. 1',
    artist: 'The Flaming Lips',
    year: 2002,
    card: 'Yoshimi',
    photo: { file: 'yoshimi.webp', title: 'Wayne Coyne', by: 'Curtis Fockele', link: `${FLICKR}cfockele/7362502506` },
    spotify: '0ccCwNzXvr1Yoz91vKz31Z',
  },
  {
    title: 'Your Hand in Mine',
    artist: 'Explosions in the Sky',
    year: 2003,
    card: 'HandInMine',
    photo: { file: 'hand-in-mine.webp', title: 'Explosions In The Sky @ Webster Hall', by: 'Tammy Lo', link: `${FLICKR}tammylo/429918095` },
    apple: `${APPLE}your-hand-in-mine/318951781?i=318951791`,
    clip: `${CLIPS}AudioPreview211/v4/60/2c/3b/602c3bf0-3af7-83d8-6143-a58f97bc0ab7/mzaf_11439595106264992892.plus.aac.p.m4a`,
    spotify: '5NdxiycRi3nP2v7RJoAJIT',
  },
  {
    title: 'Colors',
    artist: 'Black Pumas',
    year: 2019,
    card: 'Colors',
    photo: { file: 'colors.webp', title: 'congress ave. austin.', by: 'Dennis Yang', link: `${FLICKR}dennis/5784437` },
    apple: `${APPLE}colors/1459935143?i=1459935484`,
    clip: `${CLIPS}AudioPreview211/v4/02/7c/f7/027cf730-de9d-cee0-7434-13649f4f7c2c/mzaf_7335463530370623613.plus.aac.p.m4a`,
    spotify: '6d4FWjx72iuRWzn1HwywLK',
  },
  {
    title: 'Texas Sun',
    artist: 'Khruangbin and Leon Bridges',
    year: 2020,
    card: 'TexasSun',
    photo: { file: 'texas-sun.webp', title: 'The dark of morning light!', by: 'Rob "Berto" Bennett', link: `${FLICKR}bobtheberto/15675088211` },
    apple: `${APPLE}texas-sun/1485581308?i=1485581309`,
    clip: `${CLIPS}AudioPreview221/v4/64/0d/bc/640dbc64-93ac-1322-20bf-0c929bfcadb6/mzaf_10048206250487462970.plus.aac.p.m4a`,
    spotify: '24ntSW3QVJzR79lHAAOTaY',
  },
];
