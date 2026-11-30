# Generate One Stick Figure Image from a Prompt

## Overview

Connect the existing Home prompt form to image generation. Read the user's submitted
text and generate one image depicting the requested subject or action in the style
of the attached reference: a simple, expressive stick figure drawn in black lines
on a light, subtly textured paper background.

Display the generated image on Home. This task produces one still image per valid
submission; video generation, animation, frame sequences, and multiple image variants
are outside its scope.

## Why

The current form only acknowledges the prompt locally. Users need to see their text
turned into a visual result. Generating one image establishes the first working
generation flow before introducing video or multiple frames.

## Assumptions

- The existing text area and Submit button are the entry point; no additional prompt
  field or reference-upload control is required.
- Empty and whitespace-only prompts remain invalid. Valid prompts are trimmed while
  preserving meaningful internal line breaks.
- The reference defines the visual style, not a fixed pose. The character's pose,
  action, and expression should follow the submitted prompt where applicable.
- The intended style is black, hand-drawn linework, a round head, a simple face,
  thin body and limbs, and a light paper background with minimal visual clutter.
- The image provider, model, response format, and backend hosting are not selected
  yet. Planning must define that integration and its required configuration.
- Provider credentials, if required, must remain on the server. The frontend will
  use an application endpoint rather than expose secrets in browser code.
- One successful submission produces exactly one image. A later success replaces
  the displayed result rather than creating a gallery or history.
- Prompt text is preserved after success or failure. Saving prompts or generated
  images across reloads is outside this task's scope.
- Implementation follows the existing Vue 3 Options API, TypeScript, feature
  organization, and small-file guidelines in `AGENTS.md`.
- The generated image will always use as background the file in src/assets/background.jped

## Acceptance Criteria

- [ ] Submitting the existing form reads its current prompt and requests one generated
      image using the trimmed text and the reference style guidance.
- [ ] Empty or whitespace-only input shows accessible validation feedback and makes
      no generation request.
- [ ] A visible, accessible loading state appears while generation is pending, and
      duplicate or concurrent submissions are prevented.
- [ ] A successful request displays exactly one generated image on Home without
      reloading the page. The result is not a static copy of the reference or a fixed
      placeholder independent of the prompt.
- [ ] The image reflects the submitted prompt while following the reference's simple
      black stick figure and light paper style. For example, waving and jumping
      prompts should produce the corresponding distinct poses.
- [ ] The displayed result is associated with the prompt submitted for that request,
      even if the text area has subsequently been edited.
- [ ] A later successful submission replaces the previous image without accumulating
      images, generating extra variants, or producing video frames.
- [ ] API failures, invalid image responses, and image-loading failures show an
      accessible error instead of claiming generation succeeded. Loading ends and
      the user can retry without losing the entered prompt.
- [ ] The existing local `Prompt received.` acknowledgement is replaced or integrated
      with generation feedback so it cannot be mistaken for a completed image result.
- [ ] The result has descriptive alternative text, preserves its aspect ratio, and
      fits mobile and desktop viewports without horizontal overflow.
- [ ] Provider secrets remain server-side and are absent from client code, browser
      requests to the application endpoint, and committed configuration files.
- [ ] The integration's configuration and local startup instructions are documented,
      including any backend service needed to generate an image.
- [ ] Existing Home navigation, keyboard access, and prompt validation continue to work.
- [ ] Focused tests cover prompt submission, invalid input, loading and duplicate-submit
      protection, a single successful result, replacement of that result, and failure
      recovery. Automated tests use mocked generation responses rather than paid calls.
- [ ] Manual verification with a configured provider confirms a real image is generated
      from the prompt and visually follows the reference style.

## Technical Notes

- Style reference: [stick-figure-style-reference.png](../assets/galeria-imagenes.jpeg).
- Keep image generation UI, request state, services, and tests within a focused feature.
  Compose it with the existing prompt feature through public interfaces on Home.
- Isolate provider-specific logic and keep frontend and backend request contracts typed.
  The exact files and integration approach will be decided during planning.
- Do not run verification commands automatically; provide them for the user to execute.

## Plan

### Confirmed decisions and acceptance criteria review

- Personal use only, with English and Spanish prompts.
- Search the supplied gallery first. Reuse a suitable drawing unchanged; do not
  call Claude for a known match or redraw that pose to improve its appearance.
