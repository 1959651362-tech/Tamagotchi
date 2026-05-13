<template>
  <div class="bg-particles">
    <span v-for="p in bgParticles" :key="p.id"
      :style="{ width: p.size + 'px', height: p.size + 'px', left: p.left + '%', background: p.color, animationDuration: p.dur + 's', animationDelay: p.delay + 's' }">
    </span>
  </div>

  <div class="game-container">
    <div class="left-panel">
      <PetDisplay
        :pet="pet"
        :weather="weather"
        :timeOfDay="timeOfDay"
        :moodStars="moodStars"
        @renderer-ready="onRendererReady"
      />

      <InfoBars :pet="pet" :stageLabel="stageLabel" :lifeFillClass="lifeFillClass" />
      <TimeWeather :timeName="timeName" :weatherName="weatherName" />

      <ButtonGrid
        :pet="pet"
        :cleanButtonText="cleanButtonText"
        :canBreed="canBreed"
        @feed="feed"
        @cleanPoop="cleanPoop"
        @startMiniGame="startMiniGame"
        @startPingPong="startPingPong"
        @heal="heal"
        @showTrain="showModal = 'train'"
        @showShop="showModal = 'shop'"
        @toggleLight="toggleLight"
        @saveGame="saveGame"
        @petAction="petAction"
        @showDress="showModal = 'dress'"
        @breed="onBreed"
        @showAchieve="showModal = 'achieve'"
        @showRoom="showRoom = true"
        @showExplore="showModal = 'explore'"
      />
    </div>

    <div class="right-panel">
      <PetInfoCard :petDisplayName="petDisplayName" :petSubText="petSubText" />
      <StatsCard :pet="pet" />
      <GrowthCard :pet="pet" />
      <PersonalityCard :personalityTags="personalityTags" />
      <SkillsCard :skillsList="skillsList" />
      <LogCard :logs="logs" />
    </div>
  </div>

  <!-- 模态框 -->
  <PetSelectModal v-if="showModal === 'petSelect'" @select="onSelectPet" />
  <ShopModal v-if="showModal === 'shop'" :coins="pet.coins" @buy="onBuy" @close="showModal = null" />
  <TrainModal v-if="showModal === 'train'" :petSkills="pet.skills" @train="onTrain" @close="showModal = null" />
  <DressModal v-if="showModal === 'dress'" :currentCostume="pet.costume" @setCostume="onSetCostume" @close="showModal = null" />
  <AchieveModal v-if="showModal === 'achieve'" :achievementsList="achievementsList" @close="showModal = null" />
  <MiniGame v-if="showMiniGame" @close="onMiniGameClose" @gameEnd="onMiniGameEnd" />
  <PingPong v-if="showPingPong" @close="onPingPongClose" @gameEnd="onPingPongEnd" />

  <!-- 房间 -->
  <RoomView v-if="showRoom" :pet="pet" :moodBonus="roomMoodBonus"
    @close="showRoom = false" @showRoomShop="showModal = 'roomShop'" @showTheme="showModal = 'roomTheme'" />
  <RoomShopModal v-if="showModal === 'roomShop'" :coins="pet.coins" :owned="pet.roomItems"
    @buy="onBuyRoomItem" @close="showModal = null" />
  <RoomThemeModal v-if="showModal === 'roomTheme'" :current="pet.roomTheme"
    @setTheme="onSetRoomTheme" @close="showModal = null" />

  <!-- 探险 -->
  <ExploreModal v-if="showModal === 'explore'" :energy="pet.energy"
    @explore="onExplore" @close="showModal = null" />
  <ExploreResult v-if="exploreResult" :result="exploreResult" @close="exploreResult = null" />

  <!-- 成就弹窗 -->
  <TransitionGroup name="achieve">
    <div v-for="a in achievementPopups" :key="a.id" class="achievement-popup">
      <div class="achieve-icon">{{ a.icon }}</div>
      <div>
        <div class="achieve-text">🏆 {{ a.name }}</div>
        <div class="achieve-sub">{{ a.desc }}</div>
      </div>
    </div>
  </TransitionGroup>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useSoundEngine } from './composables/useSoundEngine.js'
import { useGameState } from './composables/useGameState.js'
import { useGameLoop } from './composables/useGameLoop.js'
import { ACHIEVEMENTS } from './data/constants.js'

import PetDisplay from './components/PetDisplay.vue'
import InfoBars from './components/InfoBars.vue'
import TimeWeather from './components/TimeWeather.vue'
import ButtonGrid from './components/ButtonGrid.vue'
import PetInfoCard from './components/PetInfoCard.vue'
import StatsCard from './components/StatsCard.vue'
import GrowthCard from './components/GrowthCard.vue'
import PersonalityCard from './components/PersonalityCard.vue'
import SkillsCard from './components/SkillsCard.vue'
import LogCard from './components/LogCard.vue'
import PetSelectModal from './components/PetSelectModal.vue'
import ShopModal from './components/ShopModal.vue'
import TrainModal from './components/TrainModal.vue'
import DressModal from './components/DressModal.vue'
import AchieveModal from './components/AchieveModal.vue'
import MiniGame from './components/MiniGame.vue'
import RoomView from './components/RoomView.vue'
import RoomShopModal from './components/RoomShopModal.vue'
import ExploreModal from './components/ExploreModal.vue'
import ExploreResult from './components/ExploreResult.vue'
import RoomThemeModal from './components/RoomThemeModal.vue'
import PingPong from './components/PingPong.vue'

const sound = useSoundEngine()
const game = useGameState(sound)
const { startGameLoop } = useGameLoop(game)

