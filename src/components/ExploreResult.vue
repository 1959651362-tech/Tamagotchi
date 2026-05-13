<template>
  <Teleport to="body">
    <div class="explore-result-overlay" @click.self="$emit('close')">
      <div class="explore-result-box" :class="result.type">
        <div class="er-icon">{{ result.icon }}</div>
        <div class="er-location">{{ result.locationName }}</div>
        <div class="er-msg">{{ result.msg }}</div>
        <div class="er-reward" v-if="result.reward">{{ result.reward }}</div>
        <button class="modal-confirm" @click="$emit('close')">确定</button>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
defineProps({ result: Object })
defineEmits(['close'])
</script>

<style scoped>
.explore-result-overlay {
  position: fixed; top: 0; left: 0; width: 100%; height: 100%;
  background: rgba(0,0,0,0.5); z-index: 65;
  display: flex; justify-content: center; align-items: center;
}
.explore-result-box {
  background: rgba(255,255,255,0.95); backdrop-filter: blur(20px);
  border-radius: 20px; padding: 28px 24px; text-align: center;
  max-width: 320px; width: 90%;
  border: 2px solid rgba(0,0,0,0.06);
  box-shadow: 0 12px 40px rgba(0,0,0,0.15);
  animation: popIn 0.3s ease;
}
.explore-result-box.danger { border-color: #ef5350; }
.explore-result-box.rare { border-color: #FFD740; }
.explore-result-box.npc { border-color: #66bb6a; }
@keyframes popIn {
  from { transform: scale(0.8); opacity: 0; }
  to { transform: scale(1); opacity: 1; }
}
.er-icon { font-size: 48px; margin-bottom: 8px; }
.er-location { font-size: 11px; color: #9e9e9e; margin-bottom: 4px; }
.er-msg { font-size: 14px; color: #7b6b8a; font-weight: 600; margin-bottom: 12px; line-height: 1.5; }
.er-reward {
  font-size: 13px; color: #ff9800; font-weight: 700;
  background: rgba(255,152,0,0.1); padding: 6px 16px;
  border-radius: 10px; display: inline-block; margin-bottom: 16px;
}
</style>
