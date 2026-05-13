<template>
  <div class="card">
    <div class="growth-row"><span class="growth-label">天数</span><span class="growth-value">{{ pet.days }}</span></div>
    <div class="growth-row"><span class="growth-label">体重</span><span class="growth-value">{{ Math.round(pet.weight) }}g</span></div>
    <div class="growth-row"><span class="growth-label">金币</span><span class="growth-value">{{ pet.coins }}</span></div>
    <div class="growth-row"><span class="growth-label">世代</span><span class="growth-value">第{{ pet.generation }}代</span></div>
  </div>
</template>

<script setup>
defineProps({
  pet: Object
})
</script>
