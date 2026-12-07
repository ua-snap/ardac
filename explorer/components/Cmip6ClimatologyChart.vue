<script lang="ts" setup>
import type { Data } from 'plotly.js-dist-min'
import { isProxy, toRaw } from 'vue'

const props = defineProps<{
  // Key of the dataset in the data store, also used for the chart store.
  dataset: string
  // Short name of the variable, e.g. tmax, used in the chart's ID.
  variable: string
  // Chart title, e.g. Daily Maximum Near-surface Air Temperature.
  label: string
  // Y-axis title without units, e.g. Daily Maximum Temperature.
  yAxisLabel: string
  units: string
  // Number of models in the 7ModelAvg and in the range of individual models,
  // indexed by scenario. Some models lack some variables or scenarios.
  averageModels: number[]
  rangeModels: number[]
}>()

const { $Plotly, $_ } = useNuxtApp()
const dataStore = useDataStore()
const placesStore = usePlacesStore()
const chartStore = useChartStore()

const apiData = computed<Cmip6DownscaledClimatology | null>(
  () => dataStore.apiData[props.dataset]
)
const latLng = computed<LatLngValue>(() => placesStore.latLng)

const chartLabels = computed<Cmip6ClimatologyChartLabelsObj>(
  () => chartStore.labels[props.dataset] as Cmip6ClimatologyChartLabelsObj
)
const chartInputs = computed<Cmip6ClimatologyChartInputsObj>(
  () => chartStore.inputs[props.dataset] as Cmip6ClimatologyChartInputsObj
)

const chartId = props.variable + '-climatology-chart'
const validChart = ref(true)

const doyToDateString = (doy: number) => {
  const year = 2025 // Can be any year, but not a leap year.
  const date = new Date(year, 0) // January 1st of the given year
  date.setDate(doy) // Add DOY as days offset
  const options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' }
  return date.toLocaleDateString('en-US', options)
}

const doys = $_.range(1, 365 + 1)
const dataLabels = doys.map((doy: number) => {
  return doyToDateString(doy)
})

