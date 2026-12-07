import { defineStore } from 'pinia'
const runtimeConfig = useRuntimeConfig()
const placesStore = usePlacesStore()

const endpoints: Record<string, string> = {
  elevation: '/elevation/point/',
  flammability: '/alfresco/flammability/local/',
  beetles: '/beetles/point/',
  cmip6Downscaled: '/cmip6_downscaled/point/',
  cmip6Monthly: '/cmip6/point/',
  indicatorsCmip6: '/indicators/cmip6/point/',
  degreeDaysBelow0: '/degree_days/below_zero/',
  heatingDegreeDays: '/degree_days/heating/',
  hydrology: '/hydrology/point/',
  indicators: '/indicators/base/point/',
  landfastSeaIce: '/landfastice/point/',
  freezingIndex: '/degree_days/freezing_index/',
  meanAnnualTemperature: '/temperature/',
  permafrost: '/permafrost/point/gipl/',
  precipitation: '/precipitation/point/',
  precipitationFrequency: '/precipitation/frequency/point/',
  seaIceConcentration: '/seaice/point/',
  temperature: '/temperature/point/',
  temperatureAnomalies: '/temperature_anomalies/point/',
  thawingIndex: '/degree_days/thawing_index/',
  vegType: '/alfresco/veg_type/local/',
  wetDaysPerYear: '/wet_days_per_year/all/point/',
  era5wrf: '/era5wrf/point/',
}

// Downscaled CMIP6 data comes straight from the Rasdaman coverages on zeus
// with WCS (see utils/downscaledCmip6.ts). Each dataset is one coverage at the
// selected location: a variable's daily climatology, or the days per year
// above or below each of a variable's thresholds, where thresholds are the
// coverage's thresholds.

const cmip6DownscaledRequests: Record<
  string,
  { coverage: string; thresholds?: number[] }
> = {
  cmip6HursClimatology: {
    coverage: 'cmip6_wrf_4km_hurs_daily_wcs_patch31d_30yr_crstephenson',
  },
  cmip6HursDaysAbove: {
    coverage: 'cmip6_wrf_4km_hurs_days_above_patch31d_30yr_crstephenson',
    thresholds: cmip6DownscaledThresholds.hurs,
  },
  cmip6HursminClimatology: {
    coverage: 'cmip6_wrf_4km_hursmin_daily_wcs_patch31d_30yr_crstephenson',
  },
  cmip6HursminDaysBelow: {
    coverage: 'cmip6_wrf_4km_hursmin_days_below_patch31d_30yr_crstephenson',
    thresholds: cmip6DownscaledThresholds.hursmin,
  },
  cmip6PrClimatology: {
    coverage: 'cmip6_wrf_4km_pr_daily_wcs_patch31d_30yr_crstephenson',
  },
  cmip6PrDaysAbove: {
    coverage: 'cmip6_wrf_4km_pr_days_above_patch31d_30yr_crstephenson',
    thresholds: cmip6DownscaledThresholds.pr,
  },
  cmip6SfcwindClimatology: {
    coverage: 'cmip6_wrf_4km_sfcwind_daily_wcs_patch31d_30yr_crstephenson',
  },
  cmip6SfcwindDaysAbove: {
    coverage: 'cmip6_wrf_4km_sfcwind_days_above_patch31d_30yr_crstephenson',
    thresholds: cmip6DownscaledThresholds.sfcwind,
  },
  cmip6TmaxClimatology: {
    coverage: 'cmip6_wrf_4km_tmax_daily_wcs_patch31d_30yr_crstephenson',
  },
  cmip6TmaxDaysAbove: {
    coverage: 'cmip6_wrf_4km_tmax_days_above_patch31d_30yr_crstephenson',
    thresholds: cmip6DownscaledThresholds.tmax,
  },
  cmip6TminClimatology: {
    coverage: 'cmip6_wrf_4km_tmin_daily_wcs_patch31d_30yr_crstephenson',
  },
  cmip6TminDaysBelow: {
    coverage: 'cmip6_wrf_4km_tmin_days_below_patch31d_30yr_crstephenson',
    thresholds: cmip6DownscaledThresholds.tmin,
  },
}

