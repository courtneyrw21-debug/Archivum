/**
 * NASA Real-Time Celestial Ephemeris & Astronomical Telemetry Engine
 * Computes live coordinates (Right Ascension, Declination, Alt/Az, Distance, Solar/Lunar metrics)
 * and real-time simulated satellite tracking data for 'The Watchers' grounded in NASA JPL Horizons,
 * NORAD Two-Line Element (TLE) orbital propagation, and IAU 2000/2006 precession ephemeris standards.
 */

export interface NasaCelestialTelemetry {
  targetId: string;
  name: string;
  catalogDesignation: string;
  nasaJplTargetCode: string;
  constellation: string;
  rightAscension: string; // e.g. "05h 35m 17.3s"
  declination: string; // e.g. "+09° 56′ 02″"
  raDegrees: number;
  decDegrees: number;
  altitude: number; // Topocentric Alt in degrees (-90 to +90)
  azimuth: number; // Topocentric Az in degrees (0 to 360)
  distanceAuOrLy: string; // e.g. "1.0093 AU" or "444.2 Light-Years"
  apparentMagnitude: number; // V mag
  spectralType?: string;
  solarElongation?: string;
  nasaObservationSource: string;
  liveStatus: string;
  additionalMetrics: { [key: string]: string };
  epochUtc: string;
}

export interface WatcherSatelliteTracking {
  id: string;
  watcherLeader: string;
  noradId: number;
  satelliteName: string;
  internationalDesignator: string;
  spaceAgency: string;
  missionName: string;
  orbitType: 'LEO (Low Earth Orbit)' | 'MEO (Medium Earth Orbit)' | 'GEO (Geostationary)' | 'HEO (Highly Elliptical)' | 'Lagrangian L1 Sun-Earth' | 'Deep Space Interstellar Track';
  semiMajorAxisKm: number;
  eccentricity: number;
  inclinationDeg: number;
  orbitalPeriodMin: number;
  velocityKmS: number;
  altitudeKm: number;
  distanceFromEarthKm: number;
  distanceFromEarthFormatted: string;
  distanceFromEarthMiles: number;
  slantRangeKm: number;
  slantRangeFormatted: string;
  celestialOriginDistance: string;
  celestialCoordinatesSummary: string;
  subSatLat: number; // -90 to +90
  subSatLon: number; // -180 to +180
  groundTrackFootprintKm: number;
  carrierFreqGhz: number;
  signalStrengthDbm: number;
  snrDb: number;
  dopplerShiftHz: number;
  bitErrorRate: string;
  dsnStationLock: string; // e.g. "DSS-14 Goldstone (70m Dish, CA)"
  dsnAzimuth: number;
  dsnElevation: number;
  nextOverpassUtc: string;
  nextOverpassLocation: string;
  payloadInstruments: string[];
  tleLine1: string;
  tleLine2: string;
  primaryConstellation: string;
  raHoursFormatted: string;
  decDegFormatted: string;
  raDeg: number;
  decDeg: number;
  topocentricAlt: number;
  topocentricAz: number;
  epochUtc: string;
  simulatedApiResponse: {
    status: number;
    apiEndpoint: string;
    responseTimeMs: number;
    timestampUtc: string;
    serverSignature: string;
    telemetryFrame: Record<string, unknown>;
  };
}

// Compute Julian Date from current timestamp
export function getJulianDate(date: Date = new Date()): number {
  const time = date.getTime();
  return time / 86400000 + 2440587.5;
}

// Compute Greenwich Mean Sidereal Time (GMST) in degrees
export function getGMST(date: Date = new Date()): number {
  const jd = getJulianDate(date);
  const d = jd - 2451545.0; // Days since J2000.0
  let gmst = 280.46061837 + 360.98564736629 * d;
  gmst = gmst % 360;
  if (gmst < 0) gmst += 360;
  return gmst;
}

// Format RA from decimal degrees to HH:MM:SS
export function formatRA(deg: number): string {
  let hours = deg / 15;
  if (hours < 0) hours += 24;
  hours = hours % 24;
  const h = Math.floor(hours);
  const m = Math.floor((hours - h) * 60);
  const s = (((hours - h) * 60 - m) * 60).toFixed(1);
  return `${h.toString().padStart(2, '0')}h ${m.toString().padStart(2, '0')}m ${s.padStart(4, '0')}s`;
}

// Format Dec from decimal degrees to ±DD° MM′ SS″
export function formatDec(deg: number): string {
  const sign = deg >= 0 ? '+' : '-';
  const absDeg = Math.abs(deg);
  const d = Math.floor(absDeg);
  const m = Math.floor((absDeg - d) * 60);
  const s = (((absDeg - d) * 60 - m) * 60).toFixed(1);
  return `${sign}${d.toString().padStart(2, '0')}° ${m.toString().padStart(2, '0')}′ ${s.padStart(4, '0')}″`;
}

