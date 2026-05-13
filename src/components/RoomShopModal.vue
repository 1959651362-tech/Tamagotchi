<template>
  <ModalOverlay @close="$emit('close')">
    <h3>🛒 装饰商店 <small style="color:#ffa726">💰{{ coins }}</small></h3>
    <div class="room-shop-grid">
      <div v-for="item in availableItems" :key="item.id"
        class="room-shop-item" :class="{ owned: owned.includes(item.id) }"
        @click="!owned.includes(item.id) && $emit('buy', item.id)">
        <span class="rsi-icon">{{ item.icon }}</span>
        <div class="rsi-info">
          <div class="rsi-name">{{ item.name }}</div>
          <div class="rsi-desc">{{ item.desc }}</div>
          <div class="rsi-bonus">
            <span v-if="item.moodBonus">心情+{{ item.moodBonus }}</span>
            <span v-if="item.curiousBonus"> 好奇+{{ item.curiousBonus }}</span>
            <span v-if="item.playfulBonus"> 活泼+{{ item.playfulBonus }}</span>
          </div>
        </div>
        <div class="rsi-price">
          <template v-if="owned.includes(item.id)">✅</template>
          <template v-else>💰{{ item.price }}</template>
        </div>
      </div>
    </div>
    <button class="modal-close" @click="$emit('close')">关闭</button>
  </ModalOverlay>
</template>

<script setup>
import { computed } from 'vue'
import { ROOM_ITEMS } from '../data/constants.js'
import ModalOverlay from './ModalOverlay.vue'

const props = defineProps({ coins: Number, owned: Array })
defineEmits(['buy', 'close'])

const availableItems = computed(() => ROOM_ITEMS)
</script>

<style scoped>
.room-shop-grid {
  display: flex; flex-direction: column; gap: 6px;
  max-height: 300px; overflow-y: auto;
}
.room-shop-item {
  display: flex; align-items: center; gap: 10px;
  padding: 10px; border: 2px solid rgba(0,0,0,0.06); border-radius: 12px;
  background: rgba(255,255,255,0.5); cursor: pointer;
  transition: all 0.2s;
}
.room-shop-item:hover { border-color: #80cbc4; background: rgba(128,203,196,0.1); }
.room-shop-item.owned { opacity: 0.5; cursor: default; border-color: #4CAF50; }
.rsi-icon { font-size: 28px; flex-shrink: 0; }
.rsi-info { flex: 1; }
.rsi-name { font-size: 12px; font-weight: 600; color: #7b6b8a; }
.rsi-desc { font-size: 10px; color: #9e9e9e; margin-top: 2px; }
.rsi-bonus { font-size: 10px; color: #ff9800; margin-top: 2px; }
.rsi-price {
  font-family: 'Press Start 2P', monospace; font-size: 10px;
  color: #ffa726; font-weight: 700; flex-shrink: 0;
}
</style>
