import proj4 from 'proj4'

// Minimap grids and point data for the downscaled CMIP6 coverages on zeus,
// which serves both WMS and WCS. Dimension indexes in all the coverages:
// scenario 0 = historical, 1 = ssp126, 2 = ssp245, 3 = ssp370, 4 = ssp585;
// era 0 = 1981-2010, 1 = 2041-2070, 2 = 2071-2100.
const rasdamanUrl = 'https://zeus.snap.uaf.edu/rasdaman/ows'
const wmsUrl = rasdamanUrl

const scenarios = [
  'Modeled Baseline',
  'SSP1-2.6',
  'SSP2-4.5',
  'SSP3-7.0',
  'SSP5-8.5',
]
const eras = ['1981–2010', '2041–2070', '2071–2100']

// Names the part of the year a value covers, e.g. "the fire season
// (May–August)", or just the months if the period has no season name.
export const seasonPhrase = (months: string, season?: string): string =>
  season ? `the ${season} (${months})` : months

// Keys of the same scenarios and eras in the packaged point data (see
// packageCmip6Climatology and packageCmip6ThresholdDays), in the same order
// as the coverages' indexes, so the indexes used by the chart and table
// controls look up the right values.
export const cmip6DownscaledScenarioKeys = [
  'historical',
  'ssp126',
  'ssp245',
  'ssp370',
  'ssp585',
]
export const cmip6DownscaledEraKeys = ['1981-2010', '2041-2070', '2071-2100']

interface MapGridLayers {
  id: string
  wmsLayerName: string
  style: string
  params?: Record<string, number>
  // Months the values cover, shown after the era above each map, for maps of
  // part of the year, e.g. "May–August".
  months?: string
}

const getLayer = (
  grid: MapGridLayers,
  scenario: number,
  era: number
): MapLayer => ({
  id: grid.id + '_' + scenario + '_' + era,
  title: eras[era] + (grid.months ? ', ' + grid.months : ''),
  subtext: scenarios[scenario],
  source: 'rasdaman',
  wmsUrl,
  wmsLayerName: grid.wmsLayerName,
  style: grid.style,
  legend: grid.id,
  rasdamanConfiguration: {
    dim_scenario: scenario,
    dim_era: era,
    ...grid.params,
  },
  coastline: true,
})

// Eras run across the grid and the four projected scenarios run down it.
// The historical run covers only the first era and the projections only the
// later two, so every row starts with the same historical map, for
// comparison.
export const getMapRows = (grid: MapGridLayers): MapLayer[][] =>
  [1, 2, 3, 4].map(scenario => [
    getLayer(grid, 0, 0),
    getLayer(grid, scenario, 1),
    getLayer(grid, scenario, 2),
  ])

// Units as they follow a number: no space before ° or %, e.g. 25°C or 91%,
// and a space before anything else, e.g. 70 mm.
export const unitsSuffix = (units: string): string =>
  (units.startsWith('°') || units === '%' ? '' : ' ') + units

// A threshold with its units, e.g. 25°C, −30°C, 91%, or 70 mm.
export const formatThreshold = (threshold: number, units: string): string =>
  String(threshold).replace('-', '−') + unitsSuffix(units)

// Thresholds of each threshold coverage's threshold axis, in axis order, in
// the variable's units: degC for tmax and tmin, % for hurs and hursmin, mm per
// day for pr, and m/s for sfcwind. The threshold menus offer these, and the
// point data's values are labeled with them.
export const cmip6DownscaledThresholds: Record<string, number[]> = {
  tmax: [
    15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33,
    34, 35,
  ],
  tmin: [
    -50, -48, -46, -44, -42, -40, -38, -36, -34, -32, -30, -28, -26, -24, -22,
    -20, -18, -16, -14, -12, -10, -8, -6, -4, -2, 0,
  ],
  hurs: [50, 55, 60, 65, 70, 75, 80, 85, 90, 95],
  hursmin: [5, 10, 15, 20, 25, 30, 35, 40, 45, 50],
  pr: [
    1, 2, 3, 4, 5, 6, 8, 10, 15, 20, 25, 30, 35, 40, 50, 60, 70, 80, 90, 100,
  ],
  sfcwind: [4, 6, 8, 10, 12, 15, 18],
}

// The coverages' CRS, Alaska Albers.
const epsg3338 =
  '+proj=aea +lat_1=55 +lat_2=65 +lat_0=50 +lon_0=-154 +x_0=0 +y_0=0 +ellps=GRS80 +datum=NAD83 +units=m +no_defs'

