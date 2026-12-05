/**
 * Presentation-only coordinates for the six documented Silk Road nodes.
 *
 * These are modern gazetteer points, not archaeological footprints. They are
 * kept outside `public/data` so the published entity records (and their
 * schema/evidence status) are not changed by a homepage visual feature.
 */
export interface EarthPlace {
  readonly entityId: string;
  readonly name: string;
  readonly lat: number;
  readonly lon: number;
  readonly coordinateSource: string;
  readonly coordinateNote: string;
}

export const EARTH_PLACES: readonly EarthPlace[] = [
  {
    entityId: 'place:changan',
    name: 'Chang’an',
    lat: 34.25833,
    lon: 108.92861,
    coordinateSource: 'https://www.geonames.org/1790630/xian.html',
    coordinateNote: 'Modern Xi’an city point (GeoNames 1790630); the Han/Tang capital area is nearby, not an exact archaeological footprint.',
  },
  {
    entityId: 'place:dunhuang',
    name: 'Dunhuang',
    lat: 40.16667,
    lon: 94.68333,
    coordinateSource: 'https://www.geonames.org/1529531/dunhuang.html',
    coordinateNote: 'Modern Dunhuang town point (GeoNames 1529531); the Mogao Caves lie outside the town.',
  },
  {
    entityId: 'place:kashgar',
    name: 'Kashgar',
    lat: 39.46722,
    lon: 75.98667,
    coordinateSource: 'https://www.geonames.org/1280849/kashgar.html',
    coordinateNote: 'Modern Kashgar city point (GeoNames 1280849); a broad oasis-settlement marker, not a precise ancient site.',
  },
  {
    entityId: 'place:samarkand',
    name: 'Samarkand',
    lat: 39.65456,
    lon: 66.96445,
    coordinateSource: 'https://www.geonames.org/1216265/samarkand.html',
    coordinateNote: 'Modern Samarkand city point (GeoNames 1216265); the historical city has multiple archaeological areas.',
  },
  {
    entityId: 'place:merv',
    name: 'Merv',
    lat: 37.66778,
    lon: 62.17306,
    coordinateSource: 'https://www.geonames.org/13590609/merv.html',
    coordinateNote: 'Ancient Merv ruin point (GeoNames 13590609), not the modern city of Mary.',
  },
  {
    entityId: 'place:baghdad',
    name: 'Baghdad',
    lat: 33.34058,
    lon: 44.40088,
    coordinateSource: 'https://www.geonames.org/98182/baghdad.html',
    coordinateNote: 'Modern Baghdad city point (GeoNames 98182); the Abbasid foundation is below the modern urban area.',
  },
];

export function earthPlaceById(entityId: string): EarthPlace | undefined {
  return EARTH_PLACES.find((place) => place.entityId === entityId);
}
