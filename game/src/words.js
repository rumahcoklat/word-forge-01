// Word Forge — the word list. Every entry is one real compound word, split into
// its two halves, with a one-line clue for the hint button. The twist lives here:
// many halves fit TWO words (FIRE goes with FLY and WORK, SUN with FLOWER and
// SHINE, BALL with FOOT and BASKET), so forging one word can strand another
// half — the player has to choose which partner to spend a half on.
//
// All words are common English compounds, written from general knowledge; no
// word list, dictionary or level set was copied from any existing game.
export const COMPOUNDS = [
  { word: 'SUNFLOWER', a: 'SUN', b: 'FLOWER', clue: 'a tall yellow flower that turns to face the sun' },
  { word: 'SUNSHINE', a: 'SUN', b: 'SHINE', clue: 'bright light from the sun on a clear day' },
  { word: 'SUNSET', a: 'SUN', b: 'SET', clue: 'the sun going down at the end of the day' },
  { word: 'SUNRISE', a: 'SUN', b: 'RISE', clue: 'the sun coming up at the start of the day' },
  { word: 'SUNGLASSES', a: 'SUN', b: 'GLASSES', clue: 'dark lenses you wear on a bright day' },
  { word: 'SUNLIGHT', a: 'SUN', b: 'LIGHT', clue: 'the light that comes from the sun' },
  { word: 'BUTTERFLY', a: 'BUTTER', b: 'FLY', clue: 'a colourful insect with wide wings' },
  { word: 'BUTTERCUP', a: 'BUTTER', b: 'CUP', clue: 'a small yellow wildflower' },
  { word: 'DRAGONFLY', a: 'DRAGON', b: 'FLY', clue: 'a long thin insect that hovers over ponds' },
  { word: 'FIREFLY', a: 'FIRE', b: 'FLY', clue: 'a beetle that glows in the dark' },
  { word: 'FIREWORK', a: 'FIRE', b: 'WORK', clue: 'it bursts into coloured sparks in the night sky' },
  { word: 'FIREPLACE', a: 'FIRE', b: 'PLACE', clue: 'where a fire burns inside a house' },
  { word: 'FIREMAN', a: 'FIRE', b: 'MAN', clue: 'someone who puts out fires' },
  { word: 'RAINBOW', a: 'RAIN', b: 'BOW', clue: 'colours arched across the sky after rain' },
  { word: 'RAINCOAT', a: 'RAIN', b: 'COAT', clue: 'a waterproof coat for wet weather' },
  { word: 'RAINFALL', a: 'RAIN', b: 'FALL', clue: 'how much rain comes down' },
  { word: 'WATERFALL', a: 'WATER', b: 'FALL', clue: 'a river dropping over a cliff' },
  { word: 'WATERMELON', a: 'WATER', b: 'MELON', clue: 'a huge green fruit, red and juicy inside' },
  { word: 'MOONLIGHT', a: 'MOON', b: 'LIGHT', clue: 'the soft light of the moon at night' },
  { word: 'MOONBEAM', a: 'MOON', b: 'BEAM', clue: 'a single ray of moonlight' },
  { word: 'HONEYMOON', a: 'HONEY', b: 'MOON', clue: 'a holiday taken by newlyweds' },
  { word: 'DAYLIGHT', a: 'DAY', b: 'LIGHT', clue: 'the light of day, as opposed to night' },
  { word: 'DAYDREAM', a: 'DAY', b: 'DREAM', clue: 'dreaming while you are awake' },
  { word: 'NIGHTLIGHT', a: 'NIGHT', b: 'LIGHT', clue: 'a small lamp left on for a child at night' },
  { word: 'STARFISH', a: 'STAR', b: 'FISH', clue: 'a five-armed creature on the sea floor' },
  { word: 'STARLIGHT', a: 'STAR', b: 'LIGHT', clue: 'the faint light of distant stars' },
  { word: 'CATFISH', a: 'CAT', b: 'FISH', clue: 'a fish with whiskers like a cat' },
  { word: 'SEASHELL', a: 'SEA', b: 'SHELL', clue: 'a hard case a sea creature lived in' },
  { word: 'SEAHORSE', a: 'SEA', b: 'HORSE', clue: 'a tiny upright fish with a curled tail' },
  { word: 'SEASIDE', a: 'SEA', b: 'SIDE', clue: 'the land right by the sea' },
  { word: 'SNOWMAN', a: 'SNOW', b: 'MAN', clue: 'a figure built from rolled snow' },
  { word: 'SNOWBALL', a: 'SNOW', b: 'BALL', clue: 'snow packed round, made for throwing' },
  { word: 'SNOWFLAKE', a: 'SNOW', b: 'FLAKE', clue: 'one tiny crystal of snow' },
  { word: 'POPCORN', a: 'POP', b: 'CORN', clue: 'puffed corn you eat at the cinema' },
  { word: 'CUPCAKE', a: 'CUP', b: 'CAKE', clue: 'a tiny cake baked in a cup' },
  { word: 'PANCAKE', a: 'PAN', b: 'CAKE', clue: 'a flat cake fried in a pan' },
  { word: 'FOOTBALL', a: 'FOOT', b: 'BALL', clue: 'a game kicked around a field' },
  { word: 'BASKETBALL', a: 'BASKET', b: 'BALL', clue: 'a game shot through a hoop' },
  { word: 'BASEBALL', a: 'BASE', b: 'BALL', clue: 'a game of bats, bases and home runs' },
  { word: 'EYEBALL', a: 'EYE', b: 'BALL', clue: 'the round part of your eye' },
  { word: 'FOOTPRINT', a: 'FOOT', b: 'PRINT', clue: 'the mark a foot leaves behind' },
  { word: 'BOOKCASE', a: 'BOOK', b: 'CASE', clue: 'a shelf that holds books' },
  { word: 'SUITCASE', a: 'SUIT', b: 'CASE', clue: 'a case you pack clothes in for a trip' },
  { word: 'KEYBOARD', a: 'KEY', b: 'BOARD', clue: 'the keys you type on' },
  { word: 'BLACKBOARD', a: 'BLACK', b: 'BOARD', clue: 'a dark board a teacher writes on' },
  { word: 'SKATEBOARD', a: 'SKATE', b: 'BOARD', clue: 'a board with four wheels to ride on' },
  { word: 'NOTEBOOK', a: 'NOTE', b: 'BOOK', clue: 'a book of blank pages for notes' },
  { word: 'STRAWBERRY', a: 'STRAW', b: 'BERRY', clue: 'a red heart-shaped fruit' },
  { word: 'BLUEBERRY', a: 'BLUE', b: 'BERRY', clue: 'a small round blue fruit' },
  { word: 'BLACKBERRY', a: 'BLACK', b: 'BERRY', clue: 'a dark fruit that grows on brambles' },
  { word: 'BLUEBIRD', a: 'BLUE', b: 'BIRD', clue: 'a small bird with a blue back' },
  { word: 'BLACKBIRD', a: 'BLACK', b: 'BIRD', clue: 'a bird that sings at dawn' },
  { word: 'LADYBUG', a: 'LADY', b: 'BUG', clue: 'a tiny red beetle with black spots' },
  { word: 'GRASSHOPPER', a: 'GRASS', b: 'HOPPER', clue: 'an insect that leaps through grass' },
  { word: 'SANDCASTLE', a: 'SAND', b: 'CASTLE', clue: 'a castle built on the beach' },
  { word: 'TOOTHBRUSH', a: 'TOOTH', b: 'BRUSH', clue: 'what you clean your teeth with' },
  { word: 'TOOTHPASTE', a: 'TOOTH', b: 'PASTE', clue: 'what you squeeze onto the brush' },
  { word: 'HAIRBRUSH', a: 'HAIR', b: 'BRUSH', clue: 'what you brush your hair with' },
  { word: 'HAIRCUT', a: 'HAIR', b: 'CUT', clue: 'when your hair gets shorter at the barber' },
  { word: 'BACKPACK', a: 'BACK', b: 'PACK', clue: 'a bag you carry on your back' },
  { word: 'BACKGROUND', a: 'BACK', b: 'GROUND', clue: 'the part of a picture behind the subject' },
  { word: 'PLAYGROUND', a: 'PLAY', b: 'GROUND', clue: 'where children play outside school' },
  { word: 'HOMEWORK', a: 'HOME', b: 'WORK', clue: 'school work you do at home' },
  { word: 'SKYSCRAPER', a: 'SKY', b: 'SCRAPER', clue: 'a building so tall it seems to scrape the sky' },
  { word: 'THUNDERSTORM', a: 'THUNDER', b: 'STORM', clue: 'a storm with lightning and loud thunder' },
  { word: 'EARTHQUAKE', a: 'EARTH', b: 'QUAKE', clue: 'when the ground shakes' },
  { word: 'DOORBELL', a: 'DOOR', b: 'BELL', clue: 'the button you ring to say you are at the door' },
  { word: 'EARRING', a: 'EAR', b: 'RING', clue: 'jewellery worn on the ear' },
  { word: 'TEACUP', a: 'TEA', b: 'CUP', clue: 'a small cup for tea' },
  { word: 'MAILBOX', a: 'MAIL', b: 'BOX', clue: 'a box letters are delivered to' },
  { word: 'TOOLBOX', a: 'TOOL', b: 'BOX', clue: 'a box that holds tools' },
  { word: 'JELLYFISH', a: 'JELLY', b: 'FISH', clue: 'a soft sea creature that stings' },
  { word: 'GOLDFISH', a: 'GOLD', b: 'FISH', clue: 'a small orange fish kept in a bowl' },
  { word: 'RAINBOWTROUT', a: 'RAINBOW', b: 'TROUT', clue: 'a fish named for its coloured stripe' },
];

/** Every half that appears in the list, for dealing decoys. */
export const ALL_HALVES = [...new Set(COMPOUNDS.flatMap((c) => [c.a, c.b]))];

/** The compound formed by halves `a` and `b` (either order), or null. */
export function findCompound(a, b) {
  for (const c of COMPOUNDS) {
    if ((c.a === a && c.b === b) || (c.a === b && c.b === a)) return c;
  }
  return null;
}

/** All compounds whose two halves are both on the tray (by half text). */
export function forgeableIn(trayHalves) {
  const have = new Set(trayHalves);
  return COMPOUNDS.filter((c) => have.has(c.a) && have.has(c.b) && c.a !== c.b);
}
