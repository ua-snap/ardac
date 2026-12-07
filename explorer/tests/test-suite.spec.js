import { test, expect } from '@playwright/test'

const url = 'http://localhost:3000'

test('Check header links and front page', async ({ page }) => {
  await page.goto(url)
  await page.setViewportSize({ width: 1728, height: 1078 })
  await page.waitForSelector('h1:has-text("Arctic Data Collaborative")')

  await page.waitForSelector('a:has-text("Home")')
  await page.waitForSelector('a:has-text("About")')
  await page.waitForSelector('a:has-text("People")')

  await page.waitForSelector(
    'div:has-text("email: uaf-snap-data-tools@alaska.edu")'
  )

  await page.waitForSelector(
    'div > p:has-text("The Arctic Data Collaborative (ARDAC) provides highly-curated, relevant Arctic datasets, streamlined data access and visualizations to support research in the North.")'
  )
})

test('Check about page', async ({ page }) => {
  await page.goto(url)
  await page.setViewportSize({ width: 1728, height: 1078 })
  await page.waitForSelector('h1:has-text("Arctic Data Collaborative")')
  await page.click('a:has-text("About")')
  await page.waitForSelector('h2:has-text("About ARDAC")')

  await page.waitForSelector(
    'p:has-text("ARDAC exists to remove these barriers. We do the hard work behind the scenes")'
  )

  await page.waitForSelector(
    'p:has-text("Unless otherwise specified by source providers, all data available through this tool are available through the Creative Commons Attribution 4.0 International (CC by 4.0).")'
  )
})

test('Check people page', async ({ page }) => {
  await page.goto(url)
  await page.setViewportSize({ width: 1728, height: 1078 })
  await page.waitForSelector('h1:has-text("Arctic Data Collaborative")')
  await page.click('a:has-text("People")')
  await page.waitForSelector('h2:has-text("People")')

  await page.waitForSelector(
    'p:has-text("The Arctic Data Collaborative is increasing access to high quality climate information for the Arctic by partnering with experts committed to accessible data and trans-disciplinary research.")'
  )

  await page.waitForSelector('h3:has-text("Peter Bieniek")')

  await page.waitForSelector(
    'p:has-text("I am an expert in Alaska climatology, climate variability and change, dynamical downscaling, and regional climate.")'
  )

  // The first card invites collaborators to get in touch.
  const invite = page.locator('.people-grid .cell').first()
  await expect(invite.locator('h3')).toHaveText('YOU!!')
  await expect(
    invite.locator('a[href="mailto:uaf-snap-data-tools@alaska.edu"]')
  ).toBeVisible()

  // Cards show a role and link to the items each person worked on.
  const fresco = page.locator('#nancy-fresco')
  await expect(fresco.locator('.role')).toHaveText('Network Coordinator, SNAP')
  await expect(fresco.locator('a:has-text("Flammability")')).toBeVisible()
})

test('Check Climate Stripes story page', async ({ page }) => {
  await page.goto(url)
  await page.setViewportSize({ width: 1728, height: 1078 })
  await page.waitForSelector('h1:has-text("Arctic Data Collaborative")')
  await page.waitForSelector('nav.tagbar > ul > li > a:has-text("Temperature")')

  await page.click('nav.tagbar > ul > li > a:has-text("Temperature")')
  await page.waitForTimeout(500)
  await expect(page.locator('h2')).toHaveText('Temperature')

  await page.click('a:has-text("Climate Stripes: What Might the Future Hold?")')

  await expect(page.locator('section > div > h2')).toHaveText(
    'Climate Stripes: What Might the Future Hold?'
  )

  await expect(page.locator('figure > img')).toBeVisible()

  await expect(page.locator('#gimme')).toBeVisible()
  await page.fill('#gimme', 'Fairbanks')
  await page.click('#autoComplete_result_0')
  await expect(page.locator('#model')).toBeVisible()
  await expect(page.locator('#chart > div > div')).toBeVisible()
})

