<template>
  <ModalOverlay @close="() => {}">
    <h3>🥚 选择你的宠物</h3>
    <div class="pet-select-grid">
      <button v-for="(pt, key) in PET_TYPES" :key="key"
        :class="['pet-type-btn', { selected: selectedType === key }]"
        @click="selectedType = key">
        <span class="pt-icon">{{ pt.icon }}</span>
        {{ pt.name }}
        <div class="pt-desc">{{ pt.desc }}</div>
      </button>
    </div>
    <button class="modal-confirm" :disabled="!selectedType" @click="confirm">确认选择</button>
  </ModalOverlay>
</template>

<script setup>
import { ref } from 'vue'
import { PET_TYPES } from '../data/constants.js'
import ModalOverlay from './ModalOverlay.vue'

const emit = defineEmits(['select'])
const selectedType = ref(null)

function confirm() {
  if (selectedType.value) emit('select', selectedType.value)
}
</script>
