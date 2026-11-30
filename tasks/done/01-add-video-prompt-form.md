# Add a Video Prompt Form

## Overview

Add a form to the Home page with a multiline text area and a Submit button. Users
will enter a prompt describing the video they want to create. This task captures
and submits that prompt locally so video generation can be integrated later.

## Why

Users need a place to describe their desired video. A dedicated prompt form provides
the starting point for the future video generation flow.

## Assumptions

- The form will appear on the existing Home page, below the navigation bar.
- Video generation, backend integration, authentication, and prompt persistence are
  outside the scope of this task.
- A prompt must contain at least one non-whitespace character to be submitted.
- The form will preserve the entered text after submission so the user can edit it.
- The implementation will use the existing Vue 3 and TypeScript stack and follow
  the feature organization and component guidelines in `AGENTS.md`.

## Acceptance Criteria

- [ ] Home displays a form containing one multiline text area and a Submit button.
- [ ] The text area has a visible, associated label describing the video prompt.
- [ ] Users can enter and edit multiline prompts using the keyboard.
- [ ] Submitting an empty or whitespace-only prompt is prevented, with an accessible
      validation message explaining what is required.
- [ ] Submitting a valid prompt prevents a page reload and exposes its trimmed value
      through a typed form submission event for future video generation integration.
- [ ] A valid submission shows an accessible confirmation that the prompt was received,
      without suggesting a video has been generated or generation has started.
- [ ] The entered text remains available for editing after submission.
- [ ] The form fits mobile and desktop viewports and provides visible keyboard focus.
- [ ] The existing navigation and Home route continue to work.
- [ ] Submission does not call a generation API or attempt to generate a video.
- [ ] Focused component tests cover invalid prompts, valid submission, and retained input.

## Technical Notes

- Keep the form in `src/features/video-prompt/` and expose it through that feature's
  public `index.ts`. Compose it from the existing Home feature.
- Keep form input and validation state local to the form component.

## Plan

### Acceptance criteria review

The criteria are sufficient for a local prompt form. Submission means validating
the input, emitting its trimmed value, and showing local confirmation. It does not
mean starting video generation or sending data to a backend.

The original navigation test explicitly required an empty Home page. Its updated
expectations cover the prompt form while preserving route and navigation checks.
Keep the acceptance criteria unchecked until implementation has been verified.

### Files to create or modify

| Action | File | Responsibility |
| --- | --- | --- |
| Create | `src/features/video-prompt/VideoPromptForm.vue` | Form, local state, validation, typed submission event, feedback, and scoped styles. |
| Create | `src/features/video-prompt/index.ts` | Export the form as the feature's public interface. |
| Create | `src/features/video-prompt/__tests__/VideoPromptForm.spec.ts` | Verify validation, submission, accessibility attributes, feedback, and retained input. |
| Modify | `src/features/home/HomeView.vue` | Compose the form inside the existing Home main landmark. |
| Modify | `src/app/__tests__/navigation.spec.ts` | Verify Home navigation now reaches the form instead of an empty page. |

No changes are expected to routes, navigation markup, dependencies, stores, or
backend services. Keep new source files within the limits defined in `AGENTS.md`.

### Ordered implementation steps

1. **Create the self-contained form and its public export.**
   - Use `<script lang="ts">` with `defineComponent` and the Options API. Keep the
     prompt, validation, and confirmation state in `data()`, derived values in
     `computed`, and actions in `methods`. Declare a typed `submit` event through
     `emits`; no store or separate abstraction is needed for this scope.
   - Add a semantic form with `@submit.prevent`, a visible label associated with
     the text area, and a button with `type="submit"` and the text `Submit`.
   - Use unique IDs for the text area and feedback associations. Preserve normal
     text area behavior so Enter inserts a newline and Tab reaches the button.
   - Export `VideoPromptForm` from the feature's `index.ts`.
   - Verification: review the label association, event payload type, public export,
     and native keyboard behavior. The component tests in step 3 verify the contract.

