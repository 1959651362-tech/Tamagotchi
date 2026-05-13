<template>
  <Teleport to="body">
    <div class="modal-overlay" @click.self="$emit('close')">
      <div class="modal">
        <slot></slot>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
defineEmits(['close'])
</script>
