<template>
  <ModalOverlay @close="$emit('close')">
    <h3>🎨 房间主题</h3>
    <div class="theme-grid">
      <div v-for="t in themes" :key="t.id"
        class="theme-item" :class="{ selected: current === t.id }"
        @click="$emit('setTheme', t.id)">
        <div class="theme-preview" :style="{ background: t.bgColor, borderColor: current === t.id ? '#7c4dff' : 'rgba(0,0,0,0.06)' }">
          <div class="theme-wall" :style="{ background: t.wallColor }"></div>
          <div class="theme-floor" :style="{ background: t.floorColor }"></div>
        </div>
        <div class="theme-name">{{ t.icon }} {{ t.name }}</div>
        <div class="theme-price" v-if="t.price > 0 && current !== t.id">💰{{ t.price }}</div>
        <div class="theme-owned" v-else-if="current === t.id">✅ 当前</div>
        <div class="theme-owned" v-else>免费</div>
      </div>
    </div>
    <button class="modal-close" @click="$emit('close')">关闭</button>
  </ModalOverlay>
</template>

<script setup>
import { ROOM_THEMES } from '../data/constants.js'
import ModalOverlay from './ModalOverlay.vue'

defineProps({ current: String })
defineEmits(['setTheme', 'close'])

const themes = ROOM_THEMES
</script>

<style scoped>
.theme-grid {
  display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px;
  max-height: 300px; overflow-y: auto;
}
.theme-item {
  padding: 10px; border: 2px solid rgba(0,0,0,0.06); border-radius: 12px;
  background: rgba(255,255,255,0.5); cursor: pointer; text-align: center;
  transition: all 0.2s;
}
.theme-item:hover { border-color: #ce93d8; background: rgba(206,147,216,0.1); }
.theme-item.selected { border-color: #7c4dff; background: rgba(124,77,255,0.08); }
.theme-preview {
  width: 100%; height: 50px; border-radius: 8px; border: 2px solid;
  overflow: hidden; position: relative; margin-bottom: 6px;
}
.theme-wall { height: 45%; }
.theme-floor { height: 55%; }
.theme-name { font-size: 11px; font-weight: 600; color: #7b6b8a; }
.theme-price { font-family: 'Press Start 2P', monospace; font-size: 9px; color: #ffa726; margin-top: 2px; }
.theme-owned { font-size: 9px; color: #66bb6a; margin-top: 2px; }
</style>