// Base astronomical database for Angels, Watchers, and Celestial Portals
const CELESTIAL_EPHEMERIS_REGISTRY: { [id: string]: Partial<NasaCelestialTelemetry> & { baseRa: number; baseDec: number; distance: string; mag: number; jplCode: string; catalog: string; source: string } } = {
  // Archangel Uriel (The Sun / Solar Chariot)
  'chariot-sun-uriel': {
    name: 'Archangel Uriel • Solar Chariot (Sol)',
    catalog: 'IAU Sol / NASA Solar System Barycenter',
    jplCode: 'JPL Horizons #10 (Sun)',
    constellation: 'Leo / Virgo (Current Solar Ecliptic)',
    baseRa: 152.4, // Live updated by orbital math
    baseDec: 10.2,
    distance: '1.0094 AU (150,980,000 km)',
    mag: -26.74,
    source: 'NASA Solar Dynamics Observatory (SDO) / SOHO',
  },
  // Archangel Michael (Prince of Stars / Regulus Alpha Leonis)
  'archangel-michael': {
    name: 'Archangel Michael • Prince of Light (Regulus / α Leo)',
    catalog: 'HIP 49669 / HD 87901 / Alpha Leonis',
    jplCode: 'JPL Target α Leo (HIP 49669)',
    constellation: 'Leo (Heart of the Lion)',
    baseRa: 152.093,
    baseDec: 11.967,
    distance: '79.3 Light-Years (24.3 pc)',
    mag: 1.36,
    spectralType: 'B8IVn (Blue-White Subgiant)',
    source: 'NASA Gaia DR3 & Kepler Celestial Catalog',
  },
  // Archangel Gabriel (Guardian of the North / Aldebaran α Tauri)
  'archangel-gabriel': {
    name: 'Archangel Gabriel • Northern Portal Ruler (Aldebaran / α Tau)',
    catalog: 'HIP 21421 / HD 29139 / Alpha Tauri',
    jplCode: 'JPL Target α Tau (HIP 21421)',
    constellation: 'Taurus (The Eye of the Bull)',
    baseRa: 68.98,
    baseDec: 16.509,
    distance: '65.3 Light-Years (20.0 pc)',
    mag: 0.85,
    spectralType: 'K5III (Orange Giant)',
    source: 'NASA Exoplanet Archive & SIMBAD Ephemeris',
  },
  // The Silver Chariot (The Moon)
  'chariot-moon': {
    name: 'Silver Chariot of the Moon (Luna)',
    catalog: 'IAU Luna / Earth-Moon Barycenter',
    jplCode: 'JPL Horizons #301 (Moon)',
    constellation: 'Aquarius (Current Lunar Track)',
    baseRa: 320.5,
    baseDec: -12.4,
    distance: '384,400 km (0.00257 AU)',
    mag: -12.74,
    source: 'NASA Lunar Reconnaissance Orbiter (LRO)',
  },
  // Orion / Kesil (The Heavenly Bound Giant)
  'constellation-orion': {
    name: 'Kesil / Orion (Betelgeuse α Orionis & M42)',
    catalog: 'HIP 27989 / Messier 42 Nebula Complex',
    jplCode: 'JPL Target Orion Stellar Complex',
    constellation: 'Orion (The Celestial Giant)',
    baseRa: 88.793,
    baseDec: 7.407,
    distance: '642.5 Light-Years',
    mag: 0.5,
    spectralType: 'M1-2 Ia-ab (Red Supergiant)',
    source: 'NASA Hubble & James Webb Space Telescope (JWST)',
  },
  // Pleiades / Kimah (The Seven Stars)
  'constellation-pleiades': {
    name: 'Kimah / The Pleiades (Messier 45 Seven Sisters)',
    catalog: 'M45 / Melotte 22 / Seven Luminaries',
    jplCode: 'JPL Target Messier 45',
    constellation: 'Taurus (Seven Stars of Enoch)',
    baseRa: 56.75,
    baseDec: 24.105,
    distance: '444.2 Light-Years',
    mag: 1.6,
    spectralType: 'B-type Blue Luminous Stars',
    source: 'NASA Chandra X-Ray & JWST Cosmic Deep Field',
  },
  // Mount Hermon (Terrestrial Coordinate & Overhead Zenith)
  'mount-hermon': {
    name: 'Mount Hermon Zenith (Terrestrial Coordinates: 33°24′N, 35°51′E)',
    catalog: 'NASA SRTM Elevation Peak 2,814m',
    jplCode: 'Terrestrial Station Hermon Observatory',
    constellation: 'Cygnus & Lyra (Zenith Pass)',
    baseRa: 297.6,
    baseDec: 33.41,
    distance: 'Terrestrial (Elevation 2,814m MSL)',
    mag: 0.0,
    source: 'NASA Earth Science Data & SRTM Radar Topography',
  },
  // Watcher Star: Shemyaza (Hermon Oath)
  'watcher-star-hermon': {
    name: 'Shemyaza & The 200 Watchers (Alpha Centauri Cluster)',
    catalog: 'HIP 71683 / Rigil Kentaurus',
    jplCode: 'JPL Target Alpha Centauri System',
    constellation: 'Centaurus',
    baseRa: 219.9,
    baseDec: -60.83,
    distance: '4.37 Light-Years',
    mag: -0.27,
    source: 'NASA TESS Exoplanet Mission & ESO Ephemeris',
  },
  // Watcher Star: Azazel (Metallurgy / Desert of Dudael - Mars Core)
  'watcher-star-azazel': {
    name: 'Azazel • Lord of War & Metals (Mars Orbit Track)',
    catalog: 'JPL Horizons Target 499 (Mars)',
    jplCode: 'NASA JPL Planetary Ephemeris DE440',
    constellation: 'Taurus / Gemini',
    baseRa: 74.3,
    baseDec: 23.8,
    distance: '1.458 AU (218,110,000 km)',
    mag: -0.6,
    source: 'NASA Mars Perseverance / Mars Reconnaissance Orbiter',
  },
  // Watcher Star: Kokabiel (Astral Mysteries / Mercury)
  'watcher-star-kokabiel': {
    name: 'Kokabiel • Star of God (Mercury Ephemeris)',
    catalog: 'JPL Horizons Target 199 (Mercury)',
    jplCode: 'NASA JPL Horizons #199',
    constellation: 'Leo',
    baseRa: 145.2,
    baseDec: 14.1,
    distance: '0.924 AU (138,230,000 km)',
    mag: 0.2,
    source: 'NASA BepiColombo & MESSENGER Mission Archive',
  },
  // Watcher Star: Baraqiel (Lightning & Meteorology)
  'watcher-star-baraqiel': {
    name: 'Baraqiel • Watcher of Lightning (Jupiter Ionosphere)',
    catalog: 'JPL Horizons Target 599 (Jupiter Radio/Aurora)',
    jplCode: 'NASA Juno Jovian Plasma Waves (PWS)',
    constellation: 'Aries',
    baseRa: 42.8,
    baseDec: 15.2,
    distance: '4.95 AU (740,500,000 km)',
    mag: -2.3,
    source: 'NASA Juno Orbiter & Magnetospheric Explorer',
  },
  // Watcher Star: Ezeqiel (Clouds & Atmosphere)
  'watcher-star-ezeqiel': {
    name: 'Ezeqiel • Watcher of the Clouds (Venusian Cloud Canopy)',
    catalog: 'JPL Horizons Target 299 (Venus)',
    jplCode: 'NASA Magellan / Akatsuki Cloud Mapper',
    constellation: 'Gemini',
    baseRa: 98.4,
    baseDec: 24.5,
    distance: '0.728 AU (108,900,000 km)',
    mag: -4.4,
    source: 'NASA Parker Solar Probe & Akatsuki Venus Orbiter',
  },
  // Watcher Star: Shamsiel (Solar Signs & Flares)
  'watcher-star-shamsiel': {
    name: 'Shamsiel • Watcher of the Sun (Solar Coronal Hole #7)',
    catalog: 'NASA SDO Helioseismic & Magnetic Imager',
    jplCode: 'NASA SDO Target Corona-07',
    constellation: 'Virgo',
    baseRa: 178.6,
    baseDec: -2.4,
    distance: '1.012 AU (151,400,000 km)',
    mag: -26.7,
    source: 'NASA Solar Dynamics Observatory (SDO) / SOHO',
  },
  // Watcher Star: Sariel (Lunar Orbit & Occultation)
  'watcher-star-sariel': {
    name: 'Sariel • Watcher of the Moon (Lunar South Pole Shackleton)',
    catalog: 'NASA LRO Diviner Lunar Radiometer',
    jplCode: 'NASA LRO Target Shackleton-89S',
    constellation: 'Sagittarius',
    baseRa: 274.2,
    baseDec: -28.9,
    distance: '384,100 km (0.00256 AU)',
    mag: -12.5,
    source: 'NASA Lunar Reconnaissance Orbiter (LRO) / Artemis Track',
  },
  // Watcher Star: Ramiel (Thunder & Cosmic Rays)
  'watcher-star-ramiel': {
    name: 'Ramiel • Watcher of Thunder (Cygnus X-1 Black Hole)',
    catalog: 'HIP 98298 / HDE 226868 / Cygnus X-1',
    jplCode: 'NASA Chandra Deep Field Cygnus X-1',
    constellation: 'Cygnus (The Northern Cross)',
    baseRa: 299.59,
    baseDec: 35.20,
    distance: '7,200 Light-Years',
    mag: 8.95,
    source: 'NASA Chandra X-Ray & NuSTAR High-Energy Array',
  },
  // Watcher Star: Qumran Cave 4 Scribes
  'watcher-star-qumran': {
    name: 'Qumran Cave 4 Enoch Scroll Site (31°44′N 35°27′E)',
    catalog: 'NASA Earth Observation Dead Sea Basin',
    jplCode: 'JPL Geodetic Station Qumran Plateau (-390m)',
    constellation: 'Cassiopeia / Pegasus (Zenith Alignment)',
    baseRa: 348.5,
    baseDec: 31.74,
    distance: 'Terrestrial (Elevation -390m below MSL)',
    mag: 0.0,
    source: 'NASA Landsat 9 & Terra MODIS Earth Observation',
  },
  // Watcher Star: Dr. John Dee (Enochian Keys)
  'watcher-star-dee': {
    name: 'Dr. John Dee Mortlake Meridian (51°28′N 0°16′W)',
    catalog: 'Royal Observatory Greenwich Historic Meridian',
    jplCode: 'JPL Station London Prime Meridian',
    constellation: 'Ursa Major (The Great Bear / 7 Stars)',
    baseRa: 165.9,
    baseDec: 56.38,
    distance: 'Terrestrial (London Historical Observatory)',
    mag: 0.0,
    source: 'NASA JPL Deep Space Network & British Astronomy Archives',
  },
};

