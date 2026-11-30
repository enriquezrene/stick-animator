import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { createMemoryHistory, createRouter, type Router } from 'vue-router'
import App from '@/App.vue'
import { homeRoutes } from '@/features/home'

describe('Home navigation', () => {
  let router: Router
  let wrapper: VueWrapper

  beforeEach(async () => {
    router = createRouter({
      history: createMemoryHistory(),
      routes: [
        ...homeRoutes,
        { path: '/other', component: { template: '<main>Another page</main>' } },
      ],
    })
    await router.push('/other')
    await router.isReady()

    wrapper = mount(App, { global: { plugins: [router] } })
  })

  afterEach(() => {
    wrapper.unmount()
  })

  it('returns to the prompt form while keeping the Home navigation visible', async () => {
    expect(wrapper.get('main').text()).toBe('Another page')

    const navigation = wrapper.get('nav[aria-label="Main navigation"]')
    expect(navigation.findAll('a')).toHaveLength(1)
    const homeLink = navigation.get('a')
    expect(homeLink.text()).toBe('Home')
    await homeLink.trigger('click')
    await flushPromises()

    expect(router.currentRoute.value.name).toBe('home')
    expect(wrapper.findAll('main')).toHaveLength(1)
    expect(wrapper.get('main').attributes('aria-label')).toBe('Home')
    const form = wrapper.get('main form')
    expect(form.get('label').text()).toBe('Video prompt')
    expect(form.get('label').attributes('for')).toBe(form.get('textarea').attributes('id'))
    expect(form.get('button[type="submit"]').text()).toBe('Submit')
    expect(wrapper.get('nav a').attributes('aria-current')).toBe('page')
  })
})
