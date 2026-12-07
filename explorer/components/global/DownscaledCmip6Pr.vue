<script lang="ts" setup>
const dataset = 'cmip6PrDaysAbove'

const placesStore = usePlacesStore()
const dataStore = useDataStore()
const chartStore = useChartStore()

const latLng = computed<LatLngValue>(() => placesStore.latLng)

const chartInputs = computed<Cmip6DaysAboveThresholdChartInputsObj>(
  () => chartStore.inputs[dataset] as Cmip6DaysAboveThresholdChartInputsObj
)

// Each response includes every scenario and era (and, for days above, every
// threshold) at the selected location, so each is fetched once per location:
// the days above threshold for the table, and the daily precipitation for the
// chart.
watch(latLng, () => {
  dataStore.fetchCmip6DownscaledData(dataset)
  dataStore.fetchCmip6DownscaledData('cmip6PrClimatology')
})

const thresholds = cmip6DownscaledThresholds.pr
const defaultThreshold = 20
const units = 'mm'
const threshold = computed<number>(
  () => chartInputs.value?.threshold ?? defaultThreshold
)

// Each value is the annual mean of the daily precipitation across seven CMIP6
// models. These maps don't depend on the threshold, so they're built once and
// aren't redrawn when the threshold changes.
const annualMeanGrid: MapGrid = {
  id: 'pr_annual_mean',
  title: 'Annual mean daily precipitation',
  // Colors and breaks come from the Rasdaman style ardac_pr_annual_mean.
  legend: [
    { color: '#f0f9e8', label: 'Under 1 mm/day' },
    { color: '#bae4bc', label: '1–1.5 mm/day' },
    { color: '#7bccc4', label: '1.5–2.5 mm/day' },
    { color: '#43a2ca', label: '2.5–5 mm/day' },
    { color: '#0868ac', label: 'Over 5 mm/day' },
  ],
  rows: getMapRows({
    id: 'pr_annual_mean',
    wmsLayerName: 'cmip6_wrf_4km_pr_daily_wms_patch31d_30yr_crstephenson',
    style: 'ardac_pr_annual_mean',
  }),
}

const daysAboveGrid = computed<MapGrid>(() => ({
  id: 'days_above_threshold',
  title: 'Days per year above ' + formatThreshold(threshold.value, units),
  // Colors and breaks come from the Rasdaman style ardac_pr_days_above.
  legend: [
    { color: '#f7fcf0', label: 'Under 1 day' },
    { color: '#e0f3db', label: '1–2 days' },
    { color: '#ccebc5', label: '2–5 days' },
    { color: '#a8ddb5', label: '5–10 days' },
    { color: '#7bccc4', label: '10–20 days' },
    { color: '#4eb3d3', label: '20–40 days' },
    { color: '#2b8cbe', label: '40–80 days' },
    { color: '#0868ac', label: '80–160 days' },
    { color: '#084081', label: 'Over 160 days' },
  ],
  // The style shows the mean of the era's yearly counts for the threshold
  // chosen by dim_threshold.
  rows: getMapRows({
    id: 'days_above_threshold',
    wmsLayerName: 'cmip6_wrf_4km_pr_days_above_patch31d_30yr_crstephenson',
    style: 'ardac_pr_days_above',
    params: { dim_threshold: threshold.value },
  }),
}))
</script>

<template>
  <section class="section xray">
    <div class="content is-size-5">
      <h2 class="title is-3">Heavy Precipitation, Downscaled CMIP6</h2>
      <p class="mb-6">
        Heavy precipitation days are days when the total precipitation is above
        a threshold. You can choose a threshold from 1&nbsp;mm to 100&nbsp;mm
        (3.9 inches). Enter lat/lon coordinates or search for a community to see
        a chart of the daily precipitation through the year and a table of the
        number of days above the threshold for a modeled historical period and
        for mid-century and late-century projections under several emissions
        scenarios.
      </p>
      <p class="mb-6">
        The maps below show the annual mean of the daily precipitation, averaged
        across seven CMIP6 models, for a modeled historical era and mid-century
        and late-century projections under four emissions scenarios.
      </p>
      <DownscaledCmip6MinimapGrid :grid="annualMeanGrid" class="mb-6" />

      <Gimme />

      <div v-if="latLng" class="my-6">
        <p>
          The chart below shows the daily precipitation through the year,
          averaged across seven CMIP6 models, for the scenario and era you
          choose. The gray band shows the range between the lowest and highest
          of the 9 to 12 individual models with data for that scenario. The
          dashed line shows the modeled historical era, 1981&ndash;2010, for
          comparison.
        </p>
        <Cmip6ClimatologyChartControls
          dataset="cmip6PrClimatology"
          variable="pr"
        />
        <Cmip6ClimatologyChart
          dataset="cmip6PrClimatology"
          variable="pr"
          label="Daily Precipitation"
          y-axis-label="Precipitation"
          units="mm/day"
          :average-models="[7, 7, 7, 7, 7]"
          :range-models="[13, 12, 9, 10, 12]"
        />
      </div>

      <p class="mb-6">
        The maps below show the number of days per year when the daily
        precipitation is above the threshold you choose, averaged across the
        years of each era and across seven CMIP6 models.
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
        class="mb-5"
      />
    </div>
  </section>
</template>
