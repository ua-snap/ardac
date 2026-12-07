<script lang="ts" setup>
const props = defineProps<{
  // Key of the dataset in the data store, also used for the chart store.
  dataset: string
  // Thresholds available in the dataset.
  thresholds: number[]
  defaultThreshold: number
  units: string
}>()

const chartStore = useChartStore()

const thresholdInput = ref<number>(props.defaultThreshold)

const chartLabels = computed<Cmip6DaysAboveThresholdChartLabelsObj>(
  () =>
    chartStore.labels[props.dataset] as Cmip6DaysAboveThresholdChartLabelsObj
)

// Keys are indexes into cmip6DownscaledScenarioKeys and cmip6DownscaledEraKeys.
chartStore.labels[props.dataset] = {
  scenarios: {
    0: 'Historical',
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

// The response holds every threshold, and it's fetched once per location, so a
// new threshold doesn't require a fetch.
watch(
  thresholdInput,
  () => {
    chartStore.inputs[props.dataset] = {
      threshold: thresholdInput.value,
    }
  },
  { immediate: true }
)
</script>

<template>
  <div v-if="chartLabels">
    <div class="parameter mr-3">
      <label for="threshold" class="label">Threshold ({{ units }}):</label>
      <div class="select mb-5">
        <select id="threshold" v-model.number="thresholdInput">
          <option
            v-for="threshold in thresholds"
            :key="threshold"
            :value="threshold"
          >
            {{ threshold }}
          </option>
        </select>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.parameter {
  display: inline-block;
  vertical-align: top;
  select {
    background-color: $white-lighter;
  }
}
</style>
