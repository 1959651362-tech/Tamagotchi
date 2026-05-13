<template>
  <div class="card">
    <div class="stat-label" style="margin-bottom:6px">技能</div>
    <div v-for="skill in skillsList" :key="skill.id" class="skill-row">
      <span class="skill-name">{{ skill.icon }} {{ skill.name }}</span>
      <span class="skill-lv">Lv.{{ skill.level }}</span>
      <div class="skill-bar-wrap">
        <div class="skill-bar-fill" :style="{ width: skill.barWidth }"></div>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  skillsList: Array
})
</script>
