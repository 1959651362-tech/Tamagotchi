<template>
  <Teleport to="body">
    <div class="room-overlay">
      <div class="room-container" :style="themeStyle">
        <!-- 墙壁区域 -->
        <div class="room-wall" :style="{ background: theme.wallColor }">
          <div v-for="item in wallItems" :key="item.id" class="room-item wall-item">
            <span class="room-item-icon">{{ item.icon }}</span>
          </div>
        </div>
        <!-- 地板区域 -->
        <div class="room-floor" :style="{ background: theme.floorColor }">
          <div v-for="item in floorItems" :key="item.id" class="room-item floor-item"
               :style="getItemPosition(item)">
            <span class="room-item-icon">{{ item.icon }}</span>
            <span class="room-item-label">{{ item.name }}</span>
          </div>
          <!-- 宠物在房间中间 -->
          <div class="room-pet">
            <span class="room-pet-emoji">{{ petIcon }}</span>
          </div>
        </div>
        <!-- 顶部信息栏 -->
        <div class="room-hud">
          <div class="room-title">🏠 {{ petName }}的房间</div>
          <div class="room-bonus" v-if="moodBonus > 0">心情加成 +{{ moodBonus }}</div>
        </div>
        <!-- 底部按钮 -->
        <div class="room-actions">
          <button class="room-btn" @click="$emit('showRoomShop')">🛒 装饰商店</button>
          <button class="room-btn theme-btn" @click="$emit('showTheme')">🎨 换主题</button>
          <button class="room-btn back-btn" @click="$emit('close')">↩️ 返回</button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { computed } from 'vue'
import { ROOM_ITEMS, ROOM_THEMES, PET_TYPES } from '../data/constants.js'

const props = defineProps({
  pet: Object,
  moodBonus: Number
})

defineEmits(['close', 'showRoomShop', 'showTheme'])

const theme = computed(() => ROOM_THEMES.find(t => t.id === props.pet.roomTheme) || ROOM_THEMES[0])

const themeStyle = computed(() => ({
  background: theme.value.bgColor
}))

const petIcon = computed(() => {
  const pt = PET_TYPES[props.pet.petType] || PET_TYPES.chick
  return pt.icon
})

const petName = computed(() => props.pet.name)

const ownedItems = computed(() => {
  return props.pet.roomItems.map(id => ROOM_ITEMS.find(i => i.id === id)).filter(Boolean)
})

const wallItems = computed(() => ownedItems.value.filter(i => i.category === 'wall'))
const floorItems = computed(() => ownedItems.value.filter(i => i.category === 'furniture'))

function getItemPosition(item) {
  // 根据物品ID给一个固定位置
  const positions = {
    bed_pink: { left: '5%', bottom: '10%' },
    plant: { right: '8%', bottom: '15%' },
    lamp: { left: '30%', bottom: '5%' },
    shelf: { right: '5%', top: '10%' },
    carpet: { left: '35%', bottom: '20%' },
    tv: { left: '15%', bottom: '30%' },
    aquarium: { right: '15%', bottom: '25%' },
    piano: { left: '5%', bottom: '40%' },
    rocket: { right: '20%', bottom: '45%' },
    cake_deco: { left: '45%', bottom: '5%' },
    mirror: { left: '60%', bottom: '10%' },
  }
  return positions[item.id] || { left: '50%', bottom: '20%' }
}
</script>

<style scoped>
.room-overlay {
  position: fixed; top: 0; left: 0; width: 100%; height: 100%;
  background: rgba(0,0,0,0.5); z-index: 55;
  display: flex; justify-content: center; align-items: center;
}
.room-container {
  width: 480px; height: 480px; border-radius: 24px;
  position: relative; overflow: hidden;
  box-shadow: 0 12px 40px rgba(0,0,0,0.2);
}
.room-wall {
  height: 45%; position: relative;
  border-bottom: 4px solid rgba(0,0,0,0.1);
}
.room-floor {
  height: 55%; position: relative;
}
.room-hud {
  position: absolute; top: 12px; left: 0; width: 100%;
  display: flex; justify-content: space-between; align-items: center;
  padding: 0 16px; z-index: 2;
}
.room-title {
  font-size: 14px; font-weight: 700; color: rgba(0,0,0,0.6);
  text-shadow: 0 1px 2px rgba(255,255,255,0.5);
}
.room-bonus {
  font-size: 11px; color: #ff9800; font-weight: 600;
  background: rgba(255,255,255,0.7); padding: 2px 8px; border-radius: 8px;
}
.room-pet {
  position: absolute; left: 50%; top: 40%;
  transform: translate(-50%, -50%);
  font-size: 48px;
  animation: petBounce 2s ease-in-out infinite;
}
@keyframes petBounce {
  0%,100% { transform: translate(-50%, -50%); }
  50% { transform: translate(-50%, -55%); }
}
.room-item { position: absolute; text-align: center; }
.room-item-icon { font-size: 28px; }
.room-item-label {
  display: block; font-size: 9px; color: rgba(0,0,0,0.4);
  margin-top: 2px;
}
.room-actions {
  position: absolute; bottom: 12px; left: 0; width: 100%;
  display: flex; justify-content: center; gap: 8px; z-index: 2;
}
.room-btn {
  padding: 8px 16px; border: none; border-radius: 12px;
  font-size: 12px; font-weight: 600; cursor: pointer;
  color: white; text-shadow: 0 1px 2px rgba(0,0,0,0.15);
  background: linear-gradient(135deg, #80cbc4, #26a69a);
  transition: all 0.2s;
}
.room-btn:hover { transform: translateY(-2px); box-shadow: 0 4px 12px rgba(0,0,0,0.15); }
.theme-btn { background: linear-gradient(135deg, #ce93d8, #ab47bc); }
.back-btn { background: linear-gradient(135deg, #b0bec5, #78909c); }
</style>
