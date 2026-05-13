<template>
  <ModalOverlay @close="$emit('close')">
    <h3>🎀 换装</h3>
    <div class="costume-grid">
      <button v-for="(c, key) in COSTUMES" :key="key"
        :class="['costume-btn', { selected: currentCostume === key }]"
        @click="$emit('setCostume', key)">
        <span class="c-icon">{{ c.icon }}</span>
        {{ c.name }}
      </button>
    </div>
    <button class="modal-close" @click="$emit('close')">关闭</button>
  </ModalOverlay>
</template>

<script setup>
import { COSTUMES } from '../data/constants.js'
import ModalOverlay from './ModalOverlay.vue'

defineProps({ currentCostume: String })
defineEmits(['setCostume', 'close'])
</script>
