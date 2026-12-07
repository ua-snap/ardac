<script lang="ts" setup>
const dataset = 'cmip6TminDaysBelow'

const placesStore = usePlacesStore()
const dataStore = useDataStore()
const chartStore = useChartStore()

const latLng = computed<LatLngValue>(() => placesStore.latLng)

const chartInputs = computed<Cmip6DaysAboveThresholdChartInputsObj>(
  () => chartStore.inputs[dataset] as Cmip6DaysAboveThresholdChartInputsObj
)

// Each response includes every scenario and era (and, for days below, every
// threshold) at the selected location, so each is fetched once per location:
// the days below threshold for the table, and the daily minimum temperature for
// the chart.
watch(latLng, () => {
  dataStore.fetchCmip6DownscaledData(dataset)
  dataStore.fetchCmip6DownscaledData('cmip6TminClimatology')
})

const thresholds = cmip6DownscaledThresholds.tmin
const defaultThreshold = -26
const units = '°C'
const threshold = computed<number>(
  () => chartInputs.value?.threshold ?? defaultThreshold
)

// Each value is the lowest daily minimum temperature in the era, from the
// seven-model average. These maps don't depend on the threshold, so they're
// built once and aren't redrawn when the threshold changes.
const eraMinGrid: MapGrid = {
  id: 'tmin_era_min',
  title: 'Lowest daily minimum temperature',
  // Colors and breaks come from the Rasdaman style ardac_tmin_era_min.
  legend: [
    { color: '#0c2c84', label: 'Under −55°C' },
    { color: '#225ea8', label: '−55°C to −50°C' },
    { color: '#1d91c0', label: '−50°C to −45°C' },
    { color: '#41b6c4', label: '−45°C to −40°C' },
    { color: '#7fcdbb', label: '−40°C to −30°C' },
    { color: '#c7e9b4', label: '−30°C to −20°C' },
    { color: '#ffffcc', label: 'Over −20°C' },
  ],
  rows: getMapRows({
    id: 'tmin_era_min',
    wmsLayerName: 'cmip6_wrf_4km_tmin_daily_wms_patch31d_30yr_crstephenson',
    style: 'ardac_tmin_era_min',
  }),
}

const daysBelowGrid = computed<MapGrid>(() => ({
  id: 'days_below_threshold',
  title: 'Days per year below ' + formatThreshold(threshold.value, units),
  // Colors and breaks come from the Rasdaman style ardac_tmin_days_below.
  legend: [
    { color: '#f7fbff', label: 'Under 1 day' },
    { color: '#deebf7', label: '1–10 days' },
    { color: '#c6dbef', label: '10–30 days' },
    { color: '#9ecae1', label: '30–60 days' },
    { color: '#6baed6', label: '60–90 days' },
    { color: '#4292c6', label: '90–120 days' },
    { color: '#2171b5', label: '120–180 days' },
    { color: '#08519c', label: '180–240 days' },
    { color: '#08306b', label: 'Over 240 days' },
  ],
  // The style shows the mean of the era's yearly counts for the threshold
  // chosen by dim_threshold.
  rows: getMapRows({
    id: 'days_below_threshold',
    wmsLayerName: 'cmip6_wrf_4km_tmin_days_below_patch31d_30yr_crstephenson',
    style: 'ardac_tmin_days_below',
    params: { dim_threshold: threshold.value },
  }),
}))
</script>

<template>
  <section class="section xray">
    <div class="content is-size-5">
      <h2 class="title is-3">Minimum Temperature, Downscaled CMIP6</h2>
      <p class="mb-6">
        Extreme cold days are days when the daily minimum temperature is below a
        threshold. You can choose a threshold from &minus;50&deg;C
        (&minus;58&deg;F) to 0&deg;C (32&deg;F). Enter lat/lon coordinates or
        search for a community to see a chart of the daily minimum temperature
        through the year and a table of the number of days below the threshold
        for a modeled historical period and for mid-century and late-century
        projections under several emissions scenarios.
      </p>
      <p class="mb-6">
        The maps below show the lowest daily minimum temperature in each era,
        averaged across seven CMIP6 models, for a modeled historical era and
        mid-century and late-century projections under four emissions scenarios.
      </p>
      <DownscaledCmip6MinimapGrid :grid="eraMinGrid" class="mb-6" />

      <Gimme />

      <div v-if="latLng" class="my-6">
        <p>
          The chart below shows the daily minimum temperature through the year,
          averaged across seven CMIP6 models, for the scenario and era you
          choose. The gray band shows the range between the lowest and highest
          of the 8 to 11 individual models with data for that scenario. The
          dashed line shows the modeled historical era, 1981&ndash;2010, for
          comparison.
        </p>
        <Cmip6ClimatologyChartControls
          dataset="cmip6TminClimatology"
          variable="tmin"
        />
        <Cmip6ClimatologyChart
          dataset="cmip6TminClimatology"
          variable="tmin"
          label="Daily Minimum Near-surface Air Temperature"
          y-axis-label="Daily Minimum Temperature"
          units="°C"
          :average-models="[7, 7, 7, 7, 7]"
          :range-models="[12, 10, 8, 9, 11]"
        />
      </div>

      <p class="mb-6">
        The maps below show the number of days per year when the daily minimum
        temperature is below the threshold you choose, averaged across the years
        of each era and across seven CMIP6 models.
      </p>
      <Cmip6DaysAboveThresholdChartControls
        :dataset="dataset"
        :thresholds="thresholds"
        :default-threshold="defaultThreshold"
        :units="units"
      />
      <DownscaledCmip6MinimapGrid :grid="daysBelowGrid" class="mb-6" />

      <Cmip6DaysAboveThresholdTable
        :dataset="dataset"
        :units="units"
        direction="below"
        class="mb-5"
      />
    </div>
  </section>
</template>
