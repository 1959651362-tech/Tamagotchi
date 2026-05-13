<template>
  <div class="card log-card">
    <div class="log-title">📋 日志</div>
    <TransitionGroup name="log">
      <div v-for="entry in logs" :key="entry.id" class="log-entry">
        {{ entry.msg }}
      </div>
    </TransitionGroup>
  </div>
</template>

<script setup>
defineProps({
  logs: Array
})
</script>

<style scoped>
.log-enter-active {
  animation: fadeIn 0.3s ease;
}
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(-4px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