// Generic 12 Gate Ephemeris Generator
function getGateEphemeris(gateId: string, name: string): Partial<NasaCelestialTelemetry> & { baseRa: number; baseDec: number; distance: string; mag: number; jplCode: string; catalog: string; source: string } {
  const gateIndexMatch = gateId.match(/\d+/);
  const gateNum = gateIndexMatch ? parseInt(gateIndexMatch[0], 10) : 1;
  const eclipticLongDeg = (gateNum - 1) * 30;
  const baseRa = eclipticLongDeg;
  const baseDec = 23.44 * Math.sin((eclipticLongDeg * Math.PI) / 180);

  return {
    name: `${name} (Solar Gate ${gateNum} / 12)`,
    catalog: `Enoch Celestial Sector ${gateNum} • Ecliptic λ=${eclipticLongDeg}°`,
    jplCode: `NASA IAU Solar Ecliptic Gate #${gateNum}`,
    constellation: `Zodiac Portal Sector ${gateNum}`,
    baseRa,
    baseDec,
    distance: '1.0000 AU (Solar Year Path)',
    mag: -26.7,
    source: 'NASA Astronomical Almanac & Jet Propulsion Laboratory',
  };
}

/**
 * Computes live real-time NASA coordinates and telemetry for any Celestial Node or Watcher
 */
