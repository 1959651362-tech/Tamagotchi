<template>
  <div class="button-section">
    <div class="button-grid">
      <button class="btn btn-feed" @click="$emit('feed')">🍎 喂食</button>
      <button class="btn btn-clean" @click="$emit('cleanPoop')">{{ cleanButtonText }}</button>
      <button class="btn btn-game" @click="$emit('startMiniGame')">🎮 游戏</button>
      <button class="btn btn-pingpong" @click="$emit('startPingPong')">🏓 乒乓</button>
      <button class="btn btn-heal" @click="$emit('heal')">💊 治病</button>
      <button class="btn btn-train" @click="$emit('showTrain')">🎯 训练</button>
      <button class="btn btn-dress" @click="$emit('showShop')">🛒 商店</button>
      <button class="btn btn-light" @click="$emit('toggleLight')">
        💡 {{ pet.isSleeping ? '开灯' : '关灯' }}
      </button>
      <button class="btn btn-save" @click="$emit('saveGame')">💾 存档</button>
      <button class="btn btn-pet" @click="$emit('petAction')">🥰 抚摸</button>
      <button class="btn btn-dress2" @click="$emit('showDress')">🎀 换装</button>
      <button class="btn btn-breed" @click="$emit('breed')" :disabled="!canBreed">🥚 繁衍</button>
      <button class="btn btn-room" @click="$emit('showRoom')">🏠 房间</button>
      <button class="btn btn-explore" @click="$emit('showExplore')">🗺️ 探险</button>
      <button class="btn btn-achieve" @click="$emit('showAchieve')">🏆 成就</button>
    </div>
  </div>
</template>

<script setup>
defineProps({
  pet: Object,
  cleanButtonText: String,
  canBreed: Boolean
})

defineEmits([
  'feed', 'cleanPoop', 'startMiniGame', 'startPingPong', 'heal', 'showTrain', 'showShop',
  'toggleLight', 'saveGame', 'petAction', 'showDress', 'breed', 'showAchieve',
  'showRoom', 'showExplore'
])
</script>

<style scoped>
.btn-pet {
  background: linear-gradient(135deg, #f48fb1, #ec407a);
}
.btn-dress2 {
  background: linear-gradient(135deg, #ea80fc, #d500f9);
}
.btn-breed {
  background: linear-gradient(135deg, #ce93d8, #ab47bc);
}
.btn-achieve {
  background: linear-gradient(135deg, #80deea, #26c6da);
}
.btn-room {
  background: linear-gradient(135deg, #a5d6a7, #66bb6a);
}
.btn-explore {
  background: linear-gradient(135deg, #ffcc80, #ffa726);
}
.btn-pingpong {
  background: linear-gradient(135deg, #4fc3f7, #0288d1);
}
</style>
