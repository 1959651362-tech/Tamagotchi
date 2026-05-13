<template>
  <Teleport to="body">
    <div class="mini-game-overlay">
      <div class="mini-game-box">
        <canvas ref="canvasRef" width="360" height="480"></canvas>
        <div class="mg-hud">
          <span>得分: {{ score }}</span>
          <span>时间: {{ timeLeft }}</span>
        </div>
        <div v-if="gameOver" class="mg-result">
          <h2>游戏结束!</h2>
          <p>得分: {{ score }}<br>获得: 💰{{ coinsEarned }}金币<br>心情: +{{ moodBoost }}</p>
          <button class="modal-confirm" @click="$emit('close')">确定</button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const emit = defineEmits(['close', 'gameEnd'])

const canvasRef = ref(null)
const score = ref(0)
const timeLeft = ref(20)
const gameOver = ref(false)
const coinsEarned = ref(0)
const moodBoost = ref(0)

const ITEM_TYPES = [
  { emoji: '⭐', points: 3, speed: 2.5 },
  { emoji: '🍎', points: 1, speed: 2 },
  { emoji: '💎', points: 5, speed: 3.5 },
  { emoji: '💩', points: -2, speed: 2 }
]

let basketX = 160
const basketW = 60
let items = []
let animFrame = 0
let timer = null
let spawner = null
let gameLoopId = null

function spawnItem() {
  const t = ITEM_TYPES[Math.floor(Math.random() * ITEM_TYPES.length)]
  items.push({ x: Math.random() * 330 + 15, y: -20, ...t })
}

function endGame() {
  gameOver.value = true
  coinsEarned.value = Math.max(0, Math.floor(score.value / 2))
  moodBoost.value = Math.min(20, score.value)
  clearInterval(timer)
  clearInterval(spawner)
  emit('gameEnd', { score: score.value, coins: coinsEarned.value, moodBoost: moodBoost.value })
}

function gameLoop() {
  if (gameOver.value) return
  const canvas = canvasRef.value
  if (!canvas) return
  const ctx = canvas.getContext('2d')

  ctx.fillStyle = '#263238'
  ctx.fillRect(0, 0, 360, 480)

  // 背景星星
  ctx.fillStyle = 'rgba(255,255,255,0.05)'
  for (let i = 0; i < 30; i++) {
    ctx.fillRect((i * 47) % 360, (i * 31 + animFrame) % 480, 2, 2)
  }

  items.forEach(it => {
    it.y += it.speed
    ctx.font = '24px serif'
    ctx.fillText(it.emoji, it.x - 12, it.y)
    if (it.y > 440 && it.x > basketX && it.x < basketX + basketW) {
      score.value += it.points
      score.value = Math.max(0, score.value)
      it.y = 999
    }
  })
  items = items.filter(i => i.y < 500)

  // 篮子
  ctx.fillStyle = '#FFD740'
  ctx.fillRect(basketX, 450, basketW, 20)
  ctx.fillStyle = '#FFC107'
  ctx.fillRect(basketX + 5, 445, basketW - 10, 8)

  animFrame++
  gameLoopId = requestAnimationFrame(gameLoop)
}

onMounted(() => {
  const canvas = canvasRef.value
  if (!canvas) return

  canvas.addEventListener('mousemove', e => {
    const rect = canvas.getBoundingClientRect()
    basketX = Math.max(0, Math.min(360 - basketW, (e.clientX - rect.left) * (360 / rect.width) - basketW / 2))
  })
  canvas.addEventListener('touchmove', e => {
    e.preventDefault()
    const rect = canvas.getBoundingClientRect()
    const touch = e.touches[0]
    basketX = Math.max(0, Math.min(360 - basketW, (touch.clientX - rect.left) * (360 / rect.width) - basketW / 2))
  }, { passive: false })

  timer = setInterval(() => {
    if (gameOver.value) return
    timeLeft.value--
    if (timeLeft.value <= 0) endGame()
  }, 1000)

  spawner = setInterval(() => {
    if (!gameOver.value) spawnItem()
  }, 600)

  gameLoop()
})

onUnmounted(() => {
  clearInterval(timer)
  clearInterval(spawner)
  if (gameLoopId) cancelAnimationFrame(gameLoopId)
})
</script>
