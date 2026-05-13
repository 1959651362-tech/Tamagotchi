<template>
  <ModalOverlay @close="$emit('close')">
    <h3>🛒 商店 <small style="color:#ffa726">💰{{ coins }}</small></h3>
    <div class="shop-grid">
      <div v-for="item in SHOP_ITEMS" :key="item.id"
        class="shop-item" :style="{ opacity: coins >= item.price ? 1 : 0.5 }"
        @click="$emit('buy', item.id)">
        <span class="si-icon">{{ item.icon }}</span>
        <div class="si-info">
          <div class="si-name">{{ item.name }}</div>
          <div class="si-desc">{{ item.desc }}</div>
        </div>
        <div class="si-price">💰{{ item.price }}</div>
      </div>
    </div>
    <button class="modal-close" @click="$emit('close')">关闭</button>
  </ModalOverlay>
</template>

<script setup>
import { SHOP_ITEMS } from '../data/constants.js'
import ModalOverlay from './ModalOverlay.vue'

defineProps({ coins: Number })
defineEmits(['buy', 'close'])
</script>
