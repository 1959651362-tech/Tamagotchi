<template>
  <div class="card">
    <div class="stat-row">
      <div class="stat-icon mood">😊</div>
      <div class="stat-info">
        <div class="stat-label">心情</div>
        <div class="stat-bar">
          <div :class="['stat-fill', 'mood', { low: pet.mood < 30 }]" :style="{ width: pet.mood + '%' }"></div>
        </div>
      </div>
      <div class="stat-value">{{ Math.round(pet.mood) }}</div>
    </div>
    <div class="stat-row">
      <div class="stat-icon hunger">🍔</div>
      <div class="stat-info">
        <div class="stat-label">饱食</div>
        <div class="stat-bar">
          <div :class="['stat-fill', 'hunger', { low: pet.hunger < 30 }]" :style="{ width: pet.hunger + '%' }"></div>
        </div>
      </div>
      <div class="stat-value">{{ Math.round(pet.hunger) }}</div>
    </div>
    <div class="stat-row">
      <div class="stat-icon health">💚</div>
      <div class="stat-info">
        <div class="stat-label">健康</div>
        <div class="stat-bar">
          <div :class="['stat-fill', 'health', { low: pet.health < 30 }]" :style="{ width: pet.health + '%' }"></div>
        </div>
      </div>
      <div class="stat-value">{{ Math.round(pet.health) }}</div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  pet: Object
})
</script>
