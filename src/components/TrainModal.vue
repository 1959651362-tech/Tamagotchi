<template>
  <ModalOverlay @close="$emit('close')">
    <h3>🎯 技能训练</h3>
    <div class="train-grid">
      <button v-for="skill in skills" :key="skill.id"
        class="train-btn" :disabled="skill.level >= 10"
        @click="$emit('train', skill.id)">
        <span class="t-icon">{{ skill.icon }}</span>
        {{ skill.name }} Lv.{{ skill.level }}<br>
        <small>{{ skill.desc }}</small>
      </button>
    </div>
    <button class="modal-close" @click="$emit('close')">关闭</button>
  </ModalOverlay>
</template>

<script setup>
import { computed } from 'vue'
import { SKILL_DEFS } from '../data/constants.js'
import ModalOverlay from './ModalOverlay.vue'

const props = defineProps({ petSkills: Object })
defineEmits(['train', 'close'])

const skills = computed(() => {
  return SKILL_DEFS.map(s => ({ ...s, level: props.petSkills[s.id] }))
})
</script>
