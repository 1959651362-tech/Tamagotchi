<template>
  <div class="info-bars">
    <div class="info-bar-box">
      <div class="info-label"><span>进化</span><span>{{ stageLabel }}</span></div>
      <div class="info-bar">
        <div class="info-fill evo-fill" :style="{ width: pet.evolutionProgress + '%' }"></div>
      </div>
    </div>
    <div class="info-bar-box">
      <div class="info-label"><span>寿命</span><span>{{ Math.round(pet.lifeSpan) }}%</span></div>
      <div class="info-bar">
        <div :class="lifeFillClass" :style="{ width: pet.lifeSpan + '%' }"></div>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  pet: Object,
  stageLabel: String,
  lifeFillClass: String
})
</script>
