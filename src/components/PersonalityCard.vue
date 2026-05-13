<template>
  <div class="card">
    <div class="stat-label" style="margin-bottom:6px">性格</div>
    <div class="personality-tags">
      <span v-for="tag in personalityTags" :key="tag.name"
        :class="['ptag', { active: tag.active }]">
        {{ tag.name }} {{ tag.value }}
      </span>
    </div>
  </div>
</template>

<script setup>
defineProps({
  personalityTags: Array
})
</script>
