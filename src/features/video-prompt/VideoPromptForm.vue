<script lang="ts">
import { defineComponent } from 'vue'

export default defineComponent({
  name: 'VideoPromptForm',
  emits: {
    submit: (prompt: string) => prompt.trim().length > 0,
  },
  data() {
    return {
      promptId: `video-prompt-${globalThis.crypto.getRandomValues(new Uint32Array(2)).join('-')}`,
      prompt: '',
      errorMessage: '',
      confirmationMessage: '',
      submissionCount: 0,
    }
  },
  computed: {
    helpId(): string {
      return `${this.promptId}-help`
    },
    errorId(): string {
      return `${this.promptId}-error`
    },
    promptDescriptionIds(): string {
      return this.errorMessage ? `${this.helpId} ${this.errorId}` : this.helpId
    },
  },
  methods: {
    clearFeedback() {
      this.errorMessage = ''
      this.confirmationMessage = ''
    },
    submitPrompt() {
      this.clearFeedback()
      const trimmedPrompt = this.prompt.trim()

      if (!trimmedPrompt) {
        this.errorMessage = 'Enter a prompt describing your video.'
        const promptInput = this.$refs.promptInput
        if (promptInput instanceof HTMLTextAreaElement) {
          promptInput.focus()
        }
        return
      }

      this.$emit('submit', trimmedPrompt)
      this.submissionCount += 1
      this.confirmationMessage = 'Prompt received.'
    },
  },
})
</script>

<template>
  <form class="prompt-form" aria-label="Video prompt form" novalidate @submit.prevent="submitPrompt">
    <div>
      <label class="prompt-label" :for="promptId">Video prompt</label>
      <p :id="helpId" class="prompt-help">
        Describe the video you'd like to create. You can write multiple lines.
      </p>
    </div>

    <textarea
      :id="promptId"
      ref="promptInput"
      v-model="prompt"
      class="prompt-input"
      name="prompt"
      rows="7"
      required
      :aria-invalid="Boolean(errorMessage)"
      :aria-describedby="promptDescriptionIds"
      @input="clearFeedback"
    ></textarea>

    <p v-if="errorMessage" :id="errorId" class="prompt-error" role="alert">
      {{ errorMessage }}
    </p>

    <div class="form-actions">
      <button class="submit-button" type="submit">Submit</button>
      <p class="prompt-confirmation" role="status" aria-atomic="true">
        <span v-if="confirmationMessage" :key="submissionCount">{{ confirmationMessage }}</span>
      </p>
    </div>
  </form>
</template>

<style scoped>
.prompt-form {
  display: grid;
  gap: 16px;
  width: 100%;
  max-width: 720px;
  min-width: 0;
  margin: 0 auto;
  padding: clamp(20px, 4vw, 32px);
  border: 1px solid #e5e5e7;
  border-radius: 12px;
  background: #fff;
}

.prompt-label {
  display: block;
  font-size: 20px;
  font-weight: 600;
}

.prompt-help {
  margin: 8px 0 0;
  color: #626269;
  font-size: 14px;
  line-height: 1.6;
}

.prompt-input {
  width: 100%;
  min-width: 0;
  min-height: 180px;
  padding: 12px;
  resize: vertical;
  border: 1px solid #a9a9b1;
  border-radius: 8px;
  background: #fff;
  color: inherit;
  font: inherit;
  line-height: 1.6;
}

.prompt-input[aria-invalid='true'] {
  border-color: #b42318;
}

.prompt-input:focus-visible,
.submit-button:focus-visible {
  outline: 2px solid #006bdc;
  outline-offset: 3px;
}

.prompt-error,
.prompt-confirmation {
  margin: 0;
  font-size: 14px;
  line-height: 1.6;
  overflow-wrap: anywhere;
}

.prompt-error {
  color: #b42318;
}

.prompt-confirmation {
  color: #17684a;
}

.form-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px 16px;
}

.submit-button {
  min-height: 44px;
  padding: 10px 24px;
  border: 0;
  border-radius: 8px;
  background: #006bdc;
  color: #fff;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}

.submit-button:hover {
  background: #0058b5;
}
</style>