const {
  pet, stats, logs, currentAction, actionTimer, showModal, showMiniGame, showRoom, exploreResult,
  weather, timeOfDay, weatherName, timeName, stageLabel, moodStars,
  petDisplayName, petSubText, cleanButtonText, canBreed, lifeFillClass,
  personalityTags, skillsList, achievementsList, roomMoodBonus,
  addLog, blocked, feed, heal, petAction, toggleLight, cleanPoop,
  buyItem, trainSkill, setCostume, buyRoomItem, setRoomTheme, explore, breed, selectPetType,
  saveGame, loadGame, gameTick, updateTimeOfDay, updateWeather
} = game

const showPingPong = ref(false)

// 背景粒子
const bgParticles = Array.from({ length: 15 }, (_, i) => ({
  id: i,
  size: Math.random() * 16 + 4,
  left: Math.random() * 100,
  color: ['#FFB6C1', '#DDA0DD', '#87CEEB', '#FFD740', '#FF69B4', '#98FB98'][i % 6],
  dur: Math.random() * 15 + 10,
  delay: Math.random() * 10
}))

// 时间主题同步到 body class
watch(timeOfDay, (val) => { document.body.className = val }, { immediate: true })

// 成就弹窗
const achievementPopups = ref([])
let lastAchievementCount = 0

watch(() => game.unlockedAchievements.value, (newVal) => {
  if (newVal.length > lastAchievementCount) {
    const newId = newVal[newVal.length - 1]
    const a = ACHIEVEMENTS.find(a => a.id === newId)
    if (a) {
      const popup = { ...a, id: Date.now() }
      achievementPopups.value.push(popup)
      setTimeout(() => {
        achievementPopups.value = achievementPopups.value.filter(p => p.id !== popup.id)
      }, 4000)
    }
    lastAchievementCount = newVal.length
  }
}, { deep: true })

// 渲染器回调
let rendererHelpers = null

function onRendererReady(helpers) {
  rendererHelpers = helpers
  helpers.renderer.startAnimation(pet, () => currentAction.value || '')
}

// 操作方法
function onSelectPet(type) {
  selectPetType(type)
}

function onBuy(id) {
  buyItem(id)
  if (rendererHelpers) {
    const item = { apple:'🍎', cake:'🍰', steak:'🥩', candy:'🍬', ball:'⚽', brush:'🪥', book:'📖', vitamin:'💊', poop_bag:'🗑️' }
    rendererHelpers.spawnParticles(item[id] || '✨')
    rendererHelpers.triggerBounce()
  }
}

function onTrain(id) {
  if (trainSkill(id)) {
    if (rendererHelpers) {
      rendererHelpers.spawnParticles('🎯')
      rendererHelpers.triggerBounce()
    }
  }
}

function onSetCostume(id) {
  setCostume(id)
}

function onBreed() {
  if (breed()) {
    if (rendererHelpers) {
      rendererHelpers.spawnParticles('🥚')
      rendererHelpers.triggerBounce()
    }
  }
}

function startMiniGame() {
  if (blocked()) return
  sound.play('click')
  currentAction.value = 'miniGame'
  actionTimer.value = 999
  showMiniGame.value = true
}

function onMiniGameEnd({ score, coins, moodBoost }) {
  pet.coins += coins
  pet.mood = Math.min(100, pet.mood + moodBoost)
  pet.hunger = Math.max(0, pet.hunger - 5)
  stats.gameCount++
  pet.personality.playful = Math.min(100, pet.personality.playful + 2)
  addLog(`🎮 游戏结束！得分${score}，获得${coins}金币`)
  sound.play(score >= 15 ? 'evolve' : 'game')
  saveGame()
}

function onMiniGameClose() {
  showMiniGame.value = false
  currentAction.value = null
}

function startPingPong() {
  if (blocked()) return
  sound.play('click')
  currentAction.value = 'pingPong'
  actionTimer.value = 999
  showPingPong.value = true
}

function onPingPongEnd({ score, coins, moodBoost }) {
  pet.coins += coins
  pet.mood = Math.min(100, pet.mood + moodBoost)
  pet.hunger = Math.max(0, pet.hunger - 3)
  stats.gameCount++
  pet.personality.playful = Math.min(100, pet.personality.playful + 2)
  addLog(`🏓 乒乓球结束！比分${score}，获得${coins}金币`)
  sound.play(score >= 7 ? 'evolve' : 'game')
  saveGame()
}

function onPingPongClose() {
  showPingPong.value = false
  currentAction.value = null
}

function onBuyRoomItem(id) {
  buyRoomItem(id)
  if (rendererHelpers) {
    rendererHelpers.spawnParticles('🏠')
    rendererHelpers.triggerBounce()
  }
}

function onSetRoomTheme(id) {
  setRoomTheme(id)
}

function onExplore(locationId) {
  const result = explore(locationId)
  if (result) {
    exploreResult.value = result
    showModal.value = null
    if (rendererHelpers) {
      rendererHelpers.spawnParticles(result.icon)
      rendererHelpers.triggerBounce()
    }
  }
}

// 初始化
onMounted(() => {
  const hasSave = loadGame()
  sound.init()
  updateTimeOfDay()
  updateWeather()
  startGameLoop()

  if (!hasSave) {
    showModal.value = 'petSelect'
  } else {
    addLog('欢迎回来~请好好照顾' + pet.name + '！')
  }

  lastAchievementCount = game.unlockedAchievements.value.length
})
</script>

<style scoped>
.achieve-enter-active {
  animation: achieveIn 0.5s ease;
}
.achieve-leave-active {
  animation: achieveOut 0.5s ease forwards;
}
@keyframes achieveIn {
  from { opacity: 0; transform: translateX(100px); }
  to { opacity: 1; transform: translateX(0); }
}
@keyframes achieveOut {
  from { opacity: 1; transform: translateX(0); }
  to { opacity: 0; transform: translateX(100px); }
}
</style>