- Extract the chosen figure from its cell, remove grid lines and its original
  paper background, and center it on `src/assets/background.jpeg`. Uniform scaling
  is allowed; changing the figure's pose or proportions is not.
- If no suitable pose exists, use Claude to describe a new vector drawing. Render
  it as SVG in the browser and composite it onto the same background. Claude is
  providing drawing data, not generating a raster image through an image model.
- Use one Vercel Function for Claude access. Keep the API key server-side and
  protect the deployed app and endpoint with the owner's Vercel login.
- Provide a downloadable PNG. The user will manually add new drawings to the gallery;
  do not automatically modify repository files or introduce a database or cloud gallery.
- Claude API usage is paid. Gallery matches require no provider usage. Do not assume
  a free API tier or automatically retry paid requests.

These decisions refine the earlier criteria: "one generated image" means one final
output from either source. The prohibition on a static placeholder does not prohibit
reusing a genuinely matching gallery drawing. A generation request is only necessary
for a gallery miss. Keep acceptance criteria unchecked until verified.

The gallery is `tasks/assets/galeria-imagenes.jpeg`; the Technical Notes link's label
does not match its target. The background assumption's `.jped` extension is a typo;
the existing file is `src/assets/background.jpeg`. Use these actual files without
renaming or overwriting the originals.

### Files to create or modify

| Area | Files | Responsibility |
| --- | --- | --- |
| Image feature UI | Create `src/features/stick-image/ImageResult.vue` and `index.ts` | Show one result, its submitted prompt/source, and PNG download; expose the public API. |
| Public contracts | Create `src/features/stick-image/contracts.ts` | Public browser-independent types and pure schema/validation exports shared with the Vercel code. |
| Gallery catalog | Create feature-local `catalog/poses.ts`, `catalog/aliases.ts`, and `assets/gallery.jpeg` | Copy the source gallery unchanged; record crop rectangles, pose descriptions, and bilingual aliases. Split large catalogs by action group. |
| Matching and validation | Create feature-local `domain/matchPose.ts`, `domain/drawingSchema.ts`, and `domain/validateDrawing.ts` | Conservative local matching and bounded drawing-data validation. |
| Browser services | Create feature-local `services/extractPose.ts`, `services/renderDrawing.ts`, `services/composeImage.ts`, `services/requestDrawing.ts`, and `services/createImage.ts` | Extract gallery strokes, render SVG, composite the background, call the endpoint, and coordinate the image pipeline. |
| Form integration | Modify `src/features/video-prompt/VideoPromptForm.vue` and `src/features/home/HomeView.vue` | Add parent-controlled pending/feedback behavior; compose the prompt and image features through public interfaces. |
| Vercel endpoint | Create `api/generate-pose.ts` and `server/stick-image/` modules for the handler, Claude client, and drawing instructions | Thin API entry point and isolated server-side Claude integration. |
| Tests | Add image-feature `__tests__/*.spec.ts` and `server/stick-image/__tests__/*.spec.ts`; update existing prompt and navigation tests | Cover matching, request handling, component behavior, and integration. |
| Tooling and setup | Update `package.json`, lockfile, `tsconfig.node.json`, `eslint.config.ts`, `.gitignore`, and `README.md`; add `.env.example` | Server SDK, Vercel development command, type/lint coverage, ignored local secrets, and setup instructions. |

Paths described as feature-local are under `src/features/stick-image/`. Keep modules
below 200 source lines and components on the Options API. `contracts.ts` is an explicit
public entry point for the server; it must not import Vue, browser services, or assets.

### Ordered implementation and verification

1. **Define the gallery and drawing contracts.**
   - Define a pose entry with a stable ID, crop rectangle, description, supported
     actions/attributes, and English/Spanish aliases. Preserve the original prompt
     separately from its normalized matching text.
   - Define a bounded `DrawingSpec` of approved vector primitives, such as circles,
     lines, polylines, and curves, with finite coordinates and fixed black styling.
     Use structured numeric curve commands rather than arbitrary SVG path strings.
   - Define success/error response shapes and a final result containing the image
     Blob, submitted prompt, source (`gallery` or `claude`), and optional pose ID.
   - Verification: review server-safe imports and add tests for unknown primitives,
     invalid coordinates, excessive shape counts, and malformed drawing responses.

