<template>
  <ModalOverlay @close="$emit('close')">
    <h3>🗺️ 出门探险</h3>
    <div class="energy-bar-wrap">
      <span class="energy-label">⚡ 体力</span>
      <div class="energy-bar">
        <div class="energy-fill" :style="{ width: energy + '%' }"></div>
      </div>
      <span class="energy-value">{{ Math.round(energy) }}/100</span>
    </div>
    <div class="explore-grid">
      <div v-for="loc in locations" :key="loc.id"
        class="explore-item" :class="{ disabled: energy < loc.energyCost }"
        @click="energy >= loc.energyCost && $emit('explore', loc.id)">
        <span class="exp-icon">{{ loc.icon }}</span>
        <div class="exp-info">
          <div class="exp-name">{{ loc.name }}</div>
          <div class="exp-desc">{{ loc.desc }}</div>
        </div>
        <div class="exp-cost">⚡{{ loc.energyCost }}</div>
      </div>
    </div>
    <button class="modal-close" @click="$emit('close')">关闭</button>
  </ModalOverlay>
</template>

<script setup>
import { EXPLORE_LOCATIONS } from '../data/constants.js'
import ModalOverlay from './ModalOverlay.vue'

defineProps({ energy: Number })
defineEmits(['explore', 'close'])

const locations = EXPLORE_LOCATIONS
</script>

<style scoped>
.energy-bar-wrap {
  display: flex; align-items: center; gap: 8px;
  margin-bottom: 12px; padding: 8px 12px;
  background: rgba(255,235,59,0.1); border-radius: 10px;
}
.energy-label { font-size: 12px; font-weight: 600; color: #f57f17; }
.energy-bar {
  flex: 1; height: 8px; background: rgba(0,0,0,0.06);
  border-radius: 4px; overflow: hidden;
}
.energy-fill {
  height: 100%; border-radius: 4px;
  background: linear-gradient(90deg, #FFD740, #FF6F00);
  transition: width 0.3s;
}
.energy-value {
  font-family: 'Press Start 2P', monospace; font-size: 9px;
  color: #f57f17;
}
.explore-grid { display: flex; flex-direction: column; gap: 6px; }
.explore-item {
  display: flex; align-items: center; gap: 10px;
  padding: 12px; border: 2px solid rgba(0,0,0,0.06); border-radius: 12px;
  background: rgba(255,255,255,0.5); cursor: pointer;
  transition: all 0.2s;
}
.explore-item:hover { border-color: #66bb6a; background: rgba(102,187,106,0.1); transform: scale(1.02); }
.explore-item.disabled { opacity: 0.4; cursor: not-allowed; }
.explore-item.disabled:hover { border-color: rgba(0,0,0,0.06); background: rgba(255,255,255,0.5); transform: none; }
.exp-icon { font-size: 32px; flex-shrink: 0; }
.exp-info { flex: 1; }
.exp-name { font-size: 13px; font-weight: 600; color: #7b6b8a; }
.exp-desc { font-size: 10px; color: #9e9e9e; margin-top: 2px; }
.exp-cost {
  font-family: 'Press Start 2P', monospace; font-size: 10px;
  color: #f57f17; font-weight: 700; flex-shrink: 0;
}
</style>