2. **Implement validation, feedback, and responsive styles in the form.**
   - Handle validation in the submit handler. Trim a copy of the input and reject
     it when empty. Keep Submit enabled so invalid submission can explain the error.
   - Use `novalidate` on the form to prevent native validation from bypassing the
     custom handler. Mark the field as required, associate its error with
     `aria-describedby`, set `aria-invalid` when appropriate, and announce the error.
   - On invalid submission, emit nothing, remove any previous success message, and
     focus the text area. On valid submission, clear errors, emit exactly one
     trimmed string, and announce `Prompt received.` through a live status region.
   - Preserve the raw input, including leading spaces and internal line breaks.
     Clear stale error and success feedback when the user edits the prompt.
   - Keep the text area width within its container, allow vertical resizing, and
     provide adequate spacing, visible focus, and readable feedback on small screens.
   - Verification: review each state transition and confirm there are no network,
     storage, or video-generation calls. Steps 3 and 5 cover automated and visual checks.

3. **Add focused component tests after the submission behavior is defined.**
   - Use Vitest and Vue Test Utils with the existing jsdom setup. Mount in the
     document when testing focus, and unmount and clean up after each test.
   - Cover empty input and whitespace-only input, including spaces, tabs, and
     newlines: an associated error is shown and no submission event is emitted.
   - Cover a multiline prompt with surrounding whitespace: one trimmed payload is
     emitted, internal line breaks remain, default submission is prevented, and
     the original text area value remains unchanged.
   - Cover confirmation wording, error recovery, clearing stale feedback on edits,
     and repeated valid submissions producing one event per submission.
   - Verify the visible label and its association, required state, invalid state,
     error description, and live confirmation region through rendered attributes.
   - Verification for the user: run
     `npm run test:unit -- --run src/features/video-prompt/__tests__/VideoPromptForm.spec.ts`.

4. **Integrate the form into Home and update the navigation regression test.**
   - Import `VideoPromptForm` from `@/features/video-prompt` in `HomeView.vue` and
     render it inside the existing `<main aria-label="Home">`. Keep the main landmark
     in Home and avoid adding another main landmark inside the form.
   - Home only composes the component; do not add a placeholder backend handler.
     The component event is the extension point for a future generation task.
   - Rename the navigation test to describe reaching the prompt form. Replace its
     empty-content assertions with checks for the labeled text area and Submit button.
     Retain checks that the single Home link navigates from another route to Home
     and remains marked as the current page.
   - Verification for the user: run
     `npm run test:unit -- --run src/app/__tests__/navigation.spec.ts`.

5. **Complete verification from the repository root.**
   - The user runs the following commands; do not execute them automatically:

     ```sh
     npm run format
     npm run lint
     npm run test:unit -- --run
     npm run build
     npm run dev
     ```

   - Review formatter and linter changes for unrelated edits. Confirm the build
     includes successful type checking and the full test suite passes.
   - In the browser, check desktop and a 320px-wide viewport for overflow. Use only
     the keyboard to reach the text area, enter multiple lines, and submit the form.
   - Check invalid input, correction after an error, valid submission, editing after
     success, repeated submission, retained text, and Home navigation. Confirm visible
     focus and feedback announcements with a screen reader when available.
   - Inspect the browser Network panel while submitting: no generation request should
     appear, and the page must not reload. Do not promise persistence across reloads
     or route unmounts; persistence is outside this task's scope.
   - Do not add an arbitrary prompt length limit or disable multiline editing. A
     backend-specific limit can be specified with the future generation integration.
   - Record checks actually completed and any remaining gaps before marking the
     corresponding acceptance criteria complete.

### Implementation status

The form, Home integration, component tests, and updated navigation regression test
have been added. All application components now use the Options API, enforced by
the Vue component API style lint rule. Acceptance criteria remain unchecked pending
verification. No shell, formatting, lint, test, build, or development-server commands
were run. The user should
run the verification commands above and complete the browser and accessibility checks.