// Rasdaman on zeus often fails a request with a transient error (a 500 or 503
// with an XML exception report, e.g. RasdamanUnavailable), as often as one
// request in three, so a failed request is tried this many times in all,
// waiting a little longer before each retry. A point outside the coverage gets
// a 404, which isn't retried.
const wcsAttempts = 5
const wcsRetryDelay = 500 // milliseconds, multiplied by the attempt number

// Fetches a coverage's values at a point with WCS GetCoverage, as JSON nested
// by the coverage's axes other than X and Y. Rasdaman returns the values of
// the grid cell containing the point, and null where there's no data, e.g.
// over the ocean. Throws if the request fails.
export const fetchCmip6DownscaledPoint = async (
  coverage: string,
  lat: number,
  lng: number
): Promise<any> => {
  const [x, y] = proj4('EPSG:4326', epsg3338, [lng, lat])
  const url =
    rasdamanUrl +
    '?SERVICE=WCS&VERSION=2.1.0&REQUEST=GetCoverage' +
    '&COVERAGEID=' +
    coverage +
    '&SUBSET=X(' +
    x +
    ')&SUBSET=Y(' +
    y +
    ')&FORMAT=application/json'
  for (let attempt = 1; ; attempt++) {
    const response = await fetch(url)
    if (response.ok) {
      return response.json()
    }
    if (response.status < 500 || attempt === wcsAttempts) {
      throw new Error(`WCS request for ${coverage} failed: ${response.status}`)
    }
    await new Promise(resolve => setTimeout(resolve, wcsRetryDelay * attempt))
  }
}

// Month-day labels (e.g. 01-31) of the 365 days in the daily coverages'
// dayofyear axis, which uses a no-leap calendar.
const dayLabels = Array.from({ length: 365 }, (_, i) =>
  new Date(Date.UTC(2001, 0, 1 + i)).toISOString().slice(5, 10)
)

const round = (value: number | null): number | null =>
  value == null ? null : Math.round(value * 100) / 100

// Packages a daily coverage's point values, nested by scenario, era, day, and
// stat (model_min, 7ModelAvg, model_max), by scenario key, era key, and
// month-day. Scenario and era combinations without data (the projections for
// 1981-2010 and the historical run for later eras) are left out, and null is
// returned if there's no data at all, e.g. over the ocean.
export const packageCmip6Climatology = (
  values: Array<Array<Array<Array<number | null>>>>
): Cmip6DownscaledClimatology | null => {
  const climatology: Cmip6DownscaledClimatology = {}
  cmip6DownscaledScenarioKeys.forEach((scenario, scenarioIndex) => {
    cmip6DownscaledEraKeys.forEach((era, eraIndex) => {
      const days = values[scenarioIndex][eraIndex]
      if (days.flat().every(value => value == null)) {
        return
      }
      climatology[scenario] ??= {}
      climatology[scenario][era] = Object.fromEntries(
        days.map(([modelMin, modelAvg, modelMax], day) => [
          dayLabels[day],
          {
            model_min: round(modelMin),
            '7ModelAvg': round(modelAvg),
            model_max: round(modelMax),
          },
        ])
      )
    })
  })
  return Object.keys(climatology).length ? climatology : null
}

// Packages a threshold coverage's point values, nested by scenario, era, and
// threshold, by scenario key, era key, and threshold (e.g. "25"), where
// thresholds lists the coverage's thresholds in axis order. Each value is the
// mean of the era's yearly counts of days above or below the threshold.
// Scenario and era combinations without data are left out, and null is
// returned if there's no data at all.
export const packageCmip6ThresholdDays = (
  values: Array<Array<Array<number | null>>>,
  thresholds: number[]
): Cmip6DownscaledThresholdDays | null => {
  const thresholdDays: Cmip6DownscaledThresholdDays = {}
  cmip6DownscaledScenarioKeys.forEach((scenario, scenarioIndex) => {
    cmip6DownscaledEraKeys.forEach((era, eraIndex) => {
      const counts = values[scenarioIndex][eraIndex]
      if (counts.length !== thresholds.length) {
        throw new Error(
          `Expected ${thresholds.length} thresholds, got ${counts.length}`
        )
      }
      if (counts.every(count => count == null)) {
        return
      }
      thresholdDays[scenario] ??= {}
      thresholdDays[scenario][era] = Object.fromEntries(
        counts.map((count, i) => [String(thresholds[i]), round(count)])
      )
    })
  })
  return Object.keys(thresholdDays).length ? thresholdDays : null
}
