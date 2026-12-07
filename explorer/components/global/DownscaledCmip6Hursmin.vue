<script lang="ts" setup>
const dataset = 'cmip6HursminDaysBelow'

const placesStore = usePlacesStore()
const dataStore = useDataStore()
const chartStore = useChartStore()

const latLng = computed<LatLngValue>(() => placesStore.latLng)

const chartInputs = computed<Cmip6DaysAboveThresholdChartInputsObj>(
  () => chartStore.inputs[dataset] as Cmip6DaysAboveThresholdChartInputsObj
)

// Each response includes every scenario and era (and, for days below, every
// threshold) at the selected location, so each is fetched once per location:
// the days below threshold for the table, and the daily minimum relative
// humidity for the chart.
watch(latLng, () => {
  dataStore.fetchCmip6DownscaledData(dataset)
  dataStore.fetchCmip6DownscaledData('cmip6HursminClimatology')
})

const thresholds = cmip6DownscaledThresholds.hursmin
const defaultThreshold = 20
const units = '%'
const threshold = computed<number>(
  () => chartInputs.value?.threshold ?? defaultThreshold
)

// Each value is the lowest daily minimum relative humidity in the fire season
// (May through August) of the era, from the average of three or four CMIP6
// models, depending on the scenario. These maps don't depend on the threshold,
// so they're built once and aren't redrawn when the threshold changes.
const fireSeasonMinGrid: MapGrid = {
  id: 'hursmin_fire_season_min',
  title:
    'Lowest daily minimum relative humidity in the fire season (May–August)',
  // Colors and breaks come from the Rasdaman style
  // ardac_hursmin_fire_season_min.
  legend: [
    { color: '#ffffcc', label: 'Under 10%' },
    { color: '#c7e9b4', label: '10%–15%' },
    { color: '#7fcdbb', label: '15%–20%' },
    { color: '#41b6c4', label: '20%–25%' },
    { color: '#1d91c0', label: '25%–35%' },
    { color: '#225ea8', label: '35%–45%' },
    { color: '#0c2c84', label: 'Over 45%' },
  ],
  rows: getMapRows({
    id: 'hursmin_fire_season_min',
    wmsLayerName: 'cmip6_wrf_4km_hursmin_daily_wms_patch31d_30yr_crstephenson',
    style: 'ardac_hursmin_fire_season_min',
    months: 'May–August',
  }),
}

const daysBelowGrid = computed<MapGrid>(() => ({
  id: 'days_below_threshold',
  title:
    'Days per year in the fire season (May–August) below ' +
    formatThreshold(threshold.value, units),
  // Colors and breaks come from the Rasdaman style ardac_hursmin_days_below.
  legend: [
    { color: '#081d58', label: 'Under 1 day' },
    { color: '#253494', label: '1–2 days' },
    { color: '#225ea8', label: '2–5 days' },
    { color: '#1d91c0', label: '5–10 days' },
    { color: '#41b6c4', label: '10–20 days' },
    { color: '#7fcdbb', label: '20–40 days' },
    { color: '#c7e9b4', label: '40–60 days' },
    { color: '#edf8b1', label: '60–90 days' },
    { color: '#ffffd9', label: 'Over 90 days' },
  ],
  // The style shows the mean of the era's yearly counts for the threshold
  // chosen by dim_threshold. Only days in the fire season are counted.
  rows: getMapRows({
    id: 'days_below_threshold',
    wmsLayerName: 'cmip6_wrf_4km_hursmin_days_below_patch31d_30yr_crstephenson',
    style: 'ardac_hursmin_days_below',
    params: { dim_threshold: threshold.value },
    months: 'May–August',
  }),
}))
</script>

<template>
  <section class="section xray">
    <div class="content is-size-5">
      <h2 class="title is-3">Minimum Relative Humidity, Downscaled CMIP6</h2>
      <p class="mb-6">
        Dry days are days when the daily minimum relative humidity, usually
        reached in the afternoon, is below a threshold. You can choose a
        threshold from 5% to 50%. Enter lat/lon coordinates or search for a
        community to see a chart of the daily minimum relative humidity through
        the year and a table of the number of dry days in the fire season, May
        through August, for a modeled historical period and for mid-century and
        late-century projections under several emissions scenarios.
      </p>
      <p class="mb-6">
        The maps below show the lowest daily minimum relative humidity during
        the fire season, May through August, in each era, averaged across three
        or four CMIP6 models, depending on the scenario, for a modeled
        historical era and mid-century and late-century projections under four
        emissions scenarios. Each location's value comes from its own driest
        day, so values at different locations can come from different days and
        years.
      </p>
      <DownscaledCmip6MinimapGrid :grid="fireSeasonMinGrid" class="mb-6" />

      <Gimme />

      <div v-if="latLng" class="my-6">
        <p>
          The chart below shows the daily minimum relative humidity through the
          year, averaged across three or four CMIP6 models, depending on the
          scenario, for the scenario and era you choose. The gray band shows the
          range between the lowest and highest of the 5 or 6 individual models
          with data for that scenario. The dashed line shows the modeled
          historical era, 1981&ndash;2010, for comparison.
        </p>
        <Cmip6ClimatologyChartControls
          dataset="cmip6HursminClimatology"
          variable="hursmin"
        />
        <Cmip6ClimatologyChart
          dataset="cmip6HursminClimatology"
          variable="hursmin"
          label="Daily Minimum Near-surface Relative Humidity"
          y-axis-label="Minimum Relative Humidity"
          units="%"
          :average-models="[4, 3, 3, 3, 4]"
          :range-models="[6, 5, 5, 5, 6]"
        />
      </div>

      <p class="mb-6">
        The maps below show the number of days per year in the fire season, May
        through August, when the daily minimum relative humidity is below the
        threshold you choose, averaged across the years of each era and across
        three or four CMIP6 models, depending on the scenario.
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
        months="May–August"
        season="fire season"
        class="mb-5"
      />
    </div>
  </section>
</template>