2. **Catalog and extract the existing poses before integrating AI.**
   - Copy the gallery into the feature's assets so Vite bundles it with the app.
     Inspect all usable cells and record individual crop bounds rather than assuming
     the JPEG has a perfectly uniform grid. Exclude clipped or unreadable cells.
   - Label distinct actions, props, expressions, and orientations in both languages.
     Keep materially different poses as separate entries and resolve equivalent
     duplicates deterministically.
   - Use browser canvas pixel operations to crop and mask the paper/grid, preserving
     the dark stroke contours. Do not trace, regenerate, reposition limbs, or invent
     details for a gallery match. Keep this extraction separate from compositing.
   - Verification: check crop bounds against source dimensions; visually compare
     every cataloged extraction with its source cell. Verify fingers/feet remain
     intact and grid lines/paper do not appear around the figure. Small JPEG cells
     limit sharpness when enlarged; do not hide that by silently redrawing them.

3. **Implement conservative, bilingual gallery matching.**
   - Normalize case, accents, whitespace, and punctuation only for lookup. Match
     complete words/phrases and curated aliases, not arbitrary substrings.
   - Select a pose only when its metadata satisfies the meaningful requested action
     and attributes. Ignore harmless filler words, not requested objects or poses.
     Treat negation, conflicting actions, and unsupported details conservatively.
   - Return a typed match or no-match result. Do not return an unrelated default pose
     or use an AI call to decide between equivalent catalog entries.
   - Verification: test equivalent English/Spanish prompts, accent variations,
     ambiguous/negated prompts, unknown actions, requested props, and deterministic
     duplicate handling. A known match must make zero Claude requests.

4. **Build the common browser rendering and PNG pipeline.**
   - Import the actual background asset and use its native dimensions/aspect ratio.
     Draw the paper first, then center the extracted pose or generated SVG within
     consistent margins, preserving proportions and avoiding clipping.
   - Render validated `DrawingSpec` data through a fixed SVG serializer with an
     allowlist of elements/attributes. Do not inject provider markup with `v-html`,
     execute generated code, or permit scripts, external URLs, or `foreignObject`.
   - Decode the foreground and background before compositing and create one PNG Blob.
     Treat decoding, canvas-context, and export failures as errors rather than success.
   - Verification: unit-test geometry, allowed SVG output, failure handling, and the
     renderer's contract with mocked canvas APIs. Actual visual output and downloaded
     PNG pixels require a browser check; jsdom tests alone cannot establish quality.

5. **Add the minimal, protected Claude fallback on Vercel.**
   - Create a same-origin `POST /api/generate-pose` accepting only the prompt. Validate
     the body and documented size limits server-side; reject other methods and do
     not accept a caller-supplied model, system instructions, or provider URL.
   - Keep the thin endpoint separate from `server/stick-image/` implementation.
     Import only the feature's public server-safe contracts/schema as needed.
   - Use the Anthropic server SDK with `ANTHROPIC_API_KEY` and `CLAUDE_MODEL` as
     server-only settings. Start with `claude-sonnet-5-5`, configurable without
     frontend changes; reconfirm availability when implementing. Set bounded output
     tokens, a timeout below the Function duration, and zero automatic SDK retries.
   - Request schema-constrained JSON with `output_config.format`. Supply fixed style
     instructions derived from the gallery; treat the user's bilingual prompt as
     data. Claude returns drawing primitives, not raw executable SVG or a background.
   - Validate responses independently of the model schema and handle refusals,
     truncation, malformed output, invalid keys, quota exhaustion, and timeouts.
     Return safe typed errors and `Cache-Control: no-store`; do not log secrets.
   - Configure Vercel Authentication with **All Deployments** protection on a personal
     project with no other users granted access and no shared bypass links. Store the
     key as a Vercel Secret, never a `VITE_` variable. Verify direct API URLs are
     protected before enabling paid calls.
   - Verification: Node-environment handler tests mock Claude and cover valid and
     rejected requests, output validation, missing configuration, and upstream errors.
     Check deployed access separately: a signed-out request must not reach Claude,
     and the owner's signed-in request must work without a browser-visible API key.

