<template>
  <Teleport to="body">
    <div class="mini-game-overlay">
      <div class="mini-game-box">
        <canvas ref="canvasRef" width="360" height="480"></canvas>
        <div class="mg-hud">
          <span>🧑 {{ playerScore }}</span>
          <span>🏓 乒乓球</span>
          <span>{{ petScore }} 🐣</span>
        </div>
        <div v-if="!started" class="pp-start">
          <h2>🏓 乒乓球</h2>
          <p>鼠标/触摸控制球拍<br>先得7分获胜！</p>
          <button class="modal-confirm" @click="startGame">开始</button>
        </div>
        <div v-if="gameOver" class="mg-result">
          <h2>{{ playerScore >= 7 ? '🎉 你赢了！' : '😢 宠物赢了' }}</h2>
          <p>比分: {{ playerScore }} - {{ petScore }}<br>获得: 💰{{ coinsEarned }}金币<br>心情: +{{ moodBoost }}</p>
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
const playerScore = ref(0)
const petScore = ref(0)
const gameOver = ref(false)
const started = ref(false)
const coinsEarned = ref(0)
const moodBoost = ref(0)

const W = 360, H = 480
const PADDLE_W = 70, PADDLE_H = 12, BALL_R = 8
const WIN_SCORE = 7

let playerX = W / 2 - PADDLE_W / 2
let petX = W / 2 - PADDLE_W / 2
let ballX = W / 2, ballY = H / 2
let ballVX = 3, ballVY = 4
let animId = null
let paused = true

function resetBall(dir) {
  ballX = W / 2
  ballY = H / 2
  const angle = (Math.random() * 0.8 + 0.2) * Math.PI * 0.5
  const speed = 4 + Math.random() * 2
  ballVX = Math.cos(angle) * speed * (Math.random() < 0.5 ? 1 : -1)
  ballVY = Math.abs(Math.sin(angle) * speed) * dir
}

function startGame() {
  started.value = true
  paused = false
  resetBall(1)
}

function endGame() {
  gameOver.value = true
  paused = true
  if (playerScore.value >= 7) {
    coinsEarned.value = 15
    moodBoost.value = 15
  } else {
    coinsEarned.value = 5
    moodBoost.value = 5
  }
  emit('gameEnd', { score: playerScore.value, coins: coinsEarned.value, moodBoost: moodBoost.value })
}

