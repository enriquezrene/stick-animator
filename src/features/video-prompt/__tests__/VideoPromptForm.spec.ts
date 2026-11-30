import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { mount, type VueWrapper } from '@vue/test-utils'
import { nextTick } from 'vue'
import { VideoPromptForm } from '../index'

describe('VideoPromptForm', () => {
  let wrapper: VueWrapper<InstanceType<typeof VideoPromptForm>>

  beforeEach(() => {
    wrapper = mount(VideoPromptForm, { attachTo: document.body })
  })

  afterEach(() => {
    wrapper.unmount()
    document.body.replaceChildren()
  })

  async function submitForm() {
    const event = new Event('submit', { bubbles: true, cancelable: true })
    wrapper.get('form').element.dispatchEvent(event)
    await nextTick()
    return event
  }

  it('renders an associated label, help text, and an enabled Submit button', () => {
    const input = wrapper.get('textarea')
    const helpId = input.attributes('aria-describedby')

    expect(wrapper.get('label').text()).toBe('Video prompt')
    expect(wrapper.get('label').attributes('for')).toBe(input.attributes('id'))
    expect(wrapper.get(`[id="${helpId}"]`).text()).toContain('multiple lines')
    expect(input.element.required).toBe(true)
    expect(input.attributes('aria-invalid')).toBe('false')
    expect(wrapper.get('button').text()).toBe('Submit')
    expect(wrapper.get('button').attributes('type')).toBe('submit')
    expect(wrapper.get('button').element.disabled).toBe(false)
    expect(wrapper.get('form').element.noValidate).toBe(true)
    expect(wrapper.get('[role="status"]').text()).toBe('')
  })

  it('uses distinct field and feedback IDs for separate instances', async () => {
    const pairedForms = mount({
      components: { VideoPromptForm },
      template: '<div><VideoPromptForm /><VideoPromptForm /></div>',
    })

    try {
      const firstForm = pairedForms.get('form:first-child')
      const secondForm = pairedForms.get('form:last-child')
      await firstForm.trigger('submit')
      await secondForm.trigger('submit')

      expect(firstForm.get('textarea').attributes('id')).not.toBe(
        secondForm.get('textarea').attributes('id'),
      )
      expect(firstForm.get('[role="alert"]').attributes('id')).not.toBe(
        secondForm.get('[role="alert"]').attributes('id'),
      )
    } finally {
      pairedForms.unmount()
    }
  })

  it.each(['', '   ', '\t\n  '])('rejects invalid prompt %j and focuses the field', async (value) => {
    const input = wrapper.get('textarea')
    await input.setValue(value)
    const event = await submitForm()
    const error = wrapper.get('[role="alert"]')

    expect(event.defaultPrevented).toBe(true)
    expect(wrapper.emitted('submit')).toBeUndefined()
    expect(error.text()).toBe('Enter a prompt describing your video.')
    expect(input.attributes('aria-invalid')).toBe('true')
    expect(input.attributes('aria-describedby')?.split(' ')).toContain(error.attributes('id'))
    expect(document.activeElement).toBe(input.element)
    expect(wrapper.get('[role="status"]').text()).toBe('')
  })

  it('emits a trimmed multiline prompt without reloading or replacing the input', async () => {
    const value = '  A stick figure walks.\nThen it waves.  '
    const input = wrapper.get('textarea')
    await input.setValue(value)
    const event = await submitForm()

    expect(event.defaultPrevented).toBe(true)
    expect(wrapper.emitted('submit')).toEqual([['A stick figure walks.\nThen it waves.']])
    expect(input.element.value).toBe(value)
    expect(input.attributes('aria-invalid')).toBe('false')
    expect(wrapper.find('[role="alert"]').exists()).toBe(false)
    expect(wrapper.get('[role="status"]').text()).toBe('Prompt received.')
    expect(wrapper.get('[role="status"]').attributes('aria-atomic')).toBe('true')
  })

  it('clears an error when editing and allows a corrected submission', async () => {
    await submitForm()
    const errorId = wrapper.get('[role="alert"]').attributes('id')
    const input = wrapper.get('textarea')
    await input.setValue('A stick figure jumps.')

    expect(wrapper.find('[role="alert"]').exists()).toBe(false)
    expect(input.attributes('aria-invalid')).toBe('false')
    expect(input.attributes('aria-describedby')?.split(' ')).not.toContain(errorId)
    await submitForm()

    expect(wrapper.emitted('submit')).toEqual([['A stick figure jumps.']])
    expect(wrapper.get('[role="status"]').text()).toBe('Prompt received.')
  })

  it('clears stale confirmation when editing without submitting again', async () => {
    const input = wrapper.get('textarea')
    await input.setValue('A stick figure runs.')
    await submitForm()
    await input.setValue('A stick figure dances.')

    expect(wrapper.get('[role="status"]').text()).toBe('')
    expect(input.element.value).toBe('A stick figure dances.')
    expect(wrapper.emitted('submit')).toEqual([['A stick figure runs.']])
  })

  it('emits one event per repeated submission and retains the prompt', async () => {
    await wrapper.get('textarea').setValue('A stick figure waves.')
    await submitForm()
    await submitForm()

    expect(wrapper.emitted('submit')).toEqual([
      ['A stick figure waves.'],
      ['A stick figure waves.'],
    ])
    expect(wrapper.get('textarea').element.value).toBe('A stick figure waves.')
    expect(wrapper.get('[role="status"]').text()).toBe('Prompt received.')
  })

  it('removes confirmation when a subsequent submission is invalid', async () => {
    await wrapper.get('textarea').setValue('A stick figure waves.')
    await submitForm()
    await wrapper.get('textarea').setValue('   ')
    await submitForm()

    expect(wrapper.get('[role="status"]').text()).toBe('')
    expect(wrapper.get('[role="alert"]').text()).toBe('Enter a prompt describing your video.')
    expect(wrapper.emitted('submit')).toEqual([['A stick figure waves.']])
  })
})
