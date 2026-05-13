<template>
  <div class="time-weather">{{ timeName }} · {{ weatherName }}</div>
</template>

<script setup>
defineProps({
  timeName: String,
  weatherName: String
})
</script>