const buildChart = () => {
  if (apiData.value && chartLabels.value && chartInputs.value) {
    let chartData = dataStore.apiData[props.dataset]

    // Unwrap for performance reasons
    if (isProxy(chartData)) {
      chartData = toRaw(chartData)
    }

    // The data is keyed by scenario, era, and month-day, and each day has the
    // minimum of the individual models, the 7ModelAvg, and the maximum of the
    // individual models. Month-days (e.g. 01-31) sort into day-of-year order.
    const scenario = chartInputs.value.scenario
    const era = chartInputs.value.era
    const climatology = chartData as Cmip6DownscaledClimatology
    const dailyStats = (scenarioIndex: number, eraIndex: number) => {
      const days =
        climatology[cmip6DownscaledScenarioKeys[scenarioIndex]]?.[
          cmip6DownscaledEraKeys[eraIndex]
        ] ?? {}
      return Object.keys(days)
        .sort()
        .map(monthDay => days[monthDay])
    }
    const days = dailyStats(scenario, era)
    const minValues = days.map(stats => stats.model_min)
    const avgValues = days.map(stats => stats['7ModelAvg'])
    const maxValues = days.map(stats => stats.model_max)

    // The historical run's 1981-2010 era is always shown, for comparison.
    const historicalValues = dailyStats(0, 0).map(stats => stats['7ModelAvg'])

    const name =
      chartLabels.value.eras[era] + ', ' + chartLabels.value.scenarios[scenario]
    const historicalName =
      chartLabels.value.eras[0] + ', ' + chartLabels.value.scenarios[0]
    const averageName = props.averageModels[scenario] + '-Model Average'
    const rangeName = 'Range of ' + props.rangeModels[scenario] + ' models'
    const unitsText = unitsSuffix(props.units)

    // Plotly leaves only a few pixels between legend entries and has no
    // setting for the gap, so legend names that aren't last end in
    // non-breaking spaces.
    const legendGap = '\u00a0'.repeat(6)

    // If there are no values at this location (e.g., over the ocean), then
    // this is not a valid chart. Hide the chart.
    if (avgValues.every(value => value == null)) {
      validChart.value = false
      return
    }

    // The model range is drawn as a ribbon by filling from the minimum
    // values up to the maximum values, behind the 7ModelAvg line. The
    // historical line has no ribbon.
    const traces: Data[] = [
      {
        x: doys,
        y: historicalValues,
        type: 'scatter',
        mode: 'lines',
        line: { color: '#444', dash: 'dash' },
        name: historicalName + legendGap,
        legendrank: 1,
        hoverlabel: { namelength: -1 },
        hovertemplate:
          '%{customdata}, ' +
          historicalName +
          ': %{y:.1f}' +
          unitsText +
          '<extra></extra>',
        customdata: dataLabels,
      },
      {
        x: doys,
        y: maxValues,
        type: 'scatter',
        mode: 'lines',
        line: { width: 0 },
        showlegend: false,
        hoverinfo: 'skip',
        name: 'Maximum of ' + props.rangeModels[scenario] + ' models',
      },
      {
        x: doys,
        y: minValues,
        type: 'scatter',
        mode: 'lines',
        fill: 'tonexty',
        fillcolor: 'rgba(128, 128, 128, 0.2)',
        line: { width: 0 },
        hoverinfo: 'skip',
        name: rangeName,
        legendrank: 3,
      },
      {
        x: doys,
        y: avgValues,
        type: 'scatter',
        mode: 'lines',
        line: { color: '#1f77b4' },
        name: name + ' (' + averageName + ')' + legendGap,
        legendrank: 2,
        hoverlabel: { namelength: -1 },
        hovertemplate:
          '%{customdata[0]}, ' +
          name +
          ': %{y:.1f}' +
          unitsText +
          '<br />' +
          rangeName +
          ': %{customdata[1]:.1f} to %{customdata[2]:.1f}' +
          unitsText +
          '<extra></extra>',
        customdata: $_.zip(dataLabels, minValues, maxValues),
      },
    ]

    // The full label is too long to fit along the y-axis.
    const yAxisLabel = props.yAxisLabel + ' (' + props.units + ')'

    // These numbers correspond to the 1st of each month in a non-leap year.
    let xTickVals = [1, 32, 60, 91, 121, 152, 182, 213, 244, 274, 305, 335]
    let xTickLabels = xTickVals.map((doy: number) => {
      return doyToDateString(doy)
    })

    const chartTitle = chartStore.getChartTitle(props.label)

    const titleText: string = chartStore.getTitleText({
      chartTitle,
      scenario: chartLabels.value.scenarios[chartInputs.value.scenario],
      year: chartLabels.value.eras[chartInputs.value.era],
    })

    const layout = getLayout(titleText, yAxisLabel, {
      tickangle: 45,
    })

    layout.xaxis = {
      tickmode: 'array',
      tickvals: xTickVals,
      ticktext: xTickLabels,
    }

    // A single row of legend entries below the chart, centered, in the order
    // of their legendrank. Plotly would otherwise reverse the order because
    // the chart has a filled area.
    layout.legend = {
      orientation: 'h',
      traceorder: 'normal',
      x: 0.5,
      y: -0.15,
      xanchor: 'center',
      yanchor: 'top',
    }

    const config = getConfig(chartTitle)

    $Plotly.newPlot(chartId, traces, layout, config)
  }
}

const purgeChart = () => {
  if (validChart.value) {
    $Plotly.purge(chartId)
  }
}

watch([apiData, chartLabels, chartInputs], async () => {
  purgeChart()

  // Need to wait until nextTick to trigger v-if of the chart div.
  validChart.value = true
  await nextTick()

  if (apiData.value) {
    buildChart()
  }
})

watch(latLng, async () => {
  purgeChart()
})

onUnmounted(() => {
  dataStore.apiData[props.dataset] = null
})
</script>

<template>
  <div :id="chartId" v-if="validChart"></div>
</template>
