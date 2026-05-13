<template>
  <div class="display-frame">
    <div :class="['display-screen', timeOfDay, { sleeping: pet.isSleeping }]">
      <div class="display-info">{{ moodStars }}</div>
      <canvas ref="canvasRef" width="320" height="320"></canvas>
      <div class="weather-layer">
        <template v-if="weather === 'rainy'">
          <div v-for="drop in rainDrops" :key="drop.id" class="rain-drop"
            :style="{ left: drop.left, height: drop.height, animationDuration: drop.dur, animationDelay: drop.delay, opacity: drop.opacity }">
          </div>
        </template>
        <template v-else-if="weather === 'snowy'">
          <div v-for="flake in snowFlakes" :key="flake.id" class="snow-flake"
            :style="{ left: flake.left, fontSize: flake.size, animationDuration: flake.dur, animationDelay: flake.delay }">
            *
          </div>
        </template>
        <div v-else-if="weather === 'sunny'" class="sun-ray"></div>
      </div>
      <div class="particles-container" ref="particlesRef"></div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { usePixelRenderer } from '../composables/usePixelRenderer.js'

const props = defineProps({
  pet: Object,
  weather: String,
  timeOfDay: String,
  moodStars: String
})

const emit = defineEmits(['renderer-ready'])

const canvasRef = ref(null)
const particlesRef = ref(null)
const renderer = usePixelRenderer()

const rainDrops = computed(() => {
  void props.weather // re-evaluate when weather changes
  return Array.from({ length: 20 }, (_, i) => ({
    id: i, left: Math.random() * 100 + '%',
    height: (Math.random() * 15 + 8) + 'px',
    dur: (Math.random() * 0.5 + 0.5) + 's',
    delay: (Math.random() * 2) + 's',
    opacity: Math.random() * 0.4 + 0.2
  }))
})

const snowFlakes = computed(() => {
  void props.weather
  return Array.from({ length: 15 }, (_, i) => ({
    id: i, left: Math.random() * 100 + '%',
    size: (Math.random() * 6 + 5) + 'px',
    dur: (Math.random() * 3 + 3) + 's',
    delay: (Math.random() * 4) + 's'
  }))
})

function spawnParticles(emoji) {
  if (!particlesRef.value) return
  for (let i = 0; i < 5; i++) {
    const el = document.createElement('div')
    el.className = 'particle'
    el.textContent = emoji
    el.style.left = (30 + Math.random() * 40) + '%'
    el.style.top = (40 + Math.random() * 30) + '%'
    el.style.animationDelay = (i * 0.15) + 's'
    particlesRef.value.appendChild(el)
    setTimeout(() => el.remove(), 2000)
  }
}

function triggerBounce() {
  const frame = canvasRef.value?.parentElement
  if (!frame) return
  frame.classList.remove('float-anim')
  void frame.offsetWidth
  frame.classList.add('float-anim')
}

onMounted(() => {
  if (canvasRef.value) {
    renderer.init(canvasRef.value)
    emit('renderer-ready', { renderer, spawnParticles, triggerBounce })
  }
})

defineExpose({ spawnParticles, triggerBounce })
</script>
