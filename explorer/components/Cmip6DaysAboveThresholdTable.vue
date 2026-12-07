<script lang="ts" setup>
const props = defineProps<{
  // Key of the dataset in the data store, also used for the chart store.
  dataset: string
  units: string
  direction: 'above' | 'below'
  // Months the counts cover, e.g. "May–August", where only those days are
  // counted, and optionally the season they make up, e.g. "fire season".
  months?: string
  season?: string
}>()

const dataStore = useDataStore()
const placesStore = usePlacesStore()
const chartStore = useChartStore()

const apiData = computed<Cmip6DownscaledThresholdDays | null>(
  () => dataStore.apiData[props.dataset]
)
const latLng = computed<LatLngValue>(() => placesStore.latLng)

const chartLabels = computed<Cmip6DaysAboveThresholdChartLabelsObj>(
  () =>
    chartStore.labels[props.dataset] as Cmip6DaysAboveThresholdChartLabelsObj
)
const chartInputs = computed<Cmip6DaysAboveThresholdChartInputsObj>(
  () =>
    chartStore.inputs[props.dataset] as Cmip6DaysAboveThresholdChartInputsObj
)

// Mean days per year above or below the threshold, rounded to whole days and
// indexed by scenario then era. The data is keyed by scenario, era, and
// threshold, and each value is the mean of the era's yearly counts. Null
// where there's no data, e.g. projections for 1981-2010.
const counts = computed<Array<Array<number | null>> | null>(() => {
  if (!apiData.value || !chartInputs.value) {
    return null
  }
  const threshold = String(chartInputs.value.threshold)
  const scenarioCounts = cmip6DownscaledScenarioKeys.map(scenario =>
    cmip6DownscaledEraKeys.map(era => {
      const count = apiData.value?.[scenario]?.[era]?.[threshold]
      return count == null ? null : Math.round(count)
    })
  )
  // There are no values at all at some locations, e.g. over the ocean.
  if (scenarioCounts.flat().every(count => count == null)) {
    return null
  }
  return scenarioCounts
})

const caption = computed<string>(() => {
  const community = placesStore.selectedCommunity
  const place = community
    ? community.name + (community.alt_name ? ` (${community.alt_name})` : '')
    : ''
  return (
    'Days per year ' +
    (props.months
      ? 'in ' + seasonPhrase(props.months, props.season) + ' '
      : '') +
    props.direction +
    ' threshold for ' +
    (place ? place + ' at ' : '') +
    latLng.value?.lat +
    ', ' +
    latLng.value?.lng +
    '. Threshold: ' +
    (chartInputs.value
      ? formatThreshold(chartInputs.value.threshold, props.units)
      : '')
  )
})

onUnmounted(() => {
  dataStore.apiData[props.dataset] = null
})
</script>

<template>
  <div v-if="latLng && chartLabels && counts" class="table-container">
    <table class="table is-fullwidth">
      <caption class="has-text-left mb-3">
        {{
          caption
        }}
      </caption>
      <thead>
        <tr>
          <th>Scenario</th>
          <th v-for="(label, era) in chartLabels.eras" :key="era">
            {{ label }}
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(eraCounts, scenario) in counts" :key="scenario">
          <td>{{ chartLabels.scenarios[scenario] }}</td>
          <td v-for="(count, era) in eraCounts" :key="era">
            {{ count ?? 'N/A' }}
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