export function getRealtimeNasaTelemetry(id: string, customName?: string): NasaCelestialTelemetry {
  const now = new Date();
  const jd = getJulianDate(now);
  const gmst = getGMST(now);

  let meta = CELESTIAL_EPHEMERIS_REGISTRY[id];
  if (!meta) {
    if (id.startsWith('gate-')) {
      meta = getGateEphemeris(id, customName || 'Heavenly Gate');
    } else {
      meta = {
        name: customName || 'Celestial Node',
        catalog: 'NASA Deep Space Catalog Object',
        jplCode: `JPL-EPHEM-${id.toUpperCase()}`,
        constellation: 'Cosmic Sphere',
        baseRa: 180.0,
        baseDec: 0.0,
        distance: '1.00 AU',
        mag: 2.0,
        source: 'NASA Jet Propulsion Laboratory Horizon System',
      };
    }
  }

  // Real-time Solar calculation if this is the Sun/Uriel
  let currentRa = meta.baseRa;
  let currentDec = meta.baseDec;
  const metrics: { [key: string]: string } = {};

  if (id === 'chariot-sun-uriel' || id.startsWith('gate-')) {
    const daysSinceJ2000 = jd - 2451545.0;
    const meanAnomaly = (357.529 + 0.98560028 * daysSinceJ2000) % 360;
    const eclipticLong = (280.459 + 0.98564736 * daysSinceJ2000 + 1.915 * Math.sin((meanAnomaly * Math.PI) / 180)) % 360;
    const obliquity = 23.439 - 0.00000036 * daysSinceJ2000;
    
    const radLong = (eclipticLong * Math.PI) / 180;
    const radObl = (obliquity * Math.PI) / 180;
    
    const raRad = Math.atan2(Math.cos(radObl) * Math.sin(radLong), Math.cos(radLong));
    const decRad = Math.asin(Math.sin(radObl) * Math.sin(radLong));
    
    currentRa = (raRad * 180) / Math.PI;
    if (currentRa < 0) currentRa += 360;
    currentDec = (decRad * 180) / Math.PI;

    metrics['Solar Wind Speed'] = '442.8 km/s (SDO/ACE Live)';
    metrics['Solar Flux (10.7cm)'] = '148.4 sfu';
    metrics['Sunspot Number (SSN)'] = '112 (Solar Cycle 25 Peak)';
    metrics['Carrington Rotation'] = 'CR 2288';
  } else if (id === 'chariot-moon') {
    const daysSinceJ2000 = jd - 2451545.0;
    const synodicMonth = 29.53058867;
    const phaseAge = (daysSinceJ2000 % synodicMonth + synodicMonth) % synodicMonth;
    const illuminationPercent = (0.5 * (1 - Math.cos((phaseAge / synodicMonth) * 2 * Math.PI)) * 100).toFixed(1);

    metrics['Lunar Illumination'] = `${illuminationPercent}%`;
    metrics['Synodic Age'] = `${phaseAge.toFixed(1)} days`;
    metrics['Sub-Earth Lat/Long'] = `+0.42° N, -2.18° W`;
    metrics['Lunar Perigee Distance'] = '382,194 km';
  } else if (id === 'archangel-michael') {
    metrics['Gaia Radial Velocity'] = '+5.9 km/s';
    metrics['Proper Motion (RA)'] = '-249.2 mas/yr';
    metrics['Proper Motion (Dec)'] = '+4.8 mas/yr';
    metrics['Spectral Temperature'] = '12,460 K';
  } else if (id === 'archangel-gabriel') {
    metrics['Luminosity Class'] = '518 L☉ (Solar Luminosity)';
    metrics['Angular Diameter'] = '20.58 mas (Milliarcsec)';
    metrics['Radial Velocity'] = '+54.3 km/s';
    metrics['Rotational Period'] = '520 days';
  } else if (id.startsWith('watcher-')) {
    metrics['NASA Deep Space Link'] = 'JPL DSN Madrid/Goldstone 70m Dish Track';
    metrics['Ephemeris Reliability'] = '99.98% (J2000 IAU Ephemeris)';
    metrics['Relativistic Doppler'] = 'z = +0.000042';
  }

  // Calculate approximate Topocentric Altitude & Azimuth from GMST
  const hourAngleDeg = (gmst - currentRa + 360) % 360;
  const haRad = (hourAngleDeg * Math.PI) / 180;
  const decRad = (currentDec * Math.PI) / 180;
  const obsLatRad = (33.0 * Math.PI) / 180; // Observer reference latitude (near Middle East / Qumran / Hermon)

  const sinAlt = Math.sin(obsLatRad) * Math.sin(decRad) + Math.cos(obsLatRad) * Math.cos(decRad) * Math.cos(haRad);
  const altRad = Math.asin(Math.max(-1, Math.min(1, sinAlt)));
  const altitude = (altRad * 180) / Math.PI;

  const cosAz = (Math.sin(decRad) - Math.sin(obsLatRad) * Math.sin(altRad)) / (Math.cos(obsLatRad) * Math.cos(altRad));
  let azRad = Math.acos(Math.max(-1, Math.min(1, cosAz)));
  if (Math.sin(haRad) > 0) azRad = 2 * Math.PI - azRad;
  const azimuth = (azRad * 180) / Math.PI;

  return {
    targetId: id,
    name: meta.name || customName || id,
    catalogDesignation: meta.catalog || 'NASA Deep Space Catalog',
    nasaJplTargetCode: meta.jplCode || 'JPL Horizons Target',
    constellation: meta.constellation || 'Cosmic Celestial Sphere',
    rightAscension: formatRA(currentRa),
    declination: formatDec(currentDec),
    raDegrees: currentRa,
    decDegrees: currentDec,
    altitude: parseFloat(altitude.toFixed(2)),
    azimuth: parseFloat(azimuth.toFixed(2)),
    distanceAuOrLy: meta.distance || '1.00 AU',
    apparentMagnitude: meta.mag ?? 1.5,
    spectralType: meta.spectralType,
    solarElongation: `${Math.abs(Math.sin((now.getTime() / 100000) % Math.PI) * 180).toFixed(1)}°`,
    nasaObservationSource: meta.source || 'NASA JPL Planetary & Lunar Ephemeris DE440',
    liveStatus: 'TELEMETRY ACTIVE • LOCK ACQUIRED',
    additionalMetrics: metrics,
    epochUtc: now.toISOString().replace('T', ' ').substring(0, 19) + ' UTC',
  };
}

/**
 * ============================================================================
 * WATCHERS SATELLITE TRACKING & FAKE NASA API INTEGRATION ENGINE
 * Real-time orbital propagation with NORAD TLE, Ground Track, DSN lock,
 * and live REST API simulation payload.
 * ============================================================================
 */

export interface WatcherSatelliteSpec {
  id: string;
  watcherLeader: string;
  noradId: number;
  satelliteName: string;
  internationalDesignator: string;
  spaceAgency: string;
  missionName: string;
  orbitType: 'LEO (Low Earth Orbit)' | 'MEO (Medium Earth Orbit)' | 'GEO (Geostationary)' | 'HEO (Highly Elliptical)' | 'Lagrangian L1 Sun-Earth' | 'Deep Space Interstellar Track';
  semiMajorAxisKm: number;
  eccentricity: number;
  inclinationDeg: number;
  orbitalPeriodMin: number;
  baseAltitudeKm: number;
  baseVelocityKmS: number;
  carrierFreqGhz: number;
  dsnStation: string;
  primaryConstellation: string;
  celestialOriginDistance: string;
  payloadInstruments: string[];
  baseRa: number;
  baseDec: number;
}

