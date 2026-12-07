// An explainer tells a story or explains a topic; an xray lets you explore
// a dataset's maps, charts and downloads; a community dataset is built
// with communities, and people can contribute to it.
type ItemType = 'explainer' | 'xray' | 'community'

interface Item {
  slug: Slug
  type: ItemType
  title: string
  blurb: string
  tags: Tag[]
  image?: string
  imageAlt?: string
  priority?: number
  // People who made the item, in the order its page credits them.
  people?: Person[]
}

interface Bio {
  person: Person
  // Job title and organization, shown under the name.
  role?: string
  image: string
  blurb: string
}
type BioValue = Bio | undefined

interface Community {
  id: string
  name: string
  alt_name?: string
  region: string
  country: string
  latitude: number
  longitude: number
  type: string
  is_coastal?: number
  ocean_lat1?: number
  ocean_lon1?: number
}

type CommunityValue = Community | undefined

interface MapLayer {
  id: string
  title: string
  subtext?: string
  source?: 'rasdaman' | undefined
  wmsUrl?: string
  wmsLayerName: string
  style: string
  default?: boolean
  legend: string
  rasdamanConfiguration?: any
  coastline?: boolean
  bbox?: number[]
}

// A grid of minimaps with a title and a legend, one row of layers per row.
interface MapGrid {
  id: string
  title: string
  legend: LegendItem[]
  rows: MapLayer[][]
}

interface MapLayerInstance {
  mapId: string
  layer: MapLayer
}

interface LegendItem {
  color: string
  label: string
}

interface LatLng {
  lat: number
  lng: number
}

interface HydrologyChartLabels {
  models: Record<string, string>
  scenarios: Record<string, string>
  months: Record<string, string>
}

interface HydrologyChartInputs {
  model: string
  scenario: string
  month: string
}

interface PermafrostChartLabels {
  scenarios: Record<string, string>
}

interface PermafrostChartInputs {
  scenario: string
}

interface IndicatorsCmip6ChartLabels {
  models: Record<string, string>
  scenarios: Record<string, string>
}

interface IndicatorsCmip6ChartInputs {
  model: string
  scenario: string
}

interface Cmip6MonthlyChartLabels {
  models: Record<string, string>
  scenarios: Record<string, string>
  months: Record<string, string>
}

interface Cmip6MonthlyChartInputs {
  model: string
  scenario: string
  month: string
}

interface Cmip6DownscaledChartLabels {
  models: Record<string, string>
  scenarios: Record<string, string>
  baselineYears: Record<string, string>
  projectedYears: Record<string, string>
}

interface Cmip6DownscaledChartInputs {
  model: string
  scenario: string
  baselineYear: string
  projectedYear: string
}

interface Cmip6DaysAboveThresholdChartLabels {
  scenarios: Record<number, string>
  eras: Record<number, string>
}

interface Cmip6DaysAboveThresholdChartInputs {
  threshold: number
}

interface CuspObservation {
  cusp_obs_id: string | null
  source: string | null
  citation: string | null
  site_id: string | null
  observation_date: string | null
  method: string | null
  method_label: string | null
  pf_observed: number | null
  pf_observed_label: string | null
  thaw_depth_cm: number | null
  pf_depth_cm: number | null
  obs_limit_cm: number | null
  has_thaw_depth: boolean | null
  has_pf_depth: boolean | null
  has_obs_limit: boolean | null
  quality_flags: string | null
  release_version: string | null
}

interface CuspObservationFeature {
  type: 'Feature'
  id: string
  geometry: {
    type: 'Point'
    coordinates: [number, number]
  }
  geometry_name: 'geom'
  properties: CuspObservation
}

interface CuspQualityFlagDefinition {
  category: string
  description: string
}

interface CuspObservationFeatureCollection {
  type: 'FeatureCollection'
  features: CuspObservationFeature[]
  totalFeatures: number
  numberMatched: number
  numberReturned: number
  timeStamp: string
  quality_flag_definitions: Record<string, CuspQualityFlagDefinition>
}

interface Cmip6ClimatologyChartLabels {
  scenarios: Record<number, string>
  eras: Record<number, string>
}

interface Cmip6ClimatologyChartInputs {
  scenario: number
  era: number
}

// Point data from one downscaled CMIP6 coverage (see utils/downscaledCmip6.ts),
// keyed by scenario, then era, then month-day (e.g. 01-31) for a daily
// climatology or threshold for days above or below thresholds. Scenario and
// era combinations without data are omitted. A threshold value is the mean of
// the era's yearly counts of days above or below the threshold.
interface Cmip6DownscaledDailyStats {
  '7ModelAvg': number | null
  model_max: number | null
  model_min: number | null
}

type Cmip6DownscaledClimatology = Record<
  string,
  Record<string, Record<string, Cmip6DownscaledDailyStats>>
>

type Cmip6DownscaledThresholdDays = Record<
  string,
  Record<string, Record<string, number | null>>
>

type LatLngValue = LatLng | undefined

type PlaceType = 'community' | 'latLng' | undefined

type HydrologyChartLabelsObj = HydrologyChartLabels | undefined
type HydrologyChartInputsObj = HydrologyChartInputs | undefined

type PermafrostChartLabelsObj = PermafrostChartLabels | undefined
type PermafrostChartInputsObj = PermafrostChartInputs | undefined

type IndicatorsCmip6ChartLabelsObj = IndicatorsCmip6ChartLabels | undefined
type IndicatorsCmip6ChartInputsObj = IndicatorsCmip6ChartInputs | undefined

type Cmip6MonthlyChartLabelsObj = Cmip6MonthlyChartLabels | undefined
type Cmip6MonthlyChartInputsObj = Cmip6MonthlyChartInputs | undefined

type Cmip6DownscaledChartLabelsObj = Cmip6DownscaledChartLabels | undefined
type Cmip6DownscaledChartInputsObj = Cmip6DownscaledChartInputs | undefined

type Cmip6DaysAboveThresholdChartLabelsObj =
  | Cmip6DaysAboveThresholdChartLabels
  | undefined
type Cmip6DaysAboveThresholdChartInputsObj =
  | Cmip6DaysAboveThresholdChartInputs
  | undefined

type Cmip6ClimatologyChartLabelsObj = Cmip6ClimatologyChartLabels | undefined
type Cmip6ClimatologyChartInputsObj = Cmip6ClimatologyChartInputs | undefined

interface Window {
  umami?: {
    track: (name: string, data?: Record<string, string>) => void
  }
}
