import { onUnmounted } from 'vue'

export function useGameLoop(gameState) {
  let gameTimer = null
  let autoSaveTimer = null
  let weatherUpdateTimer = null
  let timeUpdateTimer = null

  function startGameLoop() {
    gameTimer = setInterval(() => gameState.gameTick(), 3000)
    autoSaveTimer = setInterval(() => gameState.saveGame(), 60000)
    weatherUpdateTimer = setInterval(() => gameState.updateWeather(), 120000)
    timeUpdateTimer = setInterval(() => gameState.updateTimeOfDay(), 60000)
  }

  function stopGameLoop() {
    clearInterval(gameTimer)
    clearInterval(autoSaveTimer)
    clearInterval(weatherUpdateTimer)
    clearInterval(timeUpdateTimer)
  }

  onUnmounted(stopGameLoop)

  return { startGameLoop, stopGameLoop }
}