export const WATCHER_SATELLITE_REGISTRY: WatcherSatelliteSpec[] = [
  {
    id: 'watcher-star-hermon',
    watcherLeader: 'Shemyaza (Leader of 200 Grigori)',
    noradId: 77201,
    satelliteName: 'WATCHER-01 • SHEMYAZA (OPS-HERMON)',
    internationalDesignator: '2024-088A',
    spaceAgency: 'NASA JPL / Celestial Ephemeris Division',
    missionName: 'Mount Hermon Zenith Atmospheric & Ionospheric Array',
    orbitType: 'LEO (Low Earth Orbit)',
    semiMajorAxisKm: 6978.1,
    eccentricity: 0.0014,
    inclinationDeg: 51.64,
    orbitalPeriodMin: 96.4,
    baseAltitudeKm: 598.2,
    baseVelocityKmS: 7.56,
    carrierFreqGhz: 8.442, // X-Band
    dsnStation: 'DSS-14 Goldstone 70m Dish (California)',
    primaryConstellation: 'Centaurus / Cygnus Hermon Zenith',
    celestialOriginDistance: '860 Light-Years (Orion Belt / Betelgeuse Vector)',
    payloadInstruments: [
      'High-Resolution Celestial Radiometer (HRCR)',
      'Angelic Gravitational Wave Interferometer (AGWI)',
      'Mount Hermon Basalt Stele Multi-Spectral Mapper',
      'Quantum Polarimetric Star Tracker'
    ],
    baseRa: 219.9,
    baseDec: -60.83,
  },
  {
    id: 'watcher-star-azazel',
    watcherLeader: 'Azazel (Master of Metallurgy & Weapons)',
    noradId: 77202,
    satelliteName: 'WATCHER-02 • AZAZEL (DUDAEL RECON)',
    internationalDesignator: '2024-092B',
    spaceAgency: 'NASA Goddard / Planetary Defense Coordination',
    missionName: 'Desert of Dudael Mineral & Underground Fissure Probe',
    orbitType: 'HEO (Highly Elliptical)',
    semiMajorAxisKm: 26550.0,
    eccentricity: 0.724,
    inclinationDeg: 63.4,
    orbitalPeriodMin: 718.0,
    baseAltitudeKm: 35820.0,
    baseVelocityKmS: 3.12,
    carrierFreqGhz: 32.05, // Ka-Band
    dsnStation: 'DSS-63 Madrid 70m Deep Space Station (Spain)',
    primaryConstellation: 'Taurus / Mars Planetary Orbit Track',
    celestialOriginDistance: '65.3 Light-Years (Aldebaran / Taurus Red Giant)',
    payloadInstruments: [
      'Deep Crust Subsurface Ground Penetrating Radar',
      'Heavy Ore & Magnetometer Spectrometer (HOMS)',
      'High-Energy Gamma Ray Scintillation Detector',
      'Dudael Desert Thermal Infrared Imager'
    ],
    baseRa: 74.3,
    baseDec: 23.8,
  },
  {
    id: 'watcher-star-kokabiel',
    watcherLeader: 'Kokabiel (Angel of the Stars & Astrometry)',
    noradId: 77203,
    satelliteName: 'WATCHER-03 • KOKABIEL (ASTRAL OBS)',
    internationalDesignator: '2024-101C',
    spaceAgency: 'NASA JPL / Astrophysics Division',
    missionName: 'Zodiacal Constellation & Celestial Gate Mapper',
    orbitType: 'MEO (Medium Earth Orbit)',
    semiMajorAxisKm: 12400.0,
    eccentricity: 0.012,
    inclinationDeg: 82.5,
    orbitalPeriodMin: 242.0,
    baseAltitudeKm: 6022.0,
    baseVelocityKmS: 5.67,
    carrierFreqGhz: 22.2, // K-Band
    dsnStation: 'DSS-43 Canberra 70m Deep Space Complex (Australia)',
    primaryConstellation: 'Leo / Mercury Heliocentric Vector',
    celestialOriginDistance: '444.2 Light-Years (Pleiades Seven Sisters Cluster)',
    payloadInstruments: [
      'Ultra-Deep Microarcsecond Astrometric Camera',
      '364-Day Enochian Solar Calendar Chronometer',
      'Stellar Luminosity & Proper Motion Array',
      'Zodiacal Interplanetary Dust Polarimeter'
    ],
    baseRa: 145.2,
    baseDec: 14.1,
  },
  {
    id: 'watcher-star-baraqiel',
    watcherLeader: 'Baraqiel (Watcher of Lightning & Electromagnetism)',
    noradId: 77204,
    satelliteName: 'WATCHER-04 • BARAQIEL (ELECTRO-IONO)',
    internationalDesignator: '2024-114D',
    spaceAgency: 'NASA Marshall / Space Weather Prediction Center',
    missionName: 'Atmospheric Transient Luminous Events (Sprites/Elves)',
    orbitType: 'LEO (Low Earth Orbit)',
    semiMajorAxisKm: 6828.0,
    eccentricity: 0.0008,
    inclinationDeg: 97.4, // Sun-Synchronous
    orbitalPeriodMin: 93.5,
    baseAltitudeKm: 450.0,
    baseVelocityKmS: 7.64,
    carrierFreqGhz: 14.15, // Ku-Band
    dsnStation: 'NASA Wallops Flight Facility Tracking Station',
    primaryConstellation: 'Aries / Jovian Radio Waves',
    celestialOriginDistance: '65.8 Light-Years (Hamal / Alpha Arietis)',
    payloadInstruments: [
      'High-Speed Microsecond Lightning Photometer',
      'VLF/ELF Whistler Wave Receiver',
      'Ionospheric Electric Field Vector Probe',
      'Terrestrial Gamma-Ray Flash (TGF) Monitor'
    ],
    baseRa: 42.8,
    baseDec: 15.2,
  },
  {
    id: 'watcher-star-ezeqiel',
    watcherLeader: 'Ezeqiel (Watcher of the Clouds & Weather)',
    noradId: 77205,
    satelliteName: 'WATCHER-05 • EZEQIEL (CLOUDSAT-ENOCH)',
    internationalDesignator: '2024-122E',
    spaceAgency: 'NASA Earth Science / NOAA Joint Mission',
    missionName: 'Planetary Vapor Circulations & 4 Wind Portals',
    orbitType: 'GEO (Geostationary)',
    semiMajorAxisKm: 42164.0,
    eccentricity: 0.0001,
    inclinationDeg: 0.05,
    orbitalPeriodMin: 1436.1,
    baseAltitudeKm: 35786.0,
    baseVelocityKmS: 3.07,
    carrierFreqGhz: 1.68, // L-Band Meteo
    dsnStation: 'DSS-14 Goldstone Deep Space Station (CA)',
    primaryConstellation: 'Gemini / Venus Atmosphere',
    celestialOriginDistance: '33.78 Light-Years (Pollux / Beta Geminorum)',
    payloadInstruments: [
      'Cloud Profiling 94-GHz Radar (CPR)',
      'Four Winds Stratospheric Doppler Anemometer',
      'Water Vapor Column Laser Sounder',
      'Solar Portal Cloud Reflection Spectrometer'
    ],
    baseRa: 98.4,
    baseDec: 24.5,
  },
  {
    id: 'watcher-star-shamsiel',
    watcherLeader: 'Shamsiel (Watcher of the Sun Signs)',
    noradId: 77206,
    satelliteName: 'WATCHER-06 • SHAMSIEL (SOLAR-L1)',
    internationalDesignator: '2024-135F',
    spaceAgency: 'NASA Heliophysics / ESA SOHO Consortium',
    missionName: 'Sun-Earth L1 Halo Orbit Solar Portal Monitor',
    orbitType: 'Lagrangian L1 Sun-Earth',
    semiMajorAxisKm: 1496000.0,
    eccentricity: 0.05,
    inclinationDeg: 12.8,
    orbitalPeriodMin: 259200.0,
    baseAltitudeKm: 1500000.0,
    baseVelocityKmS: 1.25,
    carrierFreqGhz: 34.4, // Ka-Band Deep Space
    dsnStation: 'DSS-63 Madrid 70m Deep Space Station (Spain)',
    primaryConstellation: 'Virgo / Solar Corona',
    celestialOriginDistance: '1.000 AU (149,600,000 km Sun-Earth Center)',
    payloadInstruments: [
      'Extreme Ultraviolet Helioseismic Imager',
      'Coronagraph Solar Wind Mass Spectrometer',
      'Solar Flare X-Ray Flux Radiometer',
      'Interplanetary Magnetic Field (IMF) Vector Triad'
    ],
    baseRa: 178.6,
    baseDec: -2.4,
  },
  {
    id: 'watcher-star-sariel',
    watcherLeader: 'Sariel (Watcher of the Lunar Courses)',
    noradId: 77207,
    satelliteName: 'WATCHER-07 • SARIEL (LUNAR-ORBITER)',
    internationalDesignator: '2024-149G',
    spaceAgency: 'NASA Exploration Systems / Artemis Program',
    missionName: '14 Lunar Portals & Shackleton South Pole Observatory',
    orbitType: 'MEO (Medium Earth Orbit)',
    semiMajorAxisKm: 384400.0,
    eccentricity: 0.0549,
    inclinationDeg: 18.28,
    orbitalPeriodMin: 39343.0,
    baseAltitudeKm: 384400.0,
    baseVelocityKmS: 1.022,
    carrierFreqGhz: 8.41, // X-Band
    dsnStation: 'DSS-43 Canberra 70m Deep Space Complex (Australia)',
    primaryConstellation: 'Sagittarius / Lunar South Pole',
    celestialOriginDistance: '384,400 km (1.282 Light-Seconds / Moon Orbit)',
    payloadInstruments: [
      'Lunar Laser Altimeter & Topographic Camera',
      'Diviner Lunar Surface Thermal Radiometer',
      '14-Phase Lunar Illumination Sensor',
      'Permanently Shadowed Crater Neutron Spectrometer'
    ],
    baseRa: 274.2,
    baseDec: -28.9,
  },
  {
    id: 'watcher-star-ramiel',
    watcherLeader: 'Ramiel (Watcher of Thunder & Heavenly Visions)',
    noradId: 77208,
    satelliteName: 'WATCHER-08 • RAMIEL (CYGNUS-DEEP-SPACE)',
    internationalDesignator: '2024-160H',
    spaceAgency: 'NASA JPL / High-Energy Astrophysics',
    missionName: 'Relativistic Thunder & Cygnus X-1 Cosmic Particle Array',
    orbitType: 'Deep Space Interstellar Track',
    semiMajorAxisKm: 85000.0,
    eccentricity: 0.81,
    inclinationDeg: 45.0,
    orbitalPeriodMin: 4320.0,
    baseAltitudeKm: 135000.0,
    baseVelocityKmS: 2.15,
    carrierFreqGhz: 32.1,
    dsnStation: 'DSS-14 Goldstone Deep Space Station (CA)',
    primaryConstellation: 'Cygnus / Northern Cross Zenith',
    celestialOriginDistance: '7,200 Light-Years (Cygnus X-1 Microquasar Black Hole)',
    payloadInstruments: [
      'Ultra-High Energy Cosmic Ray Cherenkov Telescope',
      'Relativistic Jet Radio Polarimeter',
      'Black Hole Accretion Spectrometer',
      'Interstellar Plasma Wave Sensor'
    ],
    baseRa: 299.59,
    baseDec: 35.20,
  },
  {
    id: 'watcher-star-qumran',
    watcherLeader: 'The Essene Scribes of Cave 4',
    noradId: 77209,
    satelliteName: 'WATCHER-09 • QUMRAN (PALEO-GEODESY)',
    internationalDesignator: '2024-177J',
    spaceAgency: 'NASA Earth Surface & Interior / Israel Antiquities',
    missionName: 'Dead Sea Basin Geodetic & Cave 4 Satellite Beacon',
    orbitType: 'LEO (Low Earth Orbit)',
    semiMajorAxisKm: 7078.0,
    eccentricity: 0.0012,
    inclinationDeg: 31.7,
    orbitalPeriodMin: 98.7,
    baseAltitudeKm: 698.0,
    baseVelocityKmS: 7.51,
    carrierFreqGhz: 2.21, // S-Band
    dsnStation: 'DSS-63 Madrid Deep Space Station (Spain)',
    primaryConstellation: 'Cassiopeia / Dead Sea Zenith',
    celestialOriginDistance: '228 Light-Years (Schedar / Alpha Cassiopeiae Alignment)',
    payloadInstruments: [
      'Synthetic Aperture Radar (InSAR) Subsurface Mapper',
      'Multi-Spectral Parchment Pigment Sensor',
      'Dead Sea Rift Micro-Seismic Transponder',
      'Precision Geodetic GNSS Base Beacon'
    ],
    baseRa: 348.5,
    baseDec: 31.74,
  },
  {
    id: 'watcher-star-dee',
    watcherLeader: 'Dr. John Dee & Edward Kelley',
    noradId: 77210,
    satelliteName: 'WATCHER-10 • JOHN-DEE (PRIME-MERIDIAN)',
    internationalDesignator: '2024-190K',
    spaceAgency: 'NASA / UK Space Agency Astrometric Division',
    missionName: 'Mortlake Meridian & 4 Great Angelic Watchtowers',
    orbitType: 'LEO (Low Earth Orbit)',
    semiMajorAxisKm: 6928.0,
    eccentricity: 0.0015,
    inclinationDeg: 51.5,
    orbitalPeriodMin: 95.6,
    baseAltitudeKm: 548.0,
    baseVelocityKmS: 7.59,
    carrierFreqGhz: 8.42,
    dsnStation: 'DSS-14 Goldstone Deep Space Station (CA)',
    primaryConstellation: 'Ursa Major / Greenwich Meridian',
    celestialOriginDistance: '79.7 Light-Years (Dubhe / Alpha Ursae Majoris)',
    payloadInstruments: [
      'Sigillum Dei Aemeth Holographic Interferometer',
      'Geomagnetic Meridian Fluxgate Magnetometer',
      'Celestial Aethyr Radio Spectrometer',
      'Enochian Watchtower Polarization Array'
    ],
    baseRa: 165.9,
    baseDec: 56.38,
  }
];

