<script lang="ts" setup>
const dataset = 'cmip6HursDaysAbove'

const placesStore = usePlacesStore()
const dataStore = useDataStore()
const chartStore = useChartStore()

const latLng = computed<LatLngValue>(() => placesStore.latLng)

const chartInputs = computed<Cmip6DaysAboveThresholdChartInputsObj>(
  () => chartStore.inputs[dataset] as Cmip6DaysAboveThresholdChartInputsObj
)

// Each response includes every scenario and era (and, for days above, every
// threshold) at the selected location, so each is fetched once per location:
// the days above threshold for the table, and the daily mean relative humidity
// for the chart.
watch(latLng, () => {
  dataStore.fetchCmip6DownscaledData(dataset)
  dataStore.fetchCmip6DownscaledData('cmip6HursClimatology')
})

const thresholds = cmip6DownscaledThresholds.hurs
const defaultThreshold = 80
const units = '%'
const threshold = computed<number>(
  () => chartInputs.value?.threshold ?? defaultThreshold
)

// Each value is the mean of the daily mean relative humidity over the storm
// season (August through November), from the seven-model average. These maps
// don't depend on the threshold, so they're built once and aren't redrawn when
// the threshold changes.
const augNovMeanGrid: MapGrid = {
  id: 'hurs_aug_nov_mean',
  title: 'Storm season (August–November) mean relative humidity',
  // Colors and breaks come from the Rasdaman style ardac_hurs_aug_nov_mean.
  legend: [
    { color: '#ffffcc', label: 'Under 72%' },
    { color: '#c7e9b4', label: '72%–75%' },
    { color: '#7fcdbb', label: '75%–78%' },
    { color: '#41b6c4', label: '78%–81%' },
    { color: '#1d91c0', label: '81%–84%' },
    { color: '#225ea8', label: '84%–87%' },
    { color: '#0c2c84', label: 'Over 87%' },
  ],
  rows: getMapRows({
    id: 'hurs_aug_nov_mean',
    wmsLayerName: 'cmip6_wrf_4km_hurs_daily_wms_patch31d_30yr_crstephenson',
    style: 'ardac_hurs_aug_nov_mean',
    months: 'August–November',
  }),
}

const daysAboveGrid = computed<MapGrid>(() => ({
  id: 'days_above_threshold',
  title:
    'Days per year in the storm season (August–November) above ' +
    formatThreshold(threshold.value, units),
  // Colors and breaks come from the Rasdaman style ardac_hurs_days_above.
  legend: [
    { color: '#ffffd9', label: 'Under 5 days' },
    { color: '#edf8b1', label: '5–10 days' },
    { color: '#c7e9b4', label: '10–20 days' },
    { color: '#7fcdbb', label: '20–40 days' },
    { color: '#41b6c4', label: '40–60 days' },
    { color: '#1d91c0', label: '60–80 days' },
    { color: '#225ea8', label: '80–100 days' },
    { color: '#253494', label: '100–115 days' },
    { color: '#081d58', label: 'Over 115 days' },
  ],
  // The style shows the mean of the era's yearly counts for the threshold
  // chosen by dim_threshold. Only days in the storm season are counted.
  rows: getMapRows({
    id: 'days_above_threshold',
    wmsLayerName: 'cmip6_wrf_4km_hurs_days_above_patch31d_30yr_crstephenson',
    style: 'ardac_hurs_days_above',
    params: { dim_threshold: threshold.value },
    months: 'August–November',
  }),
}))
</script>

<template>
  <section class="section xray">
    <div class="content is-size-5">
      <h2 class="title is-3">Relative Humidity, Downscaled CMIP6</h2>
      <p class="mb-6">
        Humid days are days when the daily mean relative humidity is above a
        threshold. You can choose a threshold from 50% to 95%. Enter lat/lon
        coordinates or search for a community to see a chart of the daily mean
        relative humidity through the year and a table of the number of humid
        days in the storm season, August through November, for a modeled
        historical period and for mid-century and late-century projections under
        several emissions scenarios.
      </p>
      <p class="mb-6">
        The maps below show the mean of the daily mean relative humidity during
        the storm season, August through November, averaged across seven CMIP6
        models, for a modeled historical era and mid-century and late-century
        projections under four emissions scenarios.
      </p>
      <DownscaledCmip6MinimapGrid :grid="augNovMeanGrid" class="mb-6" />

      <Gimme />

      <div v-if="latLng" class="my-6">
        <p>
          The chart below shows the daily mean relative humidity through the
          year, averaged across seven CMIP6 models, for the scenario and era you
          choose. The gray band shows the range between the lowest and highest
          of the 10 to 12 individual models with data for that scenario. The
          dashed line shows the modeled historical era, 1981&ndash;2010, for
          comparison.
        </p>
        <Cmip6ClimatologyChartControls
          dataset="cmip6HursClimatology"
          variable="hurs"
        />
        <Cmip6ClimatologyChart
          dataset="cmip6HursClimatology"
          variable="hurs"
          label="Daily Mean Near-surface Relative Humidity"
          y-axis-label="Relative Humidity"
          units="%"
          :average-models="[7, 7, 7, 7, 7]"
          :range-models="[12, 12, 10, 10, 12]"
        />
      </div>

      <p class="mb-6">
        The maps below show the number of days per year in the storm season,
        August through November, when the daily mean relative humidity is above
        the threshold you choose, averaged across the years of each era and
        across seven CMIP6 models.
      </p>
      <Cmip6DaysAboveThresholdChartControls
        :dataset="dataset"
        :thresholds="thresholds"
        :default-threshold="defaultThreshold"
        :units="units"
      />
      <DownscaledCmip6MinimapGrid :grid="daysAboveGrid" class="mb-6" />

      <Cmip6DaysAboveThresholdTable
        :dataset="dataset"
        :units="units"
        direction="above"
        months="August–November"
        season="storm season"
        class="mb-5"
      />
    </div>
  </section>
</template>
