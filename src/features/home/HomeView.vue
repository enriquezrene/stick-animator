<script lang="ts">
import { defineComponent } from 'vue'
import { VideoPromptForm } from '@/features/video-prompt'

export default defineComponent({
  name: 'HomeView',
  components: { VideoPromptForm },
})
</script>

<template>
  <main class="home-page" aria-label="Home">
    <VideoPromptForm />
  </main>
</template>

<style scoped>
.home-page {
  flex: 1;
  min-width: 0;
  padding: clamp(24px, 5vw, 48px) 16px;
}
</style>
