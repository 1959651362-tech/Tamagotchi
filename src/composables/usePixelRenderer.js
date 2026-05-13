import { ref } from 'vue'
import { SPRITES, PALETTES, COSTUMES, PET_TYPES } from '../data/constants.js'

export function usePixelRenderer() {
  const canvas = ref(null)
  const ctx = ref(null)
  const scale = 4
  const animFrame = ref(0)
  let animTimer = null

  function init(canvasEl) {
    canvas.value = canvasEl
    ctx.value = canvasEl.getContext('2d')
  }

  function clear() {
    ctx.value.clearRect(0, 0, canvas.value.width, canvas.value.height)
  }

  function drawPixel(x, y, color) {
    ctx.value.fillStyle = color
    ctx.value.fillRect(x * scale, y * scale, scale, scale)
  }

  function drawSprite(sprite, ox, oy, palette) {
    for (let y = 0; y < sprite.length; y++) {
      for (let x = 0; x < sprite[y].length; x++) {
        const k = sprite[y][x]
        if (k !== 0 && palette[k]) drawPixel(x + ox, y + oy, palette[k])
      }
    }
  }

  function drawAccessory(acc, ox, oy) {
    ctx.value.fillStyle = acc.color
    acc.pixels.forEach(p => {
      ctx.value.fillRect((ox + p[0]) * scale, (oy + p[1]) * scale, scale, scale)
    })
  }

  function drawZzz(x, y, size) {
    ctx.value.font = `${10 + size * 4}px 'Press Start 2P', monospace`
    ctx.value.fillStyle = `rgba(100,149,237,${0.4 + size * 0.2})`
    ctx.value.fillText('Z', x * scale, y * scale)
  }

  function drawSickMark() {
    ctx.value.font = "20px 'Press Start 2P', monospace"
    ctx.value.fillStyle = '#FF4444'
    ctx.value.fillText('✕', 140, 100)
  }

  function renderPet(pet, currentAction) {
    if (!ctx.value) return
    clear()

    const pt = PET_TYPES[pet.petType] || PET_TYPES.chick
    const palettes = pt.palettes

    if (currentAction === 'dance') {
      const frame = Math.floor(animFrame.value / 10) % 2
      const sprite = SPRITES.dance || SPRITES[pet.stage].happy
      const palette = palettes[pet.stage] || PALETTES[pet.stage]
      const bobY = frame === 0 ? -2 : 2
      const bobX = frame === 0 ? -1 : 1
      drawSprite(sprite, 32 + bobX, 32 + bobY, palette)
      if (COSTUMES[pet.costume]?.pixels.length) drawAccessory(COSTUMES[pet.costume], 32 + bobX, 32 + bobY)
      return
    }

    if (pet.isSleeping) {
      const bobY = Math.floor(Math.sin(animFrame.value * 0.05) * 0.5)
      drawSprite(SPRITES.sleeping, 32, 32 + bobY, PALETTES.sleeping)
      const z = Math.floor(animFrame.value / 30) % 3
      drawZzz(50, 24 + z, z)
      return
    }

    const stage = SPRITES[pet.stage]
    let mood = 'normal'
    if (pet.mood >= 70) mood = 'happy'
    else if (pet.mood < 35) mood = 'sad'
    const sprite = stage[mood]
    const palette = palettes[pet.stage] || PALETTES[pet.stage]
    const bobY = Math.floor(Math.sin(animFrame.value * 0.06) * 1.2)
    drawSprite(sprite, 32, 32 + bobY, palette)

    if (pet.costume !== 'none' && COSTUMES[pet.costume]?.pixels.length) {
      drawAccessory(COSTUMES[pet.costume], 32, 32 + bobY)
    }

    // 便便
    if (pet.poopCount > 0) {
      ctx.value.font = '16px serif'
      for (let i = 0; i < Math.min(pet.poopCount, 4); i++) {
        const px = [55, 20, 60, 15][i]
        const py = [55, 58, 48, 52][i]
        ctx.value.fillText('💩', px * scale / 4, py * scale / 4)
      }
    }

    if (pet.isSick && animFrame.value % 60 < 30) drawSickMark()
  }

  function startAnimation(pet, currentActionGetter) {
    const loop = () => {
      animFrame.value++
      renderPet(pet, currentActionGetter())
      animTimer = requestAnimationFrame(loop)
    }
    loop()
  }

  function stopAnimation() {
    if (animTimer) {
      cancelAnimationFrame(animTimer)
      animTimer = null
    }
  }

  return { init, renderPet, startAnimation, stopAnimation, animFrame }
}