function gameLoop() {
  const canvas = canvasRef.value
  if (!canvas) return
  const ctx = canvas.getContext('2d')

  // 背景
  ctx.fillStyle = '#1a237e'
  ctx.fillRect(0, 0, W, H)

  // 中线
  ctx.setLineDash([8, 8])
  ctx.strokeStyle = 'rgba(255,255,255,0.15)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(0, H / 2)
  ctx.lineTo(W, H / 2)
  ctx.stroke()
  ctx.setLineDash([])

  if (!paused) {
    // 球移动
    ballX += ballVX
    ballY += ballVY

    // 左右墙反弹
    if (ballX - BALL_R <= 0) { ballX = BALL_R; ballVX = Math.abs(ballVX) }
    if (ballX + BALL_R >= W) { ballX = W - BALL_R; ballVX = -Math.abs(ballVX) }

    // 玩家球拍碰撞 (底部)
    const playerY = H - 30
    if (ballY + BALL_R >= playerY && ballY + BALL_R <= playerY + PADDLE_H + 4
      && ballX >= playerX && ballX <= playerX + PADDLE_W) {
      ballY = playerY - BALL_R
      const hitPos = (ballX - playerX) / PADDLE_W - 0.5
      ballVX = hitPos * 8
      ballVY = -Math.abs(ballVY) * 1.05
      // 限制最大速度
      const speed = Math.sqrt(ballVX * ballVX + ballVY * ballVY)
      if (speed > 10) { ballVX *= 10 / speed; ballVY *= 10 / speed }
    }

    // 宠物球拍碰撞 (顶部)
    const petY = 18
    if (ballY - BALL_R <= petY + PADDLE_H && ballY - BALL_R >= petY - 4
      && ballX >= petX && ballX <= petX + PADDLE_W) {
      ballY = petY + PADDLE_H + BALL_R
      const hitPos = (ballX - petX) / PADDLE_W - 0.5
      ballVX = hitPos * 8
      ballVY = Math.abs(ballVY) * 1.05
      const speed = Math.sqrt(ballVX * ballVX + ballVY * ballVY)
      if (speed > 10) { ballVX *= 10 / speed; ballVY *= 10 / speed }
    }

    // 得分
    if (ballY > H + 20) {
      petScore.value++
      if (petScore.value >= WIN_SCORE) { endGame() }
      else resetBall(-1)
    }
    if (ballY < -20) {
      playerScore.value++
      if (playerScore.value >= WIN_SCORE) { endGame() }
      else resetBall(1)
    }

    // 宠物AI - 带延迟追踪
    const targetX = ballX - PADDLE_W / 2
    const diff = targetX - petX
    const aiSpeed = 2.5 + Math.random() * 0.5
    if (Math.abs(diff) > 5) {
      petX += Math.sign(diff) * Math.min(Math.abs(diff), aiSpeed)
    }
    petX = Math.max(0, Math.min(W - PADDLE_W, petX))
  }

  // 绘制球拍
  const playerY = H - 30
  const petY = 18

  // 宠物球拍
  ctx.fillStyle = '#ff7043'
  ctx.shadowColor = 'rgba(255,112,67,0.4)'
  ctx.shadowBlur = 8
  ctx.beginPath()
  ctx.roundRect(petX, petY, PADDLE_W, PADDLE_H, 6)
  ctx.fill()
  ctx.shadowBlur = 0

  // 玩家球拍
  ctx.fillStyle = '#42a5f5'
  ctx.shadowColor = 'rgba(66,165,245,0.4)'
  ctx.shadowBlur = 8
  ctx.beginPath()
  ctx.roundRect(playerX, playerY, PADDLE_W, PADDLE_H, 6)
  ctx.fill()
  ctx.shadowBlur = 0

  // 球
  ctx.fillStyle = '#ffd740'
  ctx.shadowColor = 'rgba(255,215,64,0.6)'
  ctx.shadowBlur = 12
  ctx.beginPath()
  ctx.arc(ballX, ballY, BALL_R, 0, Math.PI * 2)
  ctx.fill()
  ctx.shadowBlur = 0

  // 球轨迹残影
  ctx.fillStyle = 'rgba(255,215,64,0.15)'
  ctx.beginPath()
  ctx.arc(ballX - ballVX * 2, ballY - ballVY * 2, BALL_R * 0.7, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(ballX - ballVX * 4, ballY - ballVY * 4, BALL_R * 0.4, 0, Math.PI * 2)
  ctx.fill()

  animId = requestAnimationFrame(gameLoop)
}

function onPointerMove(clientX) {
  const canvas = canvasRef.value
  if (!canvas) return
  const rect = canvas.getBoundingClientRect()
  playerX = Math.max(0, Math.min(W - PADDLE_W, (clientX - rect.left) * (W / rect.width) - PADDLE_W / 2))
}

onMounted(() => {
  const canvas = canvasRef.value
  if (!canvas) return

  canvas.addEventListener('mousemove', e => onPointerMove(e.clientX))
  canvas.addEventListener('touchmove', e => {
    e.preventDefault()
    onPointerMove(e.touches[0].clientX)
  }, { passive: false })

  gameLoop()
})

onUnmounted(() => {
  if (animId) cancelAnimationFrame(animId)
})
</script>

<style scoped>
.pp-start {
  position: absolute; top: 50%; left: 50%;
  transform: translate(-50%, -50%); text-align: center; z-index: 3;
}
.pp-start h2 {
  font-family: 'Press Start 2P', monospace; font-size: 16px;
  color: #FFD740; margin-bottom: 12px;
}
.pp-start p { font-size: 12px; color: #fff; margin-bottom: 16px; line-height: 1.6; }
</style>
