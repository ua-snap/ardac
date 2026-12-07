<script lang="ts" setup>
const props = defineProps<{
  // Key of the dataset in the data store, also used for the chart store.
  dataset: string
  // Short name of the variable, e.g. tmax, used in element IDs.
  variable: string
}>()

const dataStore = useDataStore()
const placesStore = usePlacesStore()
const chartStore = useChartStore()

// Indexes into cmip6DownscaledScenarioKeys and cmip6DownscaledEraKeys.
const scenarioInput = defineModel<number>('scenario', { default: 3 })
const eraInput = defineModel<number>('era', { default: 2 })

const apiData = computed<Cmip6DownscaledClimatology | null>(
  () => dataStore.apiData[props.dataset]
)
const latLng = computed<LatLngValue>(() => placesStore.latLng)

const chartLabels = computed<Cmip6ClimatologyChartLabelsObj>(
  () => chartStore.labels[props.dataset] as Cmip6ClimatologyChartLabelsObj
)

chartStore.labels[props.dataset] = {
  scenarios: {
    0: 'Modeled Baseline',
    1: 'SSP1-2.6',
    2: 'SSP2-4.5',
    3: 'SSP3-7.0',
    4: 'SSP5-8.5',
  },
  eras: {
    0: '1981–2010',
    1: '2041–2070',
    2: '2071–2100',
  },
}

// The historical run is always shown, so only the projections and the eras
// they cover can be chosen.
const projectedScenarios = [1, 2, 3, 4]
const projectedEras = [1, 2]

watch(
  [scenarioInput, eraInput],
  () => {
    chartStore.inputs[props.dataset] = {
      scenario: scenarioInput.value,
      era: eraInput.value,
    }
  },
  { immediate: true }
)
</script>

<template>
  <div
    v-if="latLng && chartLabels && apiData"
    class="is-flex is-flex-wrap-wrap"
  >
    <div class="parameter">
      <label :for="variable + '-scenario'" class="label">Scenario:</label>
      <div class="select mb-5 mr-3">
        <select :id="variable + '-scenario'" v-model="scenarioInput">
          <option
            v-for="scenario in projectedScenarios"
            :key="scenario"
            :value="scenario"
          >
            {{ chartLabels.scenarios[scenario] }}
          </option>
        </select>
      </div>
    </div>
    <div class="parameter">
      <label :for="variable + '-era'" class="label">Era:</label>
      <div class="select mb-5">
        <select :id="variable + '-era'" v-model="eraInput">
          <option v-for="era in projectedEras" :key="era" :value="era">
            {{ chartLabels.eras[era] }}
          </option>
        </select>
      </div>
    </div>
  </div>
</template>
