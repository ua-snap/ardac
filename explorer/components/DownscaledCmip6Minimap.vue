<script setup lang="ts">
import { useMapStore } from '~/stores/map'
const mapStore = useMapStore()

const props = defineProps<{
  mapId: string
  layer: MapLayer
  crs?: string
}>()

async function showLayer() {
  await nextTick() // so this doesn't fire before the map DOM is ready
  mapStore.toggleLayer({
    layer: props.layer,
    mapId: props.mapId,
  })
}

onMounted(showLayer)

// Redraw the map when the layer changes, e.g. a new threshold.
watch(() => props.layer, showLayer)
</script>

<!--
  The wrapper keeps the map square. Placed directly in a column, the map's
  100% height stretches to the height of the whole row.
-->
<template>
  <div>
    <Map :mapId="mapId" :crs="crs" mini />
  </div>
</template>