export const useDataStore = defineStore('data', () => {
  // Use "any" type since apiData will be used to store many different types of
  // data we will get from the API for different ARDAC items.
  const apiData: Ref<Record<string, any>> = ref({})
  const dataErrors: Ref<Record<string, boolean>> = ref({})
  const cuspObservations: Ref<CuspObservationFeatureCollection | null> =
    ref(null)
  const cuspObservationsLoading = ref(false)
  const cuspObservationsError = ref<string | null>(null)

  function clearCuspObservations() {
    cuspObservations.value = null
    cuspObservationsLoading.value = false
    cuspObservationsError.value = null
  }

  const fetchData = async (
    dataset: string,
    params: string = '',
    options: { lat?: number; lng?: number; key?: string } = {}
  ) => {
    const lat = options.lat ?? placesStore.latLng?.lat
    const lng = options.lng ?? placesStore.latLng?.lng

    if (lat === undefined || lng === undefined) {
      return // do not try
    }
    const storeKey = options.key ?? dataset
    apiData.value[storeKey] = null
    dataErrors.value[storeKey] = false
    let url = runtimeConfig.public.apiUrl + endpoints[dataset] + lat + '/' + lng

    if (params) {
      url += params
    }

    try {
      const response = await fetch(url)
      const data = await response.json()
      if (response.status === 200) {
        apiData.value[storeKey] = data
      } else {
        dataErrors.value[storeKey] = true
      }
    } catch (error) {
      dataErrors.value[storeKey] = true
    }
  }

  // Fetch one downscaled CMIP6 coverage at the selected location, for every
  // scenario and era (and, for threshold coverages, every threshold), keyed by
  // scenario, era, and month-day or threshold.
  const fetchCmip6DownscaledData = async (dataset: string) => {
    const latLng = placesStore.latLng
    if (!latLng) {
      return // do not try
    }
    apiData.value[dataset] = null
    dataErrors.value[dataset] = false
    const request = cmip6DownscaledRequests[dataset]

    try {
      const values = await fetchCmip6DownscaledPoint(
        request.coverage,
        latLng.lat,
        latLng.lng
      )
      // Ignore the response if a new location was chosen in the meantime.
      if (placesStore.latLng !== latLng) {
        return
      }
      const data = request.thresholds
        ? packageCmip6ThresholdDays(values, request.thresholds)
        : packageCmip6Climatology(values)
      if (data) {
        apiData.value[dataset] = data
      } else {
        dataErrors.value[dataset] = true
      }
    } catch (error) {
      if (placesStore.latLng === latLng) {
        dataErrors.value[dataset] = true
      }
    }
  }

  // Incremented on every request so a slow response for a previous location
  // can't overwrite the results for the current one.
  let cuspRequestId = 0

  async function fetchCuspObservations() {
    const location = placesStore.latLng
    const requestId = ++cuspRequestId

    clearCuspObservations()

    if (!location) return

    cuspObservationsLoading.value = true

    try {
      const response = await fetch(
        `${runtimeConfig.public.apiUrl}/cusp/point/${location.lat}/${location.lng}`
      )
      if (requestId !== cuspRequestId) return

      if (response.status >= 400 && response.status < 500) {
        cuspObservationsError.value =
          'CUSP observations are not available for this location. Try a location within the area covered by the map above.'
        return
      }

      if (!response.ok) {
        throw new Error(`CUSP request failed with status ${response.status}`)
      }

      const observations =
        (await response.json()) as CuspObservationFeatureCollection
      if (requestId !== cuspRequestId) return
      cuspObservations.value = observations
    } catch {
      if (requestId !== cuspRequestId) return
      cuspObservationsError.value =
        'The CUSP data service is not responding right now. Please try again later.'
    } finally {
      if (requestId === cuspRequestId) {
        cuspObservationsLoading.value = false
      }
    }
  }

  return {
    fetchData,
    fetchCmip6DownscaledData,
    apiData,
    dataErrors,
    cuspObservations,
    cuspObservationsLoading,
    cuspObservationsError,
    clearCuspObservations,
    fetchCuspObservations,
  }
})
