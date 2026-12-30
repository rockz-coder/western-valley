/** The pictures of the website: file in scripts/website/pictures → text for Google and screen readers. */
export const PHOTOS: Record<string, string> = {
  // the real master plan as a 3D town
  'town-town.webp':
    '3D model of the town: homes, canals and the commercial circle between green fields',
  'town-plan.webp': '3D model of the whole town from above, made from the master plan',
  'town-road.webp': '3D model: straight roads with trees between free plots and first houses',
  'town-corner.webp': '3D model: corner plots with houses, seen from close by',
  'town-bridge.webp': '3D model: a red arch bridge over the Turag with a sailing boat',
  'town-riverside.webp': '3D model: homes and gardens along the bend of the Turag',
  'town-circle.webp': '3D model: rings of offices and shops around the commercial circle',
  'town-lake.webp': '3D model: duplex homes between the lake and the open fields',
  'town-canal.webp': '3D model: a canal running through the residential blocks',
  'town-island.webp': '3D model: schools in a wide green area beside the canal',
  'town-civic.webp': '3D model: school buildings and playing fields at the water',
  'town-school.webp': '3D model: a mosque in a park beside the commercial circle',
  'town-evening.webp': '3D model of the town in the evening with its lights on',
  // photos from the site
  'site-sunset.jpg': 'Sand being pumped onto the land of Dhaka Western Valley at sunset',
  'site-pour-field.jpg': 'River sand pouring from a blue pipe, green rice fields behind it',
  'site-pour-hill.jpg': 'Dark river sand falling from a pipe onto a white sand hill',
  'site-pipe-field.jpg': 'River sand pouring from a pipe beside green rice fields at the site',
  'site-sand-wall.jpg': 'Sand pouring down a high wall of fresh sand',
  'site-sand-wall-far.jpg': 'Water spreading below a wall of fresh sand',
  'site-pipe-walk.jpg': 'Two people check the sand pipe at the edge of the fields',
  'site-evening-pipe.jpg': 'Two people on the long sand pipe in the evening light',
  'site-visitors.jpg': 'Three visitors stand on the raised sand of the site',
  'site-long-pipe.jpg': 'The long pipe line over the wet sand at sunset',
  'site-team.jpg': 'Four people on the wide raised land under a blue sky',
  'site-way-in.jpg': 'A sand road into the raised land',
  'site-pipe-people.jpg': 'People watch the sand and water coming out of the pipe',
  'site-evening-check.jpg': 'Checking the pipe on its bamboo stands before sunset',
  'site-road-wide.jpg': 'The wide sand road at the entrance, trees and a building behind it',
  'site-evening-road.jpg': 'Evening sun over the wide sand road of the site',
  'site-raised.jpg': 'Wide raised land with marking poles',
  'site-raised-wide.jpg': 'Raised land up to the horizon, two people far away',
  'site-bamboo.jpg': 'A long pipe on bamboo stands, water running over the sand',
  'site-pipe-mouth.jpg': 'The red mouth of the sand pipe from above',
  'site-green-edge.jpg': 'Sand filling next to the fields',
  // drawings and papers
  'master-plan.jpg': 'Master plan of Dhaka Western Valley with all plots, roads, canals and parks',
  'paper-bridge-letter.jpg': 'Letter of RAJUK to LGED about the bridge over the Turag at Kaundia',
  'bridge.jpg': 'Design picture of the red arch bridge over the Turag',
  'idea-street.jpg': 'Idea picture: streets with trees, houses and free plots',
  'daud-ibrahim.jpg': 'Md. Daud Ibrahim, Director, in front of the master plan',
}
/** photo['town-town'], photo['site-sunset'] … */
export const keyOf = (file: string) =>
  file
    .split('/')
    .pop()!
    .replace(/\.\w+$/, '')
