<script setup lang="ts">
const props = defineProps<{
  grid: MapGrid
}>()
</script>

<template>
  <div>
    <h3 class="title is-4">{{ grid.title }}</h3>
    <div
      class="legend has-text-centered mb-5"
      role="group"
      :aria-label="grid.title + ' legend'"
    >
      <div
        v-for="item in grid.legend"
        :key="item.label"
        class="is-inline-flex is-align-items-center mx-3 my-1"
      >
        <div
          class="mr-2"
          :style="{
            backgroundColor: item.color,
            width: '20px',
            height: '20px',
            flexShrink: 0,
            border: '1px solid #666',
          }"
          aria-hidden="true"
        ></div>
        {{ item.label }}
      </div>
    </div>
    <div v-for="(row, rowIndex) in grid.rows" :key="rowIndex" class="columns">
      <div
        v-for="(layer, columnIndex) in row"
        :key="columnIndex"
        class="column"
      >
        <p class="has-text-centered mb-2">
          <strong>{{ layer.title }}</strong
          ><br />{{ layer.subtext }}
        </p>
        <!-- The historical map repeats, so map IDs come from the grid. -->
        <DownscaledCmip6Minimap
          :mapId="grid.id + '_' + rowIndex + '_' + columnIndex"
          :layer="layer"
        />
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
// The legend items are inline boxes in a centered block rather than flex
// items, so text-wrap: balance can even out the lines instead of leaving one
// or two items alone on the last line. On wide screens the side margins split
// the longer legends into two lines instead of one wide row.
.legend {
  text-wrap: balance;
  @include widescreen {
    margin-inline: 10%;
  }
}
</style>