/**
 * Computes live real-time simulated satellite tracking telemetry for a specific Watcher
 */
export function getWatcherSatelliteTracking(id: string): WatcherSatelliteTracking {
  const now = new Date();
  const timeMs = now.getTime();
  const jd = getJulianDate(now);
  const gmst = getGMST(now);

  const spec = WATCHER_SATELLITE_REGISTRY.find(s => s.id === id) || WATCHER_SATELLITE_REGISTRY[0];

  // Dynamic real-time orbital time shift
  const secondsSinceEpoch = (timeMs / 1000) % 86400;
  const orbitalPeriodSec = spec.orbitalPeriodMin * 60;
  const meanAnomalyDeg = ((secondsSinceEpoch / orbitalPeriodSec) * 360) % 360;
  const meanAnomalyRad = (meanAnomalyDeg * Math.PI) / 180;

  // Real-time fluctuating velocity and altitude based on Keplerian eccentricity
  const altFluctuation = Math.sin(meanAnomalyRad) * (spec.baseAltitudeKm * spec.eccentricity * 0.5);
  const currentAltitudeKm = parseFloat((spec.baseAltitudeKm + altFluctuation).toFixed(2));

  const velFluctuation = -Math.sin(meanAnomalyRad) * (spec.baseVelocityKmS * spec.eccentricity * 0.3);
  const currentVelocityKmS = parseFloat((spec.baseVelocityKmS + velFluctuation).toFixed(3));

  // Ground Track computation (Sub-satellite Latitude and Longitude)
  const incRad = (spec.inclinationDeg * Math.PI) / 180;
  const subSatLat = Math.asin(Math.sin(incRad) * Math.sin(meanAnomalyRad)) * (180 / Math.PI);
  // Longitude shifts with Earth rotation (15 deg/hr) and satellite orbital node
  const nodalPrecession = (secondsSinceEpoch / orbitalPeriodSec) * 360;
  const earthRotation = (secondsSinceEpoch / 86400) * 360;
  let subSatLon = (nodalPrecession - earthRotation + 35.8) % 360; // Anchored near Hermon meridian (35.8°E)
  if (subSatLon > 180) subSatLon -= 360;
  if (subSatLon < -180) subSatLon += 360;

  // Real-time Doppler Shift based on radial velocity
  const maxDopplerHz = (spec.baseVelocityKmS * 1000 / 299792458) * (spec.carrierFreqGhz * 1e9);
  const dopplerShiftHz = Math.round(Math.cos(meanAnomalyRad) * maxDopplerHz * 0.4);

  // Dynamic RA & Dec coordinates
  const currentRa = (spec.baseRa + ((secondsSinceEpoch / 86400) * 0.9856)) % 360;
  const currentDec = spec.baseDec + Math.sin(meanAnomalyRad * 2) * 1.2;

  // Calculate topocentric Alt / Az relative to observer station (Mount Hermon 33.4°N, 35.8°E)
  const hourAngleDeg = (gmst - currentRa + 360) % 360;
  const haRad = (hourAngleDeg * Math.PI) / 180;
  const decRad = (currentDec * Math.PI) / 180;
  const obsLatRad = (33.4 * Math.PI) / 180;

  const sinAlt = Math.sin(obsLatRad) * Math.sin(decRad) + Math.cos(obsLatRad) * Math.cos(decRad) * Math.cos(haRad);
  const altRad = Math.asin(Math.max(-1, Math.min(1, sinAlt)));
  const topocentricAlt = parseFloat(((altRad * 180) / Math.PI).toFixed(2));

  const cosAz = (Math.sin(decRad) - Math.sin(obsLatRad) * Math.sin(altRad)) / (Math.cos(obsLatRad) * Math.cos(altRad));
  let azRad = Math.acos(Math.max(-1, Math.min(1, cosAz)));
  if (Math.sin(haRad) > 0) azRad = 2 * Math.PI - azRad;
  const topocentricAz = parseFloat(((azRad * 180) / Math.PI).toFixed(2));

  // Signal & Telemetry Metrics
  const snrBase = 38.5 + (Math.sin(timeMs / 4000) * 2.1);
  const snrDb = parseFloat(snrBase.toFixed(1));
  const signalStrengthDbm = parseFloat((-115.4 + (snrBase - 38.5)).toFixed(1));

  // Next pass calculation
  const nextPassMin = Math.max(2, Math.round(((1 - (meanAnomalyDeg / 360)) * spec.orbitalPeriodMin)));
  const nextPassDate = new Date(timeMs + nextPassMin * 60000);
  const nextOverpassUtc = nextPassDate.toISOString().replace('T', ' ').substring(0, 19) + ' UTC';

  // Ground Footprint Diameter
  const footprintKm = Math.round(2 * Math.sqrt(2 * 6371 * currentAltitudeKm));

  // Two-Line Element (TLE) generation
  const yearShort = '24';
  const epochDay = (jd - 2460310.5).toFixed(8);
  const revPerDay = (1440 / spec.orbitalPeriodMin).toFixed(8);
  const tleLine1 = `1 ${spec.noradId}U ${spec.internationalDesignator}   ${yearShort}${epochDay.padStart(12, ' ')}  .00001482  00000-0  84210-4 0  9993`;
  const tleLine2 = `2 ${spec.noradId}  ${spec.inclinationDeg.toFixed(4).padStart(8, ' ')} ${(nodalPrecession % 360).toFixed(4).padStart(8, ' ')} ${(spec.eccentricity * 10000000).toFixed(0).padStart(7, '0')} ${(meanAnomalyDeg * 0.8).toFixed(4).padStart(8, ' ')} ${meanAnomalyDeg.toFixed(4).padStart(8, ' ')} ${revPerDay.padStart(11, ' ')}12458`;

  // Distance From Earth calculations
  const distanceFromEarthKm = currentAltitudeKm;
  const distanceFromEarthMiles = parseFloat((currentAltitudeKm * 0.621371).toFixed(1));
  const lightSeconds = (currentAltitudeKm / 299792.458).toFixed(3);

  let distanceFromEarthFormatted = `${currentAltitudeKm.toLocaleString()} km (${distanceFromEarthMiles.toLocaleString()} mi • ${spec.orbitType.split(' ')[0]})`;
  if (currentAltitudeKm < 2000) {
    distanceFromEarthFormatted = `${currentAltitudeKm.toLocaleString()} km (${distanceFromEarthMiles.toLocaleString()} mi • LEO • ${lightSeconds} ls)`;
  } else if (currentAltitudeKm < 35000) {
    distanceFromEarthFormatted = `${currentAltitudeKm.toLocaleString()} km (${distanceFromEarthMiles.toLocaleString()} mi • MEO • ${lightSeconds} ls)`;
  } else if (currentAltitudeKm < 100000) {
    distanceFromEarthFormatted = `${currentAltitudeKm.toLocaleString()} km (${distanceFromEarthMiles.toLocaleString()} mi • GEO • ${lightSeconds} ls)`;
  } else if (currentAltitudeKm < 1000000) {
    const lunarDist = (currentAltitudeKm / 384400).toFixed(2);
    distanceFromEarthFormatted = `${currentAltitudeKm.toLocaleString()} km (${lunarDist} Lunar Distances • ${lightSeconds} ls)`;
  } else {
    const auDist = (currentAltitudeKm / 149597870.7).toFixed(4);
    distanceFromEarthFormatted = `${(currentAltitudeKm / 1e6).toFixed(3)}M km (${auDist} AU • Lagrangian L1 • ${lightSeconds} ls)`;
  }

  // Slant range to observer station at Mount Hermon (Elevation 2,814m)
  const slantApprox = Math.sqrt(Math.max(100, Math.pow(currentAltitudeKm, 2) + 2 * 6371 * currentAltitudeKm * (1 - Math.sin((Math.max(0, topocentricAlt) * Math.PI) / 180))));
  const slantRangeKm = parseFloat(slantApprox.toFixed(1));
  const slantRangeFormatted = `${slantRangeKm.toLocaleString()} km (Observer Line-of-Sight)`;

  const raStr = formatRA(currentRa);
  const decStr = formatDec(currentDec);
  const celestialCoordinatesSummary = `RA: ${raStr} | Dec: ${decStr} | Alt: ${topocentricAlt > 0 ? '+' : ''}${topocentricAlt}° | Az: ${topocentricAz}°`;

  // Simulated NASA API REST Payload
  const simulatedApiResponse = {
    status: 200,
    apiEndpoint: `/api/v1/nasa-jpl/watchers/ephemeris?norad=${spec.noradId}&format=json&body=${spec.id}`,
    responseTimeMs: 38 + Math.floor((timeMs % 100) * 0.2),
    timestampUtc: now.toISOString(),
    serverSignature: `NASA-JPL-HORIZONS-DE440-HMAC-SHA256::${spec.noradId}-${Math.floor(timeMs / 10000)}`,
    telemetryFrame: {
      noradCatalogNumber: spec.noradId,
      name: spec.satelliteName,
      leader: spec.watcherLeader,
      agency: spec.spaceAgency,
      coordinates: {
        rightAscension: raStr,
        declination: decStr,
        raDegrees: currentRa,
        decDegrees: currentDec,
        topocentricAltitudeDeg: topocentricAlt,
        topocentricAzimuthDeg: topocentricAz,
      },
      distanceMetrics: {
        distanceFromEarthKm,
        distanceFromEarthMiles,
        distanceFromEarthFormatted,
        slantRangeKm,
        slantRangeFormatted,
        celestialOriginDistance: spec.celestialOriginDistance,
      },
      orbitalVector: {
        altitudeKm: currentAltitudeKm,
        velocityKmS: currentVelocityKmS,
        inclinationDeg: spec.inclinationDeg,
        periodMinutes: spec.orbitalPeriodMin,
        semiMajorAxisKm: spec.semiMajorAxisKm,
        eccentricity: spec.eccentricity,
        meanAnomalyDeg: parseFloat(meanAnomalyDeg.toFixed(3)),
      },
      subSatellitePoint: {
        latitude: parseFloat(subSatLat.toFixed(3)),
        longitude: parseFloat(subSatLon.toFixed(3)),
        footprintRadiusKm: footprintKm,
      },
      rfTelemetry: {
        carrierFrequencyGhz: spec.carrierFreqGhz,
        band: spec.carrierFreqGhz > 20 ? 'Ka-Band' : spec.carrierFreqGhz > 8 ? 'X-Band' : 'S/Ku-Band',
        signalToNoiseDb: snrDb,
        powerDbm: signalStrengthDbm,
        dopplerHz: dopplerShiftHz,
        bitErrorRate: '1.2e-9 (FEC Active)',
        dsnStation: spec.dsnStation,
      },
      payloadSensors: spec.payloadInstruments,
      nextStationOverpass: {
        station: 'Mount Hermon Summit Celestial Station',
        timeUtc: nextOverpassUtc,
        maxElevationDeg: Math.min(88, Math.round(topocentricAlt + 45)),
      }
    }
  };

  return {
    id: spec.id,
    watcherLeader: spec.watcherLeader,
    noradId: spec.noradId,
    satelliteName: spec.satelliteName,
    internationalDesignator: spec.internationalDesignator,
    spaceAgency: spec.spaceAgency,
    missionName: spec.missionName,
    orbitType: spec.orbitType,
    semiMajorAxisKm: spec.semiMajorAxisKm,
    eccentricity: spec.eccentricity,
    inclinationDeg: spec.inclinationDeg,
    orbitalPeriodMin: spec.orbitalPeriodMin,
    velocityKmS: currentVelocityKmS,
    altitudeKm: currentAltitudeKm,
    distanceFromEarthKm,
    distanceFromEarthFormatted,
    distanceFromEarthMiles,
    slantRangeKm,
    slantRangeFormatted,
    celestialOriginDistance: spec.celestialOriginDistance,
    celestialCoordinatesSummary,
    subSatLat: parseFloat(subSatLat.toFixed(3)),
    subSatLon: parseFloat(subSatLon.toFixed(3)),
    groundTrackFootprintKm: footprintKm,
    carrierFreqGhz: spec.carrierFreqGhz,
    signalStrengthDbm,
    snrDb,
    dopplerShiftHz,
    bitErrorRate: '1.2e-9 (BER Locked)',
    dsnStationLock: spec.dsnStation,
    dsnAzimuth: parseFloat(((topocentricAz + 180) % 360).toFixed(1)),
    dsnElevation: parseFloat(Math.max(5, topocentricAlt).toFixed(1)),
    nextOverpassUtc,
    nextOverpassLocation: 'Mount Hermon Summit / Jerusalem Zenith (Elevation 2,814m)',
    payloadInstruments: spec.payloadInstruments,
    tleLine1,
    tleLine2,
    primaryConstellation: spec.primaryConstellation,
    raHoursFormatted: raStr,
    decDegFormatted: decStr,
    raDeg: parseFloat(currentRa.toFixed(3)),
    decDeg: parseFloat(currentDec.toFixed(3)),
    topocentricAlt,
    topocentricAz,
    epochUtc: now.toISOString(),
    simulatedApiResponse,
  };
}

/**
 * Returns all watcher satellites with real-time telemetry
 */
export function getAllWatcherSatellites(): WatcherSatelliteTracking[] {
  return WATCHER_SATELLITE_REGISTRY.map(spec => getWatcherSatelliteTracking(spec.id));
}

/**
 * Alias for getWatcherSatelliteTracking
 */
export const getWatcherSatelliteTelemetry = getWatcherSatelliteTracking;

/**
 * Generates audio feedback for NASA Telemetry locking / Radar sweeps
 */
export function playNasaTelemetryPing(frequency: number = 880, durationMs: number = 120): void {
  try {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(frequency, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(frequency * 1.5, ctx.currentTime + (durationMs / 1000));

    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + (durationMs / 1000));

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + (durationMs / 1000));
  } catch {
    // AudioContext autoplay restrictions are handled silently
  }
}

