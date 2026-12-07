<script lang="ts" setup>
const dataset = 'cmip6TmaxDaysAbove'

const placesStore = usePlacesStore()
const dataStore = useDataStore()
const chartStore = useChartStore()

const latLng = computed<LatLngValue>(() => placesStore.latLng)

const chartInputs = computed<Cmip6DaysAboveThresholdChartInputsObj>(
  () => chartStore.inputs[dataset] as Cmip6DaysAboveThresholdChartInputsObj
)

// Each response includes every scenario and era (and, for days above, every
// threshold) at the selected location, so each is fetched once per location:
// the days above threshold for the table, and the daily maximum temperature
// for the chart.
watch(latLng, () => {
  dataStore.fetchCmip6DownscaledData(dataset)
  dataStore.fetchCmip6DownscaledData('cmip6TmaxClimatology')
})

const thresholds = cmip6DownscaledThresholds.tmax
const defaultThreshold = 25
const threshold = computed<number>(
  () => chartInputs.value?.threshold ?? defaultThreshold
)

// Each value is the highest daily maximum temperature in the era, from the
// seven-model average. These maps don't depend on the threshold, so they're
// built once and aren't redrawn when the threshold changes.
const eraMaxGrid: MapGrid = {
  id: 'tmax_era_max',
  title: 'Highest daily maximum temperature',
  // Colors and breaks come from the Rasdaman style ardac_tmax_era_max.
  legend: [
    { color: '#4575b4', label: 'Under 10°C' },
    { color: '#91bfdb', label: '10°C–15°C' },
    { color: '#e0f3f8', label: '15°C–20°C' },
    { color: '#ffffbf', label: '20°C–25°C' },
    { color: '#fee090', label: '25°C–30°C' },
    { color: '#fc8d59', label: '30°C–35°C' },
    { color: '#d73027', label: 'Over 35°C' },
  ],
  rows: getMapRows({
    id: 'tmax_era_max',
    wmsLayerName: 'cmip6_wrf_4km_tmax_daily_wms_patch31d_30yr_crstephenson',
    style: 'ardac_tmax_era_max',
  }),
}

const daysAboveGrid = computed<MapGrid>(() => ({
  id: 'days_above_threshold',
  title: 'Days per year above ' + threshold.value + '°C',
  // Colors and breaks come from the Rasdaman style ardac_tmax_days_above.
  legend: [
    { color: '#ffffe5', label: 'Under 1 day' },
    { color: '#fff7bc', label: '1–5 days' },
    { color: '#fee391', label: '5–10 days' },
    { color: '#fec44f', label: '10–20 days' },
    { color: '#fe9929', label: '20–30 days' },
    { color: '#ec7014', label: '30–50 days' },
    { color: '#cc4c02', label: '50–75 days' },
    { color: '#8c2d04', label: 'Over 75 days' },
  ],
  // The style shows the mean of the era's yearly counts for the threshold
  // chosen by dim_threshold.
  rows: getMapRows({
    id: 'days_above_threshold',
    wmsLayerName: 'cmip6_wrf_4km_tmax_days_above_patch31d_30yr_crstephenson',
    style: 'ardac_tmax_days_above',
    params: { dim_threshold: threshold.value },
  }),
}))
</script>

<template>
  <section class="section xray">
    <div class="content is-size-5">
      <h2 class="title is-3">Maximum Temperature, Downscaled CMIP6</h2>
      <p class="mb-6">
        Summer days are the number of days per year when the daily maximum
        temperature is above a threshold. The traditional threshold is 25&deg;C
        (77&deg;F), but you can choose a threshold from 15&deg;C (59&deg;F) to
        35&deg;C (95&deg;F) below. Enter lat/lon coordinates or search for a
        community to see a table of the number of days above the threshold for a
        modeled historical period and for mid-century and late-century
        projections under several emissions scenarios.
      </p>
      <p class="mb-6">
        The maps below show the highest daily maximum temperature in each era,
        averaged across seven CMIP6 models, for a modeled historical era and
        mid-century and late-century projections under four emissions scenarios.
      </p>
      <DownscaledCmip6MinimapGrid :grid="eraMaxGrid" class="mb-6" />

      <Gimme />

      <div v-if="latLng" class="my-6">
        <p>
          The chart below shows the daily maximum temperature through the year,
          averaged across seven CMIP6 models, for the scenario and era you
          choose. The gray band shows the range between the lowest and highest
          of 13 individual models. The dashed line shows the modeled historical
          era, 1981&ndash;2010, for comparison.
        </p>
        <Cmip6ClimatologyChartControls
          dataset="cmip6TmaxClimatology"
          variable="tmax"
        />
        <Cmip6ClimatologyChart
          dataset="cmip6TmaxClimatology"
          variable="tmax"
          label="Daily Maximum Near-surface Air Temperature"
          y-axis-label="Daily Maximum Temperature"
          units="°C"
          :average-models="[7, 7, 7, 7, 7]"
          :range-models="[13, 13, 13, 13, 13]"
        />
      </div>

      <p class="mb-6">
        The maps below show the number of days per year when the daily maximum
        temperature is above the threshold you choose below (25&deg;C until you
        change it), averaged across the years of each era and across seven CMIP6
        models.
      </p>
      <Cmip6DaysAboveThresholdChartControls
        :dataset="dataset"
        :thresholds="thresholds"
        :default-threshold="defaultThreshold"
        units="°C"
      />
      <DownscaledCmip6MinimapGrid :grid="daysAboveGrid" class="mb-6" />

      <Cmip6DaysAboveThresholdTable
        :dataset="dataset"
        units="°C"
        direction="above"
        class="mb-5"
      />
    </div>
  </section>
</template>
