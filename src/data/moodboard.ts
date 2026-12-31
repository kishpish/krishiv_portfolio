// What's on the moodboard, in order: down the first column, then the next.
//
// A song only needs a title and an artist. Its clip is looked up on iTunes.
//
//   { kind: 'song', title: 'Passionfruit', artist: 'Drake' },
//
// A photo is a file in src/assets/moodboard, and what's in it, for anyone who
// can't see it.
//
//   { kind: 'photo', file: 'hoop.jpg', alt: 'The shadow of a hoop' },
export interface Song {
  kind: 'song';
  title: string;
  artist: string;
  /** Apple Music page, and Apple's 30-second preview of the song */
  apple?: string;
  clip?: string;
  /** Spotify track id */
  spotify?: string;
}

export interface Photo {
  kind: 'photo';
  file: string;
  alt: string;
  /** Who took it, what they called it and where they posted it, for the credits
      at the bottom of the page. Leave these out for your own pictures. */
  by?: string;
  title?: string;
  link?: string;
}

export interface Words {
  kind: 'team' | 'game';
  title: string;
  line?: string;
}

export type Box = Song | Photo | Words;

const FLICKR = 'https://www.flickr.com/photos/';
const APPLE = 'https://music.apple.com/us/album/';
const CLIPS = 'https://audio-ssl.itunes.apple.com/itunes-assets/';

export const board: Box[] = [
  { kind: 'song', title: 'Passionfruit', artist: 'Drake' },
  {
    kind: 'photo',
    file: 'drake.jpg',
    alt: "A stage light on a performer with both arms up at the microphone, at Drake's Club Paradise show in Austin in 2012",
    title: 'P1000386',
    by: 'igby0315',
    link: `${FLICKR}71581468@N04/6792948582/`,
  },
  { kind: 'song', title: 'Headlines', artist: 'Drake' },
  { kind: 'team', title: 'St. Louis Cardinals' },
  {
    kind: 'photo',
    file: 'champions.jpg',
    alt: 'Confetti and fireworks over Busch Stadium after the Cardinals won the 2011 World Series',
    title: 'Cardinals World Series Champions!!',
    by: 'Paul Sableman',
    link: `${FLICKR}pasa/6313703845`,
  },
  { kind: 'song', title: 'Centerfield', artist: 'John Fogerty' },
  {
    kind: 'photo',
    file: 'pitcher.jpg',
    alt: 'A Cardinals pitcher in the middle of his delivery',
    title: 'Cardinals vs. Mets: 5/18/2015',
    by: 'Arturo Pardavila III',
    link: `${FLICKR}apardavila/17656004858`,
  },
  { kind: 'song', title: "Hold On, We're Going Home", artist: 'Drake' },
  {
    kind: 'photo',
    file: 'hoop.jpg',
    alt: 'The shadow of a basketball hoop on concrete, with a ball lying where the net would be',
    title: 'Basketball',
    by: 'Sha Star',
    link: `${FLICKR}13273047@N07/6673317739`,
  },
  { kind: 'game', title: 'NBA 2K', line: 'LeBron main' },
  {
    kind: 'photo',
    file: 'witnesses.jpg',
    alt: 'The LeBron James banner in downtown Cleveland at dusk. It says We Are All Witnesses.',
    title: 'Lebron James with halo',
    by: 'Craig Hatfield',
    link: `${FLICKR}craighatfield/65840469`,
  },
  {
    kind: 'song',
    title: 'Johnny B. Goode',
    artist: 'Chuck Berry',
    apple: `${APPLE}johnny-b-goode/1425230909?i=1425230917`,
    clip: `${CLIPS}AudioPreview211/v4/e5/e3/7d/e5e37d79-825b-5412-c7d3-17e0c0858e97/mzaf_2407643628638675650.plus.aac.p.m4a`,
    spotify: '2QfiRTz5Yc8DdShCxG1tB2',
  },
  { kind: 'song', title: 'Hells Bells', artist: 'AC/DC', spotify: '69QHm3pustz01CJRwdo20z' },
  { kind: 'song', title: "God's Plan", artist: 'Drake' },
  { kind: 'song', title: 'In the Air Tonight', artist: 'Phil Collins', spotify: '7Dbg5O9nNWu6SWxDjJ9qoq' },
  {
    kind: 'photo',
    file: 'bubble.jpg',
    alt: 'Wayne Coyne of The Flaming Lips standing on the crowd in a clear plastic ball at sunset',
    title: 'Wayne Coyne',
    by: 'Curtis Fockele',
    link: `${FLICKR}cfockele/7362502506`,
  },
  {
    kind: 'song',
    title: 'Yoshimi Battles the Pink Robots, Pt. 1',
    artist: 'The Flaming Lips',
    spotify: '0ccCwNzXvr1Yoz91vKz31Z',
  },
  {
    kind: 'photo',
    file: 'baseballs.jpg',
    alt: 'A pile of baseballs with old baseball cards tucked between them',
    title: 'Baseballs',
    by: 'Ian Ransley',
    link: `${FLICKR}design-dog/1075402542`,
  },
  {
    kind: 'song',
    title: 'Colors',
    artist: 'Black Pumas',
    apple: `${APPLE}colors/1459935143?i=1459935484`,
    clip: `${CLIPS}AudioPreview211/v4/02/7c/f7/027cf730-de9d-cee0-7434-13649f4f7c2c/mzaf_7335463530370623613.plus.aac.p.m4a`,
    spotify: '6d4FWjx72iuRWzn1HwywLK',
  },
  {
    kind: 'photo',
    file: 'congress.jpg',
    alt: 'Congress Avenue in Austin in the evening, with the Capitol at the end of it',
    title: 'congress ave. austin.',
    by: 'Dennis Yang',
    link: `${FLICKR}dennis/5784437`,
  },
  {
    kind: 'song',
    title: 'Deep in the Heart of Texas',
    artist: 'Gene Autry',
    apple: `${APPLE}deep-in-the-heart-of-texas/192769429?i=192772436`,
    clip: `${CLIPS}AudioPreview221/v4/ce/da/7a/ceda7a8c-9be8-76ad-2987-67a28924f725/mzaf_11587909657348610525.plus.aac.p.m4a`,
  },
  {
    kind: 'song',
    title: 'Your Hand in Mine',
    artist: 'Explosions in the Sky',
    apple: `${APPLE}your-hand-in-mine/318951781?i=318951791`,
    clip: `${CLIPS}AudioPreview211/v4/60/2c/3b/602c3bf0-3af7-83d8-6143-a58f97bc0ab7/mzaf_11439595106264992892.plus.aac.p.m4a`,
    spotify: '5NdxiycRi3nP2v7RJoAJIT',
  },
  {
    kind: 'song',
    title: 'Texas Sun',
    artist: 'Khruangbin and Leon Bridges',
    apple: `${APPLE}texas-sun/1485581308?i=1485581309`,
    clip: `${CLIPS}AudioPreview221/v4/64/0d/bc/640dbc64-93ac-1322-20bf-0c929bfcadb6/mzaf_10048206250487462970.plus.aac.p.m4a`,
    spotify: '24ntSW3QVJzR79lHAAOTaY',
  },
];
