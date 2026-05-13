<template>
  <ModalOverlay @close="$emit('close')">
    <h3>🏆 成就</h3>
    <div style="max-height:300px;overflow-y:auto">
      <div v-for="a in achievementsList" :key="a.id"
        :style="{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 0', borderBottom: '1px solid rgba(0,0,0,0.05)', opacity: a.done ? 1 : 0.4 }">
        <span style="font-size:18px">{{ a.icon }}</span>
        <div>
          <div style="font-size:11px;font-weight:600;color:#7b6b8a">{{ a.name }}{{ a.done ? ' ✅' : '' }}</div>
          <div style="font-size:10px;color:#9e9e9e">{{ a.desc }}</div>
        </div>
      </div>
    </div>
    <button class="modal-close" @click="$emit('close')">关闭</button>
  </ModalOverlay>
</template>

<script setup>
import ModalOverlay from './ModalOverlay.vue'

defineProps({ achievementsList: Array })
defineEmits(['close'])
</script>
