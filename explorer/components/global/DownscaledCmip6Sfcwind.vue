<script lang="ts" setup>
const dataset = 'cmip6SfcwindDaysAbove'

const placesStore = usePlacesStore()
const dataStore = useDataStore()
const chartStore = useChartStore()

const latLng = computed<LatLngValue>(() => placesStore.latLng)

const chartInputs = computed<Cmip6DaysAboveThresholdChartInputsObj>(
  () => chartStore.inputs[dataset] as Cmip6DaysAboveThresholdChartInputsObj
)

// Each response includes every scenario and era (and, for days above, every
// threshold) at the selected location, so each is fetched once per location:
// the days above threshold for the table, and the daily mean wind speed for
// the chart.
watch(latLng, () => {
  dataStore.fetchCmip6DownscaledData(dataset)
  dataStore.fetchCmip6DownscaledData('cmip6SfcwindClimatology')
})

const thresholds = cmip6DownscaledThresholds.sfcwind
const defaultThreshold = 12
const units = 'm/s'
const threshold = computed<number>(
  () => chartInputs.value?.threshold ?? defaultThreshold
)

// Each value is the annual mean of the daily mean wind speed across seven
// CMIP6 models. These maps don't depend on the threshold, so they're built
// once and aren't redrawn when the threshold changes.
const annualMeanGrid: MapGrid = {
  id: 'sfcwind_annual_mean',
  title: 'Annual mean wind speed',
  // Colors and breaks come from the Rasdaman style ardac_sfcwind_annual_mean.
  legend: [
    { color: '#edf8fb', label: 'Under 3 m/s' },
    { color: '#b3cde3', label: '3–4 m/s' },
    { color: '#8c96c6', label: '4–6 m/s' },
    { color: '#8856a7', label: '6–7.5 m/s' },
    { color: '#810f7c', label: 'Over 7.5 m/s' },
  ],
  rows: getMapRows({
    id: 'sfcwind_annual_mean',
    wmsLayerName: 'cmip6_wrf_4km_sfcwind_daily_wms_patch31d_30yr_crstephenson',
    style: 'ardac_sfcwind_annual_mean',
  }),
}

const daysAboveGrid = computed<MapGrid>(() => ({
  id: 'days_above_threshold',
  title: 'Days per year above ' + formatThreshold(threshold.value, units),
  // Colors and breaks come from the Rasdaman style ardac_sfcwind_days_above.
  legend: [
    { color: '#fff7fb', label: 'Under 1 day' },
    { color: '#ece7f2', label: '1–5 days' },
    { color: '#d0d1e6', label: '5–10 days' },
    { color: '#a6bddb', label: '10–25 days' },
    { color: '#74a9cf', label: '25–50 days' },
    { color: '#3690c0', label: '50–100 days' },
    { color: '#0570b0', label: '100–200 days' },
    { color: '#045a8d', label: '200–300 days' },
    { color: '#023858', label: 'Over 300 days' },
  ],
  // The style shows the mean of the era's yearly counts for the threshold
  // chosen by dim_threshold.
  rows: getMapRows({
    id: 'days_above_threshold',
    wmsLayerName: 'cmip6_wrf_4km_sfcwind_days_above_patch31d_30yr_crstephenson',
    style: 'ardac_sfcwind_days_above',
    params: { dim_threshold: threshold.value },
  }),
}))
</script>

<template>
  <section class="section xray">
    <div class="content is-size-5">
      <h2 class="title is-3">Wind Speed, Downscaled CMIP6</h2>
      <p class="mb-6">
        Windy days are days when the daily mean wind speed is above a threshold.
        You can choose a threshold from 4&nbsp;m/s to 18&nbsp;m/s (40&nbsp;mph).
        Enter lat/lon coordinates or search for a community to see a chart of
        the daily mean wind speed through the year and a table of the number of
        days above the threshold for a modeled historical period and for
        mid-century and late-century projections under several emissions
        scenarios.
      </p>
      <p class="mb-6">
        The maps below show the annual mean of the daily mean wind speed,
        averaged across seven CMIP6 models, for a modeled historical era and
        mid-century and late-century projections under four emissions scenarios.
      </p>
      <DownscaledCmip6MinimapGrid :grid="annualMeanGrid" class="mb-6" />

      <Gimme />

      <div v-if="latLng" class="my-6">
        <p>
          The chart below shows the daily mean wind speed through the year,
          averaged across seven CMIP6 models, for the scenario and era you
          choose. The gray band shows the range between the lowest and highest
          of the 8 to 10 individual models with data for that scenario. The
          dashed line shows the modeled historical era, 1981&ndash;2010, for
          comparison.
        </p>
        <Cmip6ClimatologyChartControls
          dataset="cmip6SfcwindClimatology"
          variable="sfcwind"
        />
        <Cmip6ClimatologyChart
          dataset="cmip6SfcwindClimatology"
          variable="sfcwind"
          label="Daily Mean Near-surface Wind Speed"
          y-axis-label="Wind Speed"
          units="m/s"
          :average-models="[7, 7, 7, 7, 7]"
          :range-models="[10, 10, 9, 8, 10]"
        />
      </div>

      <p class="mb-6">
        The maps below show the number of days per year when the daily mean wind
        speed is above the threshold you choose, averaged across the years of
        each era and across seven CMIP6 models.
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
