<script lang="ts">
import { defineComponent } from 'vue'
import { RouterView } from 'vue-router'
import AppNavigation from './app/AppNavigation.vue'

export default defineComponent({
  name: 'App',
  components: { AppNavigation, RouterView },
})
</script>

<template>
  <AppNavigation />
  <RouterView />
</template>
