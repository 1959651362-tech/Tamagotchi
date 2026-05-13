<template>
  <div class="card">
    <div class="pet-name">{{ petDisplayName }}</div>
    <div class="pet-sub">{{ petSubText }}</div>
  </div>
</template>

<script setup>
defineProps({
  petDisplayName: String,
  petSubText: String
})
</script>
