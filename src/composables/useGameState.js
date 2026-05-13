import { reactive, ref, computed } from 'vue'
import { PET_TYPES, SHOP_ITEMS, SKILL_DEFS, ACHIEVEMENTS, PERSONALITY_NAMES, STAGE_NAMES, COSTUMES, ROOM_ITEMS, ROOM_THEMES, EXPLORE_LOCATIONS } from '../data/constants.js'

export function useGameState(sound) {
  // 宠物状态
  const pet = reactive({
    name: '小豆豆',
    petType: 'chick',
    mood: 80,
    hunger: 70,
    health: 90,
    days: 1,
    weight: 5,
    stage: 'baby',
    evolutionProgress: 0,
    isSleeping: false,
    isSick: false,
    costume: 'none',
    coins: 0,
    generation: 1,
    lifeSpan: 100,
    poopCount: 0,
    personality: { playful: 50, gentle: 50, curious: 50, resilient: 50 },
    skills: { dance: 0, sing: 0, trick: 0, draw: 0 },
    roomItems: [],
    roomTheme: 'default',
    energy: 100,
    inventory: []
  })

  const stats = reactive({
    feedCount: 0,
    cleanCount: 0,
    gameCount: 0,
    healCount: 0,
    trainCount: 0,
    everEvolved: 0,
    maxMood: 0,
    breedCount: 0,
    totalDays: 0
  })

  const unlockedAchievements = ref([])
  const logs = ref([])
  const currentAction = ref(null)
  const actionTimer = ref(0)
  const poopTickCounter = ref(0)
  const tickCounter = ref(0)

  // 模态框状态
  const showModal = ref(null) // 'petSelect' | 'shop' | 'train' | 'dress' | 'achieve' | 'roomShop' | 'explore' | null
  const showMiniGame = ref(false)
  const showRoom = ref(false)
  const exploreResult = ref(null)

  // 天气和时间
  const weather = ref('sunny')
  const timeOfDay = ref('day')

  // 计算属性
  const weatherName = computed(() => {
    return { rainy:'🌧️ 下雨', snowy:'❄️ 下雪', sunny:'☀️ 晴朗', cloudy:'☁️ 多云' }[weather.value]
  })

  const timeName = computed(() => {
    return { day:'☀️ 白天', sunset:'🌅 黄昏', night:'🌙 夜晚', dawn:'🌄 黎明' }[timeOfDay.value]
  })

  const stageLabel = computed(() => STAGE_NAMES[pet.stage] + '期')

  const moodStars = computed(() => {
    if (pet.isSleeping) return '💤 睡眠中'
    return pet.mood >= 70 ? '心情 ★★★' : pet.mood >= 40 ? '心情 ★★☆' : '心情 ★☆☆'
  })

  const petDisplayName = computed(() => {
    const ptInfo = PET_TYPES[pet.petType] || PET_TYPES.chick
    return ptInfo.icon + ' ' + pet.name
  })

  const petSubText = computed(() => {
    const sn = STAGE_NAMES[pet.stage]
    const ptInfo = PET_TYPES[pet.petType] || PET_TYPES.chick
    return `第 ${pet.days} 天 · ${sn}期 · ${ptInfo.name}`
  })

  const cleanButtonText = computed(() => {
    return pet.poopCount > 0 ? `💩 清理(${pet.poopCount})` : '💩 清理'
  })

  const canBreed = computed(() => pet.stage === 'adult' && pet.lifeSpan > 0)

  const lifeFillClass = computed(() => {
    if (pet.lifeSpan < 30) return 'info-fill life-fill crit'
    if (pet.lifeSpan < 60) return 'info-fill life-fill warn'
    return 'info-fill life-fill'
  })

  const personalityTags = computed(() => {
    return Object.entries(pet.personality).map(([k, v]) => ({
      name: PERSONALITY_NAMES[k],
      value: Math.round(v),
      active: v >= 70
    }))
  })

  const skillsList = computed(() => {
    return SKILL_DEFS.map(s => ({
      ...s,
      level: pet.skills[s.id],
      barWidth: pet.skills[s.id] * 10 + '%'
    }))
  })

  // 日志
  function addLog(msg) {
    const t = new Date()
    const timeStr = `[${t.getHours().toString().padStart(2, '0')}:${t.getMinutes().toString().padStart(2, '0')}]`
    logs.value.unshift({ msg: `${timeStr} ${msg}`, id: Date.now() + Math.random() })
    if (logs.value.length > 15) logs.value.pop()
  }

  function blocked() {
    if (pet.isSleeping) { addLog('嘘...在睡觉'); return true }
    if (currentAction.value) { addLog('正在' + currentAction.value + '中...'); return true }
    return false
  }

  // ====== 操作方法 ======
  function feed() {
    if (blocked()) return
    if (pet.hunger >= 95) { addLog('吃饱了~'); return }
    pet.hunger = Math.min(100, pet.hunger + 20)
    pet.mood = Math.min(100, pet.mood + 5)
    pet.weight += 1
    stats.feedCount++
    pet.personality.gentle = Math.min(100, pet.personality.gentle + 1)
    addLog('🍎 喂食成功！')
    sound.play('feed')
  }

  function heal() {
    if (blocked()) return
    if (pet.health > 80 && !pet.isSick) { addLog('很健康~'); return }
    pet.health = Math.min(100, pet.health + 30)
    if (pet.isSick) { pet.isSick = false; stats.healCount++ }
    pet.personality.resilient = Math.min(100, pet.personality.resilient + 2)
    addLog('💊 治愈成功！')
    sound.play('heal')
  }

  function petAction() {
    if (pet.isSleeping) {
      pet.mood = Math.min(100, pet.mood + 3)
      addLog('🥰 摸摸睡着的~')
      sound.play('sleep')
    } else {
      pet.mood = Math.min(100, pet.mood + 10)
      addLog('🥰 开心！')
      sound.play('clean')
    }
    pet.personality.gentle = Math.min(100, pet.personality.gentle + 1)
  }

  function toggleLight() {
    pet.isSleeping = !pet.isSleeping
    if (pet.isSleeping) {
      addLog('💤 晚安~')
      sound.play('sleep')
    } else {
      addLog('☀️ 起床啦~')
      sound.play('feed')
    }
  }

  function cleanPoop() {
    if (blocked()) return
    if (pet.poopCount <= 0) { addLog('没有便便需要清理~'); return }
    pet.poopCount = 0
    pet.health = Math.min(100, pet.health + 5)
    pet.mood = Math.min(100, pet.mood + 5)
    stats.cleanCount++
    addLog('💩 把便便清理干净了！')
    sound.play('clean')
  }

  function buyItem(id) {
    const item = SHOP_ITEMS.find(i => i.id === id)
    if (!item || pet.coins < item.price) { addLog('金币不足！'); return false }
    pet.coins -= item.price
    if (item.type === 'food') {
      pet.hunger = Math.min(100, pet.hunger + (item.hunger || 0))
      pet.mood = Math.min(100, pet.mood + (item.mood || 0))
      addLog(`${item.icon} 吃了${item.name}！`)
      sound.play('feed')
    } else if (item.type === 'toy') {
      pet.mood = Math.min(100, pet.mood + (item.mood || 0))
      if (item.health) pet.health = Math.min(100, pet.health + item.health)
      if (item.curious) pet.personality.curious = Math.min(100, pet.personality.curious + item.curious)
      addLog(`${item.icon} 使用了${item.name}！`)
      sound.play('game')
    } else if (item.type === 'medicine') {
      pet.health = Math.min(100, pet.health + (item.health || 0))
      if (pet.isSick) { pet.isSick = false; stats.healCount++ }
      addLog(`${item.icon} 使用了${item.name}！`)
      sound.play('heal')
    } else if (item.type === 'tool') {
      pet.poopCount = 0
      addLog(`${item.icon} 清理了所有便便！`)
      sound.play('clean')
    }
    return true
  }

  function trainSkill(id) {
    if (pet.coins < 3) { addLog('金币不足(需要3)'); return false }
    if (pet.skills[id] >= 10) { addLog('已满级！'); return false }
    pet.coins -= 3
    pet.skills[id]++
    pet.mood = Math.min(100, pet.mood + 5)
    pet.hunger = Math.max(0, pet.hunger - 3)
    stats.trainCount++
    pet.personality.curious = Math.min(100, pet.personality.curious + 1)
    const def = SKILL_DEFS.find(s => s.id === id)
    addLog(`${def.icon} ${def.name} 升到 Lv.${pet.skills[id]}！`)
    sound.play('train')
    return true
  }

  function setCostume(id) {
    pet.costume = id
    sound.play('click')
    const c = COSTUMES[id]
    if (id !== 'none') addLog(`🎀 穿上了${c.name}！`)
    else addLog('脱掉了配饰')
  }

  // ====== 房间系统 ======
  function buyRoomItem(id) {
    if (pet.roomItems.includes(id)) { addLog('已经拥有了！'); return false }
    const item = ROOM_ITEMS.find(i => i.id === id)
    if (!item || pet.coins < item.price) { addLog('金币不足！'); return false }
    pet.coins -= item.price
    pet.roomItems.push(id)
    addLog(`${item.icon} 购买了${item.name}！`)
    sound.play('game')
    return true
  }

  function setRoomTheme(id) {
    const theme = ROOM_THEMES.find(t => t.id === id)
    if (!theme) return
    if (theme.price > 0 && pet.coins < theme.price) { addLog('金币不足！'); return false }
    if (theme.price > 0) pet.coins -= theme.price
    pet.roomTheme = id
    addLog(`${theme.icon} 切换为${theme.name}主题！`)
    sound.play('click')
    return true
  }

  // 房间装饰心情加成
  const roomMoodBonus = computed(() => {
    let bonus = 0
    pet.roomItems.forEach(id => {
      const item = ROOM_ITEMS.find(i => i.id === id)
      if (item?.moodBonus) bonus += item.moodBonus
    })
    return bonus
  })

  // ====== 探险系统 ======
  function explore(locationId) {
    if (blocked()) return null
    const loc = EXPLORE_LOCATIONS.find(l => l.id === locationId)
    if (!loc) return null
    if (pet.energy < loc.energyCost) { addLog('体力不足！'); return null }

    pet.energy -= loc.energyCost
    currentAction.value = 'explore'
    actionTimer.value = 3

    // 加权随机选择事件
    const totalWeight = loc.events.reduce((sum, e) => sum + e.weight, 0)
    let rand = Math.random() * totalWeight
    let event = loc.events[0]
    for (const e of loc.events) {
      rand -= e.weight
      if (rand <= 0) { event = e; break }
    }

    // 应用事件效果
    const result = { icon: loc.icon, locationName: loc.name, msg: event.msg, type: event.type }

    if (event.type === 'coins') {
      const amount = Math.floor(Math.random() * (event.amount[1] - event.amount[0] + 1)) + event.amount[0]
      pet.coins += amount
      result.reward = `+${amount} 金币`
    } else if (event.type === 'item' || event.type === 'rare') {
      if (event.coins) pet.coins += event.coins
      result.reward = event.coins ? `+${event.coins} 金币` : `获得 ${event.itemId}`
    } else if (event.type === 'mood') {
      pet.mood = Math.min(100, pet.mood + event.amount)
      result.reward = `心情 +${event.amount}`
    } else if (event.type === 'npc') {
      if (event.reward.mood) pet.mood = Math.min(100, pet.mood + event.reward.mood)
      if (event.reward.coins) pet.coins += event.reward.coins
      if (event.reward.curious) pet.personality.curious = Math.min(100, pet.personality.curious + event.reward.curious)
      if (event.reward.playful) pet.personality.playful = Math.min(100, pet.personality.playful + event.reward.playful)
      if (event.reward.gentle) pet.personality.gentle = Math.min(100, pet.personality.gentle + event.reward.gentle)
      if (event.reward.resilient) pet.personality.resilient = Math.min(100, pet.personality.resilient + event.reward.resilient)
      result.reward = event.npc
    } else if (event.type === 'danger') {
      pet.health = Math.max(0, pet.health + (event.health || 0))
      result.reward = `健康 ${event.health}`
    }

    addLog(`${loc.icon} 探险${loc.name}：${event.msg}`)
    sound.play(event.type === 'danger' ? 'heal' : 'game')
    stats.exploreCount = (stats.exploreCount || 0) + 1
    return result
  }

  function breed() {
    if (pet.stage !== 'adult') { addLog('需要成年期才能繁衍'); return false }
    const newGen = pet.generation + 1
    const inherited = Math.floor(pet.lifeSpan * 0.3)
    const oldCoins = Math.floor(pet.coins * 0.5)
    const oldPersonality = { ...pet.personality }
    const oldType = pet.petType

    Object.assign(pet, {
      name: '小豆豆', petType: oldType, mood: 80, hunger: 70, health: 90, days: 1, weight: 5,
      stage: 'baby', evolutionProgress: 0, isSleeping: false, isSick: false,
      costume: 'none', coins: oldCoins, generation: newGen,
      lifeSpan: Math.min(120, 100 + inherited), poopCount: 0,
      personality: oldPersonality,
      skills: { dance: 0, sing: 0, trick: 0, draw: 0 }
    })
    poopTickCounter.value = 0
    stats.breedCount++
    addLog(`🥚 第${newGen}代诞生了！继承了部分性格~`)
    sound.play('evolve')
    saveGame()
    return true
  }

  function selectPetType(type) {
    const pt = PET_TYPES[type]
    pet.petType = type
    pet.health = Math.min(100, 90 + pt.healthBonus)
    addLog(`${pt.icon} 选择了${pt.name}！好好照顾它吧~`)
    sound.play('evolve')
    showModal.value = null
  }

  // ====== 进化 ======
  function checkEvolution() {
    if (pet.stage === 'baby' && pet.evolutionProgress >= 100) {
      pet.stage = 'teen'
      pet.evolutionProgress = 0
      stats.everEvolved++
      addLog('✨ 进化成少年！')
      sound.play('evolve')
    } else if (pet.stage === 'teen' && pet.evolutionProgress >= 100) {
      pet.stage = 'adult'
      pet.evolutionProgress = 100
      stats.everEvolved++
      addLog('🌟 进化成年！')
      sound.play('evolve')
    }
  }

  // ====== 成就 ======
  function checkAchievements() {
    const gameData = { pet, stats }
    ACHIEVEMENTS.forEach(a => {
      if (!unlockedAchievements.value.includes(a.id) && a.check(gameData)) {
        unlockedAchievements.value.push(a.id)
        sound.play('achieve')
        pet.coins += 10
        addLog(`🏆 解锁成就：${a.name}`)
      }
    })
  }

  // ====== 存档 ======
  function saveGame() {
    const data = { pet: { ...pet }, stats: { ...stats }, achievements: unlockedAchievements.value, version: 3 }
    localStorage.setItem('tamagotchi_save', JSON.stringify(data))
    addLog('💾 游戏已保存！')
    sound.play('click')
  }

  function loadGame() {
    try {
      const raw = localStorage.getItem('tamagotchi_save')
      if (!raw) return false
      const data = JSON.parse(raw)
      if (data.version >= 2) {
        Object.assign(pet, data.pet)
        if (!pet.petType) pet.petType = 'chick'
        if (pet.poopCount === undefined) pet.poopCount = 0
        if (!pet.roomItems) pet.roomItems = []
        if (!pet.roomTheme) pet.roomTheme = 'default'
        if (pet.energy === undefined) pet.energy = 100
        if (!pet.inventory) pet.inventory = []
        Object.assign(stats, data.stats)
        unlockedAchievements.value = data.achievements || []
        addLog('📂 存档已加载~')
        return true
      }
    } catch (e) { console.warn('Load failed', e) }
    return false
  }

  function resetGame() {
    localStorage.removeItem('tamagotchi_save')
    location.reload()
  }

  // ====== 游戏循环 ======
  function gameTick() {
    if (currentAction.value) {
      actionTimer.value--
      if (actionTimer.value <= 0) currentAction.value = null
    }

    const pt = PET_TYPES[pet.petType] || PET_TYPES.chick

    if (pet.isSleeping) {
      pet.health = Math.min(100, pet.health + 0.5)
      pet.mood = Math.min(100, pet.mood + 0.3)
    } else {
      pet.hunger = Math.max(0, pet.hunger - pt.hungerRate)
      pet.mood = Math.max(0, pet.mood - pt.moodRate)
      if (pet.hunger < 20) pet.health = Math.max(0, pet.health - 0.6)
      if (pet.mood < 20) pet.health = Math.max(0, pet.health - 0.3)
      if (weather.value === 'rainy') pet.mood = Math.max(0, pet.mood - 0.2)
      if (pet.poopCount >= 2) pet.health = Math.max(0, pet.health - 0.4)
      if (pet.poopCount >= 4) pet.mood = Math.max(0, pet.mood - 0.3)
      if (pet.health < 30 && !pet.isSick) { pet.isSick = true; addLog('⚠️ ' + pet.name + '生病了！') }
    }

    // 排泄生成
    poopTickCounter.value++
    if (poopTickCounter.value >= 25 && !pet.isSleeping) {
      poopTickCounter.value = 0
      if (Math.random() < 0.4 && pet.poopCount < 6) {
        pet.poopCount++
        addLog('💩 ' + pet.name + '拉便便了~')
      }
    }

    pet.lifeSpan = Math.max(0, pet.lifeSpan - 0.02)
    stats.maxMood = Math.max(stats.maxMood, pet.mood)

    // 体力恢复
    if (pet.energy < 100) pet.energy = Math.min(100, pet.energy + 0.5)

    // 房间装饰心情加成（每20tick应用一次）
    if (tickCounter.value === 0 && roomMoodBonus.value > 0) {
      pet.mood = Math.min(100, pet.mood + roomMoodBonus.value * 0.1)
    }

    tickCounter.value++
    if (tickCounter.value >= 20) {
      tickCounter.value = 0
      pet.days++
      stats.totalDays++
      pet.weight += Math.random() * 2 + 0.5
      const ptEvo = PET_TYPES[pet.petType] || PET_TYPES.chick
      pet.evolutionProgress += 5 + ptEvo.evoBonus
      if (pet.days % 10 === 0) addLog(`🎂 第 ${pet.days} 天！`)
      checkEvolution()
      checkAchievements()
    }
  }

  function updateTimeOfDay() {
    const h = new Date().getHours()
    let tod = 'day'
    if (h >= 5 && h < 7) tod = 'dawn'
    else if (h >= 7 && h < 17) tod = 'day'
    else if (h >= 17 && h < 20) tod = 'sunset'
    else tod = 'night'
    timeOfDay.value = tod
  }

  function updateWeather() {
    const r = Math.random()
    if (r < 0.3) weather.value = 'rainy'
    else if (r < 0.45) weather.value = 'snowy'
    else if (r < 0.7) weather.value = 'cloudy'
    else weather.value = 'sunny'
  }

  // 成就列表（用于展示）
  const achievementsList = computed(() => {
    return ACHIEVEMENTS.map(a => ({
      ...a,
      done: unlockedAchievements.value.includes(a.id)
    }))
  })

  return {
    pet, stats, unlockedAchievements, logs, currentAction, actionTimer,
    showModal, showMiniGame, showRoom, exploreResult, weather, timeOfDay,
    weatherName, timeName, stageLabel, moodStars, petDisplayName, petSubText,
    cleanButtonText, canBreed, lifeFillClass, personalityTags, skillsList, achievementsList,
    roomMoodBonus,
    addLog, blocked, feed, heal, petAction, toggleLight, cleanPoop,
    buyItem, trainSkill, setCostume, buyRoomItem, setRoomTheme, explore, breed, selectPetType,
    checkEvolution, checkAchievements, saveGame, loadGame, resetGame,
    gameTick, updateTimeOfDay, updateWeather
  }
}