test('Check 1989 Cold Snap story page', async ({ page }) => {
  await page.goto(url)
  await page.setViewportSize({ width: 1728, height: 1078 })
  await page.waitForSelector('h1:has-text("Arctic Data Collaborative")')
  await page.waitForSelector('nav.tagbar > ul > li > a:has-text("Temperature")')

  await page.click('nav.tagbar > ul > li > a:has-text("Temperature")')
  await page.waitForTimeout(500)
  await expect(page.locator('h2')).toHaveText('Temperature')

  await page.click('a:has-text("1989 Alaska Cold Snap")')

  await expect(page.locator('section > div > h2')).toHaveText(
    '1989 Alaska Cold Snap'
  )

  await expect(page.locator('figure > img').first()).toBeVisible()

  await expect(page.locator('table >> text=Nome')).toBeVisible()
  await expect(page.locator('table >> text=-54°F')).toBeVisible()

  // Names under "People behind this work" link to their People page cards.
  await expect(
    page.locator('h3:has-text("People behind this work")')
  ).toBeVisible()
  await page.click('h4 > a:has-text("Rick Thoman")')
  await expect(page).toHaveURL(/\/people#rick-thoman$/)
  await expect(page.locator('#rick-thoman')).toBeInViewport()
})

test('Check Temperature tag -> Summer Days page', async ({ page }) => {
  await page.goto(url)
  await page.setViewportSize({ width: 1728, height: 1078 })
  await page.waitForSelector('h1:has-text("Arctic Data Collaborative")')
  await page.waitForSelector('nav.tagbar > ul > li > a:has-text("Temperature")')

  await page.click('nav.tagbar > ul > li > a:has-text("Temperature")')
  await page.waitForTimeout(500)
  await expect(page.locator('h2')).toHaveText('Temperature')

  // Explainers come first, then data X-rays in alphabetical order.
  await expect(page.locator('main h3.title')).toHaveText([
    'Demonstrations & Explainers',
    'Data X-rays',
  ])

  await page.click('a:has-text("Summer Days")')

  await expect(page.locator('section > div > h2')).toHaveText('Summer Days')

  await expect(page.locator('#summer_days')).toBeVisible()

  await expect(page.locator('#gimme')).toBeVisible()
  await page.fill('#gimme', 'Fairbanks')
  await page.click('#autoComplete_result_0')
  await page.waitForSelector('button:has-text("Pick a new place")')
  await page.waitForSelector('div > label:has-text("RCP 4.5")')
  await page.waitForSelector('div > label:has-text("RCP 8.5")')

  await expect(page.locator('#chart > div > div')).toBeVisible()
})

test('Check Precipitation tag -> Precipitation Frequency page', async ({
  page,
}) => {
  await page.goto(url)
  await page.setViewportSize({ width: 1728, height: 1078 })
  await page.waitForSelector('h1:has-text("Arctic Data Collaborative")')
  await page.click('nav.tagbar > ul > li > a:has-text("Precipitation")')
  await page.waitForTimeout(500)
  await expect(page.locator('h2')).toHaveText('Precipitation')

  await page.click('a:has-text("Precipitation Frequency")')

  await expect(page.locator('section > div > h2')).toHaveText(
    'Precipitation Frequency'
  )

  await expect(page.locator('#pf')).toBeVisible()

  await expect(page.locator('#gimme')).toBeVisible()
  await page.fill('#gimme', 'Fairbanks')
  await page.click('#autoComplete_result_0')
  await page.waitForSelector('button:has-text("Pick a new place")')
  await expect(page.locator('#duration')).toBeVisible()
  await expect(page.locator('#return-interval')).toBeVisible()
  await expect(page.locator('#chart > div > div')).toBeVisible()
})

test('Check Wildfire tag -> Flammability page', async ({ page }) => {
  await page.goto(url)
  await page.setViewportSize({ width: 1728, height: 1078 })
  await page.waitForSelector('h1:has-text("Arctic Data Collaborative")')
  await page.click('nav.tagbar > ul > li > a:has-text("Wildfire")')
  await page.waitForTimeout(500)
  await expect(page.locator('h2')).toHaveText('Wildfire')

  await page.click('a:has-text("Flammability")')

  await expect(page.locator('section > div > h2')).toHaveText('Flammability')

  await expect(page.locator('#flammability')).toBeVisible()

  await expect(page.locator('#gimme')).toBeVisible()
  await page.fill('#gimme', 'Fairbanks')
  await page.click('#autoComplete_result_0')
  await page.waitForSelector('button:has-text("Pick a new place")')
  await expect(page.locator('#model')).toBeVisible()
  await expect(page.locator('#scenario')).toBeVisible()
  await expect(page.locator('#chart > div > div')).toBeVisible()
})

test('Check Sea Ice tag -> Sea Ice Concentration page', async ({ page }) => {
  await page.goto(url + '/tag/Sea Ice')
  await page.setViewportSize({ width: 1728, height: 1078 })
  await expect(page.locator('h2')).toHaveText('Sea Ice')

  await page.click('a:has-text("Sea Ice Concentration")')

  await expect(page.locator('section > div > h2')).toHaveText(
    'Sea Ice Concentration'
  )

  await expect(page.locator('#sea_ice_concentration')).toBeVisible()

  await expect(page.locator('#gimme')).toBeVisible()
  await page.fill('#gimme', 'Utq')
  await page.click('#autoComplete_result_0')
  await page.waitForSelector('button:has-text("Pick a new place")')
  await expect(page.locator('#year')).toBeVisible()
  await expect(page.locator('#chart > div > div')).toBeVisible()
})

test('Check Permafrost tag -> Ground Temperature page', async ({ page }) => {
  await page.goto(url)
  await page.setViewportSize({ width: 1728, height: 1078 })
  await page.waitForSelector('h1:has-text("Arctic Data Collaborative")')
  await page.click('nav.tagbar > ul > li > a:has-text("Permafrost")')
  await page.waitForTimeout(500)
  await expect(page.locator('h2')).toHaveText('Permafrost')

  // CUSP is a community dataset, so it sits above the data X-rays.
  await expect(page.locator('main h3.title')).toHaveText([
    /Community/,
    'Data X-rays',
  ])
  await expect(page.locator('.community-item h4')).toHaveText(
    'CUSP: CommUnity near-Surface Permafrost Observations'
  )

  await page.click('a:has-text("Ground Temperature")')

  await expect(page.locator('section > div > h2')).toHaveText(
    'Ground Temperature'
  )

  await expect(page.locator('#magt')).toBeVisible()

  await expect(page.locator('#gimme')).toBeVisible()
  await page.fill('#gimme', 'Fairbanks')
  await page.click('#autoComplete_result_0')
  await page.waitForSelector('button:has-text("Pick a new place")')
  await expect(page.locator('#scenario')).toBeVisible()
  await expect(page.locator('#magtsurface-chart')).toBeVisible()
  await expect(page.locator('#magt1m-chart')).toBeVisible()
  await expect(page.locator('#magt2m-chart')).toBeVisible()
  await expect(page.locator('#magt3m-chart')).toBeVisible()
  await expect(page.locator('#magt4m-chart')).toBeVisible()
  await expect(page.locator('#magt5m-chart')).toBeVisible()
})

test('Check Hydrology tag -> Evapotranspiration page', async ({ page }) => {
  await page.goto(url)
  await page.setViewportSize({ width: 1728, height: 1078 })
  await page.waitForSelector('h1:has-text("Arctic Data Collaborative")')
  await page.waitForSelector('nav.tagbar > ul > li > a:has-text("Hydrology")')

  await page.click('nav.tagbar > ul > li > a:has-text("Hydrology")')
  await page.waitForTimeout(500)
  await expect(page.locator('h2')).toHaveText('Hydrology')

  // Hydrology has no explainers, so only the data X-rays section shows.
  await expect(page.locator('main h3.title')).toHaveText(['Data X-rays'])

  await page.click('a:has-text("Evapotranspiration")')

  await expect(page.locator('section > div > h2')).toHaveText(
    'Evapotranspiration'
  )

  await expect(page.locator('#evap')).toBeVisible()

  await expect(page.locator('#gimme')).toBeVisible()
  await page.fill('#gimme', 'Fairbanks')
  await page.click('#autoComplete_result_0')
  await page.waitForSelector('button:has-text("Pick a new place")')
  await expect(page.locator('#model')).toBeVisible()
  await expect(page.locator('#scenario')).toBeVisible()
  await expect(page.locator('#month')).toBeVisible()
  await expect(page.locator('#evap-chart')).toBeVisible()
})

test('Check Snow tag -> Spruce Beetles page', async ({ page }) => {
  await page.goto(url)
  await page.setViewportSize({ width: 1728, height: 1078 })
  await page.waitForSelector('h1:has-text("Arctic Data Collaborative")')
  await page.waitForSelector('nav.tagbar > ul > li > a:has-text("Snow")')

  await page.click('nav.tagbar > ul > li > a:has-text("Snow")')
  await page.waitForTimeout(500)
  await expect(page.locator('h2')).toHaveText('Snow')

  await page.click('a:has-text("Climate Protection from Spruce Beetles")')

  await expect(page.locator('section > div > h2')).toHaveText(
    'Climate Protection from Spruce Beetles'
  )

  await expect(page.locator('#beetles')).toBeVisible()

  await expect(page.locator('#gimme')).toBeVisible()
  await page.fill('#gimme', 'Fairbanks')
  await page.click('#autoComplete_result_0')
  await page.waitForSelector('button:has-text("Pick a new place")')
  await expect(page.locator('#snowpack')).toBeVisible()
  await expect(page.locator('#scenario')).toBeVisible()
  await expect(page.locator('table')).toBeVisible()
})

test('Check Temperature tag -> Temperature, CMIP6 page', async ({ page }) => {
  await page.goto(url)
  await page.setViewportSize({ width: 1728, height: 1078 })
  await page.waitForSelector('h1:has-text("Arctic Data Collaborative")')
  await page.waitForSelector('nav.tagbar > ul > li > a:has-text("Temperature")')

  await page.click('nav.tagbar > ul > li > a:has-text("Temperature")')
  await page.waitForTimeout(500)
  await expect(page.locator('h2')).toHaveText('Temperature')

  await page.click('a:has(h4:text-is("Temperature, CMIP6"))')

  await expect(page.locator('section > div > h2')).toHaveText(
    'Temperature, CMIP6'
  )

  await expect(page.locator('#tas')).toBeVisible()

  await expect(page.locator('#gimme')).toBeVisible()
  await page.fill('#gimme', 'Fairbanks')
  await page.click('#autoComplete_result_0')
  await page.waitForSelector('button:has-text("Pick a new place")')
  await expect(page.locator('#model')).toBeVisible()
  await expect(page.locator('#scenario')).toBeVisible()
  await expect(page.locator('#month')).toBeVisible()
  await expect(page.locator('#tas-chart')).toBeVisible()
  await expect(page.locator('#tasmax-chart')).toBeVisible()
  await expect(page.locator('#tasmin-chart')).toBeVisible()
})

test('Check Precipitation tag -> Precipitation, CMIP6 page', async ({
  page,
}) => {
  await page.goto(url)
  await page.setViewportSize({ width: 1728, height: 1078 })
  await page.waitForSelector('h1:has-text("Arctic Data Collaborative")')
  await page.click('nav.tagbar > ul > li > a:has-text("Precipitation")')
  await page.waitForTimeout(500)
  await expect(page.locator('h2')).toHaveText('Precipitation')

  await page.click('a:has(h4:text-is("Precipitation, CMIP6"))')

  await expect(page.locator('section > div > h2')).toHaveText(
    'Precipitation, CMIP6'
  )

  await expect(page.locator('#snow_melt')).toBeVisible()

  await expect(page.locator('#gimme')).toBeVisible()
  await page.fill('#gimme', 'Fairbanks')
  await page.click('#autoComplete_result_0')
  await page.waitForSelector('button:has-text("Pick a new place")')
  await expect(page.locator('#model')).toBeVisible()
  await expect(page.locator('#scenario')).toBeVisible()
  await expect(page.locator('#month')).toBeVisible()
  await expect(page.locator('#pr-chart')).toBeVisible()
})

test('Check Temperature tag -> Maximum Temperature, Downscaled CMIP6 page', async ({
  page,
}) => {
  await page.goto(url)
  await page.setViewportSize({ width: 1728, height: 1078 })
  await page.waitForSelector('h1:has-text("Arctic Data Collaborative")')
  await page.waitForSelector('nav.tagbar > ul > li > a:has-text("Temperature")')

  await page.click('nav.tagbar > ul > li > a:has-text("Temperature")')
  await page.waitForTimeout(500)
  await expect(page.locator('h2')).toHaveText('Temperature')

  await page.click('a:has(h4:text-is("Maximum Temperature, Downscaled CMIP6"))')

  await expect(page.locator('section > div > h2')).toHaveText(
    'Maximum Temperature, Downscaled CMIP6'
  )

  // Two grids of maps, where each SSP row has the historical map followed by
  // two projected eras.
  await expect(page.locator('.leaflet-container')).toHaveCount(24)
  await expect(
    page.getByRole('region', { name: 'Map of 1981–2010, Historical' })
  ).toHaveCount(8)
  await expect(
    page.locator('h3:has-text("Days per year above 25°C")')
  ).toBeVisible()
  await expect(
    page.getByRole('region', { name: 'Map of 2071–2100, SSP5-8.5' })
  ).toHaveCount(2)

  await expect(page.locator('#gimme')).toBeVisible()
  await page.fill('#gimme', 'Fairbanks')
  await page.click('#autoComplete_result_0')
  await page.waitForSelector('button:has-text("Pick a new place")')
  await expect(page.locator('#tmax-climatology-chart')).toBeVisible()
  await expect(page.locator('#tmax-scenario')).toHaveValue('4')
  await expect(page.locator('#tmax-era')).toHaveValue('2')
  // The historical line is always shown, so it isn't an option.
  await expect(page.locator('#tmax-scenario option')).toHaveText([
    'SSP1-2.6',
    'SSP2-4.5',
    'SSP3-7.0',
    'SSP5-8.5',
  ])
  await expect(page.locator('#tmax-era option')).toHaveText([
    '2041–2070',
    '2071–2100',
  ])
  await expect(page.locator('#tmax-climatology-chart .legendtext')).toHaveText([
    '1981–2010, Modeled Baseline',
    '2071–2100, SSP5-8.5 (7-Model Average)',
    'Range of 13 models',
  ])
  await expect(page.locator('#threshold')).toHaveValue('25')
  const table = page.getByRole('table', {
    name: 'Days per year above threshold',
  })
  await expect(table).toBeVisible()
  await expect(table.locator('caption')).toContainText('Threshold: 25°C')
  await expect(table.locator('tbody tr')).not.toHaveCount(0)

  await page.selectOption('#threshold', '22')
  await expect(
    page.locator('h3:has-text("Days per year above 22°C")')
  ).toBeVisible()
  await expect(table.locator('caption')).toContainText('Threshold: 22°C')
})

// Pages with a variable's daily climatologies have a grid of maps of the
// variable (such as its annual or seasonal mean) and a chart through the
// year (variable is the chart's ID prefix, and the legend is for its default
// SSP5-8.5, 2071-2100). Every page has a grid of maps of days above or below a
// threshold, a threshold menu, and a table for the selected location. days is
// what follows "Days per year" in their titles, e.g. "above", or "in the fire
// season (May–August) below" where only fire season days are counted.
for (const [slug, title, days, threshold, variable, legend] of [
  [
    'downscaled-cmip6-tasmin',
    'Minimum Temperature, Downscaled CMIP6',
    'below',
    '−26°C',
    'tmin',
    ['7-Model Average', 'Range of 11 models'],
  ],
  [
    'downscaled-cmip6-hurs',
    'Relative Humidity, Downscaled CMIP6',
    'in the storm season (August–November) above',
    '80%',
    'hurs',
    ['7-Model Average', 'Range of 12 models'],
  ],
  [
    'downscaled-cmip6-hursmin',
    'Minimum Relative Humidity, Downscaled CMIP6',
    'in the fire season (May–August) below',
    '20%',
    'hursmin',
    ['4-Model Average', 'Range of 6 models'],
  ],
  [
    'downscaled-cmip6-pr',
    'Heavy Precipitation, Downscaled CMIP6',
    'above',
    '20 mm',
    'pr',
    ['7-Model Average', 'Range of 12 models'],
  ],
  [
    'downscaled-cmip6-sfcwind',
    'Wind Speed, Downscaled CMIP6',
    'above',
    '12 m/s',
    'sfcwind',
    ['7-Model Average', 'Range of 10 models'],
  ],
]) {
  test(`Check ${title} page`, async ({ page }) => {
    await page.goto(url + '/item/' + slug)
    await page.setViewportSize({ width: 1728, height: 1078 })
    await expect(page.locator('section > div > h2')).toHaveText(title)

    await expect(page.locator('.leaflet-container')).toHaveCount(
      variable ? 24 : 12
    )
    await expect(
      page.locator(`h3:has-text("Days per year ${days} ${threshold}")`)
    ).toBeVisible()

    await page.fill('#gimme', 'Fairbanks')
    await page.click('#autoComplete_result_0')
    await page.waitForSelector('button:has-text("Pick a new place")')
    if (variable) {
      await expect(page.locator(`#${variable}-climatology-chart`)).toBeVisible()
      await expect(page.locator(`#${variable}-scenario`)).toHaveValue('4')
      await expect(page.locator(`#${variable}-era`)).toHaveValue('2')
      const legendText = page.locator(
        `#${variable}-climatology-chart .legendtext`
      )
      await expect(legendText.nth(1)).toContainText(legend[0])
      await expect(legendText.nth(2)).toHaveText(legend[1])
    }
    const table = page.getByRole('table', {
      name: `Days per year ${days} threshold`,
    })
    await expect(table).toBeVisible()
    await expect(table.locator('caption')).toContainText(
      'Threshold: ' + threshold
    )
    await expect(table.locator('tbody tr')).toHaveCount(5)
  })
}

test('Check CUSP permafrost observations page', async ({ page }) => {
  // Stub the CUSP API so this test does not depend on live data.
  await page.route('**/cusp/point/**', route =>
    route.fulfill({
      json: {
        type: 'FeatureCollection',
        numberMatched: 1284,
        numberReturned: 1,
        features: [
          {
            type: 'Feature',
            id: 'test.1',
            geometry: { type: 'Point', coordinates: [-147.72, 64.84] },
            properties: {
              cusp_obs_id: 'test-1',
              source: 'test_source',
              citation: 'Test citation.',
              site_id: 'TEST-SITE',
              observation_date: '2019-08-21',
              method_label: 'Soil Pit',
              pf_observed_label: 'No permafrost observed',
              thaw_depth_cm: null,
              pf_depth_cm: null,
              obs_limit_cm: 150,
              quality_flags: null,
            },
          },
        ],
        quality_flag_definitions: {},
      },
    })
  )

  await page.goto(url + '/item/cusp-permafrost-observations')
  await page.setViewportSize({ width: 1728, height: 1078 })

  await expect(page.locator('section > div > h2')).toHaveText(
    'The CommUnity near-Surface Permafrost (CUSP) Dataset'
  )
  await expect(page.locator('a:has-text("Download from Zenodo")')).toBeVisible()
  await expect(page.locator('.layer.active')).toHaveText(
    /Permafrost Observed\?/
  )

  await page.fill('#gimme', '64.84, -147.72')
  await page.click('button:has-text("Get data for")')

  await expect(page.locator('#cusp-nearby-observations')).toHaveText(
    'CUSP observations near 64.84, -147.72'
  )
  await expect(
    page.locator('p:has-text("1,284 CUSP observations were found")')
  ).toBeVisible()
  await expect(page.locator('table td:has-text("Limit: 150 cm")')).toBeVisible()
  await expect(page.locator('a[href="#cusp-presence-absence"]')).toBeVisible()
  await expect(page.locator('a:has-text("Download as CSV")')).toBeVisible()
  await expect(
    page.locator('code:has-text("test_source")').last()
  ).toBeVisible()
})

test('Check CUSP USGS basemap and close zoom', async ({ page }) => {
  const basemapRequests = []
  const observationRequests = []
  page.on('request', request => {
    const requestUrl = new URL(request.url())
    if (requestUrl.hostname === 'basemap.nationalmap.gov') {
      basemapRequests.push(requestUrl)
    }
    if (requestUrl.searchParams.get('layers') === 'cusp_observations') {
      observationRequests.push(requestUrl)
    }
  })

  await page.goto(url + '/item/cusp-permafrost-observations')
  const map = page.locator('#cusp_pf_binary')
  await expect(map).toHaveAccessibleName('Map of Permafrost Observed?')
  await expect(
    map.getByRole('link', { name: 'USGS The National Map' })
  ).toBeVisible()

  const zoomIn = map.getByRole('button', { name: 'Zoom in', exact: true })
  // Exercise the real zoom control, including keyboard access, to the limit.
  for (let zoom = 5; zoom <= 16; zoom++) {
    await zoomIn.focus()
    await zoomIn.press('Enter')
    await expect
      .poll(() =>
        basemapRequests.some(requestUrl =>
          requestUrl.pathname.includes(`/USGSTopo/MapServer/tile/${zoom}/`)
        )
      )
      .toBeTruthy()
    await expect(map.locator('.leaflet-map-pane')).not.toHaveClass(
      /leaflet-zoom-anim/
    )
  }
  await expect(zoomIn).toHaveAttribute('aria-disabled', 'true')

  // The observation overlay must use the basemap's Web Mercator projection.
  await expect
    .poll(() =>
      observationRequests.some(
        requestUrl => requestUrl.searchParams.get('crs') === 'EPSG:3857'
      )
    )
    .toBeTruthy()

  await page.getByRole('button', { name: 'Observation Method' }).focus()
  await page.getByRole('button', { name: 'Observation Method' }).press('Enter')
  await expect(map).toHaveAccessibleName('Map of Observation Method')
  await expect
    .poll(() =>
      observationRequests.some(
        requestUrl =>
          requestUrl.searchParams.get('styles')?.trim() ===
            'cusp_observation_method' &&
          requestUrl.searchParams.get('crs') === 'EPSG:3857'
      )
    )
    .toBeTruthy()
  await expect(map.locator('.legend')).toContainText('Ground Probe')
})

test('Check footer', async ({ page }) => {
  await page.goto(url)
  await page.setViewportSize({ width: 1728, height: 1078 })
  await page.waitForSelector('h1:has-text("Arctic Data Collaborative")')

  await page.waitForSelector(
    'div > footer > div > p:has-text("Made by the Scenarios Network for Alaska + Arctic Planning located at the International Arctic Research Center.")'
  )

  await page.waitForSelector(
    'div > footer > div > p:has-text("Funding & guidance provided by the Data Management Program, Climate and Environmental Sciences Division, US Department of Energy and the USGS Alaska Climate Adaptation Science Center.")'
  )
  await page.waitForSelector(
    'div > footer > div > p.lighter:has-text("Please contact uaf-snap-data-tools@alaska.edu with questions or comments.")'
  )

  const currentYear = new Date().getFullYear().toString()
  await page.waitForSelector(
    `div > footer > div > p:nth-child(4):has-text("Copyright © ${currentYear} University of Alaska Fairbanks. All rights reserved. The University of Alaska is an Equal Opportunity/Equal Access Employer and Educational Institution. The University is committed to a policy of non-discrimination against individuals on the basis of any legally protected status.")`
  )
})

test('Check accessibility basics', async ({ page }) => {
  await page.goto(url + '/item/temperature-cmip6')
  await page.setViewportSize({ width: 1728, height: 1078 })
  await page.waitForSelector('h1:has-text("Arctic Data Collaborative")')

  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page).toHaveTitle(/^Temperature, CMIP6 \| /)
  await expect(page.locator('main')).toHaveCount(1)
  await expect(page.locator('img:not([alt])')).toHaveCount(0)

  // The skip link moves keyboard focus past the navigation.
  await page.locator('a.skip-link').focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('main')).toBeFocused()

  // Map layers can be switched from the keyboard.
  const layer = page.locator('.layer').nth(1)
  await expect(layer).toHaveAttribute('aria-pressed', 'false')
  await layer.focus()
  await page.keyboard.press('Enter')
  await expect(layer).toHaveAttribute('aria-pressed', 'true')

  // The place search field is labelled.
  await expect(page.getByLabel('Get data for a community or by')).toHaveId(
    'gimme'
  )
})

test('Check Umami events are sent without a full page load', async ({
  page,
}) => {
  // Stub Umami before its script loads. This init script reruns on every full
  // page load, so the recorded events only survive client-side navigation.
  await page.addInitScript(() => {
    window.umamiEvents = []
    window.umami = {
      track: (name, data) => window.umamiEvents.push({ name, data }),
    }
  })

  await page.goto(url)
  await page.setViewportSize({ width: 1728, height: 1078 })
  await page.waitForSelector('h1:has-text("Arctic Data Collaborative")')
  await page.click('nav.tagbar > ul > li > a:has-text("Precipitation")')
  await page.waitForURL('**/tag/Precipitation')

  await page.click('a:has-text("Precipitation Frequency")')
  await page.waitForURL('**/item/precipitation-frequency')

  expect(await page.evaluate(() => window.umamiEvents)).toEqual([
    { name: 'Tagbar Clicked', data: { tag: 'Precipitation' } },
    { name: 'Item Clicked', data: { title: 'Precipitation Frequency' } },
  ])
})