6. **Wire the existing form into the complete flow.**
   - Let Home compose the prompt form and public image-feature API. Keep orchestration
     state local: pending state, submitted-prompt snapshot, error, and one result.
   - Extend the form with typed parent-controlled submission/feedback options while
     retaining its input and validation. Guard submission in both the form and parent;
     disable Submit during work and announce progress for lookup/rendering or AI.
   - Run local matching first. A match uses extraction/compositing only; a true miss
     calls the Vercel endpoint once. An asset-loading failure is an error, not a
     reason to incur an unexpected AI call.
   - Replace `Prompt received.` with feedback describing the actual operation. Mark
     success only after the image is usable. Keep the submitted prompt and source
     beside the result so later edits cannot mislabel an older image.
   - Retain the previous successful result on failure; replace it only after a new
     result is ready. Abort pending fetches on unmount, ignore late responses, and
     release Blob URLs on replacement/unmount. Loading must end on every error path.
   - Verification: component/integration tests cover blank input, both source paths,
     repeated clicks, edits during work, replacement, failure/retry, unmount, retained
     input, accessible feedback, and unchanged Home navigation. Mock network calls.

7. **Add downloads and document manual reuse/setup.**
   - `ImageResult.vue` displays one responsive image with descriptive alt text and a
     Download PNG action using a safe filename. Download the same composited output
     being displayed, not a second generated variant.
   - Document that downloading does not automatically update the gallery. After the
     user adds a drawing, update its crop/asset entry and bilingual labels, then
     redeploy so subsequent matching can reuse it without Claude.
   - Add placeholder-only `.env.example`; ignore `.env`, local environment files,
     and `.vercel/`, keeping the example tracked. Explain paid API usage and the
     manual Anthropic account spending controls available to the owner.
   - Add a `dev:full` script using Vercel CLI to serve Vite and the API together;
     keep `dev` for frontend/gallery-only development. Document local secret setup,
     loopback-only development access, Vercel login, deployment protection, and model
     configuration. A plain Vite server does not provide the Claude endpoint.
   - Extend Node type checking to `api/` and `server/`, lint the new server tests,
     and run those tests in Node rather than jsdom. The server SDK must not enter
     the client bundle. Add `vercel.json` only if runtime/duration/routing settings
     require it; never rewrite `/api/*` to the SPA HTML fallback.
   - Verification: check the downloaded file, update/reuse instructions, configuration
     examples, server type coverage, and the absence of credentials in client assets.

8. **Hand verification to the user; do not execute commands.**
   - After implementation, provide these commands from the repository root. The
     install updates the lockfile for the server SDK and Vercel development tooling:

     ```sh
     npm install
     npm run format
     npm run lint
     npm run test:unit -- --run
     npm run build
     npm run dev:full
     ```

   - Also provide a targeted Prettier command for the changed server/configuration
     and Markdown files, since `npm run format` currently covers only `src/`.
   - The user checks gallery hits in both languages, one genuinely absent pose using
     the configured Claude account, PNG download, mobile layout, keyboard operation,
     accessible feedback, error recovery, and signed-out versus owner access.
   - Confirm gallery hits make no provider call, a fallback makes one bounded call,
     output uses the exact background asset, and no video/multiple variants or
     automatic gallery writes occur. Record actual results and remaining gaps before
     checking acceptance criteria; never claim unrun tests or visual checks passed.

### Implementation progress

- Step 1 code has been added: bilingual gallery metadata and prompt types, bounded
  drawing primitives and JSON Schema, typed API/result contracts, and strict runtime
  drawing/response validators exposed through the server-safe `contracts.ts` entry point.
- Node-environment tests cover accepted primitives, malformed responses, unknown fields,
  non-finite/out-of-bounds geometry, and array limits. Tests have not been executed.
- No commands were run. Formatting, linting, type checking, and tests remain for the
  user to run. Overall acceptance criteria remain unchecked; steps 2–8 are not implemented.

### Technical references

- [Claude image capabilities](https://support.claude.com/en/articles/9002504-can-claude-produce-images)
  establish the SVG/vector approach rather than a native raster-generation API.
- [Claude structured outputs](https://platform.claude.com/docs/en/build-with-claude/structured-outputs)
  document schema-constrained JSON through `output_config.format`.
- [Claude models](https://platform.claude.com/docs/en/models/overview) and
  [API pricing](https://platform.claude.com/docs/en/about-claude/pricing) are the sources
  for model availability and paid usage; recheck them before implementation.
- [Vercel Authentication](https://vercel.com/docs/deployment-protection/methods-to-protect-deployments/vercel-authentication),
  [All Deployments protection](https://vercel.com/docs/deployment-protection#all-deployments),
  [Secret environment variables](https://vercel.com/docs/environment-variables/sensitive-environment-variables),
  and [local Vercel development](https://vercel.com/docs/cli/dev) document the agreed hosting approach.
