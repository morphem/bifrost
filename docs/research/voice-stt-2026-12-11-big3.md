# Voice and speech-to-text: T3 Code, Orca, Herdr (2026-12-11)

Verified on 2026-12-11 against the live GitHub repositories. Goal: find out if each tool can use
the owner's LAN Whisper server **Huginn** (OpenAI-compatible `/v1/audio/transcriptions` and a
WebSocket stream with live preview, tuned for Polish).

Pinned revisions:

| Tool | Latest release | Main branch commit read |
|---|---|---|
| T3 Code | stable `v0.1.15` (2026-12-08); nightly `v0.1.16-nightly.20261211.6055` | [`6faf584c`](https://github.com/pingdotgg/t3code/tree/6faf584c52e7bd45ffe23c4fac88a3d9e8beebb6) |
| Orca | `v1.4.305` (2026-12-11) | [`b7aa2c77`](https://github.com/stablyai/orca/tree/b7aa2c7771fa5d92eeb60c50981687302c9f1408) |
| Herdr | TUI `v0.9.5`; preview 2026-12-05; Herdr Mobile is not in a public repository | [`fc0f99a5`](https://github.com/herdrdev/herdr/tree/fc0f99a5c54e40e60270c4f91c20ebaef03bb924) |

## Summary

| Question | T3 Code | Orca | Herdr |
|---|---|---|---|
| Custom STT URL (Huginn) | **No** on main. Open PR [#44270](https://github.com/pingdotgg/t3code/pull/44270) adds it, but it is unvouched and has a merge conflict. | **Yes**, since 2026-11-09 ([#40160](https://github.com/stablyai/orca/commit/9a45e8bdfb)). HTTP batch only, no WebSocket. | **No**. |
| Live words while speaking | Desktop local models only, and the 2026-12-11 redesign removed the live text box. Mobile: **no**. | Phone and desktop: **yes** with local models on the host. Custom URL: **no** (open PR [#58493](https://github.com/stablyai/orca/pull/58493) adds an opt-in preview). | Not documented. |
| Local STT, host GPU, Polish | On the host: GGUF models (Whisper, Parakeet v3, Qwen3-ASR, and others) with GPU through Metal or Vulkan. Polish is available. Phone: Apple or Google speech on the device. | On the host: `transcribe-cpp` 0.4.1 with GGUF Whisper, Parakeet v3, and Nemotron. GPU through Metal or Vulkan. Polish is available. The phone streams audio to the host. | On the phone only: sherpa-onnx (Parakeet TDT 0.6B v3, which includes Polish), or Apple or Google speech. No host GPU. |
| Edit before send | Yes. **Stop** puts the text in the draft. **Send** while recording stops the recording and sends in one step. | Yes. Text goes into the composer or terminal. Auto-send PRs are open but not merged. | Compose sheet: you can edit, then send as one paste and Enter. |

## T3 Code

### 1. Custom STT endpoint

- Main still has four fixed cloud providers: `CloudSpeechProvider = ["openai", "xai", "openrouter", "elevenlabs"]`
  ([`packages/contracts/src/speech.ts:12`](https://github.com/pingdotgg/t3code/blob/6faf584c52e7bd45ffe23c4fac88a3d9e8beebb6/packages/contracts/src/speech.ts#L12)).
  The URLs are constants
  ([`apps/server/src/speech/CloudSpeech.ts:134-137`](https://github.com/pingdotgg/t3code/blob/6faf584c52e7bd45ffe23c4fac88a3d9e8beebb6/apps/server/src/speech/CloudSpeech.ts#L134-L137)).
  The user guide lists the same four
  ([`docs/user/voice-input.md`](https://github.com/pingdotgg/t3code/blob/6faf584c52e7bd45ffe23c4fac88a3d9e8beebb6/docs/user/voice-input.md)).
- PR [#32530](https://github.com/pingdotgg/t3code/pull/32530) was closed on 2026-11-12 and was not merged. The
  maintainer closed it because outside PRs that add providers need maintainer approval first.
- **New since then:** PR [#44270](https://github.com/pingdotgg/t3code/pull/44270) (author SkyVence, opened
  2026-11-27, **open**, head `5a3bdb23`) adds a "Custom endpoint" provider with base URL, key, and model. It sends multipart WAV
  to `<baseUrl>/audio/transcriptions`. A tester confirmed it with a self-hosted server. Limits: it is for web
  and desktop only (mobile hides it), and it is batch only. Its labels are `vouch:unvouched` and
  `needs-rebase`. On 2026-12-11 a bot said that the PR will close automatically if it still has a
  conflict after 7 days with no activity. There is no maintainer approval.
- Groq dictation PR [#33980](https://github.com/pingdotgg/t3code/pull/33980) was closed without a merge (2026-11-24).
- **Workaround that works now:** choose "A connected environment" so that the host transcribes
  locally. This uses T3 Code's own engine, not Huginn.

### 2. Live preview

- Web and desktop with a local model: the engine can transcribe while you record ("Streaming
  transcription" in Advanced → Recognition). But PR [#52979](https://github.com/pingdotgg/t3code/pull/52979)
  (merged 2026-12-11, in nightly 6055, not in stable `v0.1.15`) removed the live text box: "There is
  no timer, dot, cancel button, or live text." A waveform shows until the transcript appears.
- Mobile: batch only. Android ignores the recognizer's partial results
  ([`HybridT3Voice.kt:487`](https://github.com/pingdotgg/t3code/blob/6faf584c52e7bd45ffe23c4fac88a3d9e8beebb6/apps/mobile-nitro/Modules/T3Voice/android/src/main/java/com/margelo/nitro/app/t3voice/HybridT3Voice.kt#L487)).
  The iPhone live words PR [#30604](https://github.com/pingdotgg/t3code/pull/30604) has been open since
  2026-11-04. When the phone sends audio to an environment, it uploads the recording after you stop
  ([#52990](https://github.com/pingdotgg/t3code/pull/52990)).

### 3. Local STT and Polish

- Host engine: the internal `@t3tools/audio-cpp` package with GGUF models from `handy-computer/*`. It
  uses Metal on macOS arm64 and Vulkan on Linux and Windows. Otherwise it uses the CPU
  ([`packages/audio-cpp/src/runtime.ts`](https://github.com/pingdotgg/t3code/blob/6faf584c52e7bd45ffe23c4fac88a3d9e8beebb6/packages/audio-cpp/src/runtime.ts)).
  The default model is English-only Parakeet
  ([`apps/server/src/speech/model.ts:29`](https://github.com/pingdotgg/t3code/blob/6faf584c52e7bd45ffe23c4fac88a3d9e8beebb6/apps/server/src/speech/model.ts#L29)).
- Models in the catalog that include `pl`: Whisper small, medium, large-v3, and large-v3-turbo;
  Parakeet TDT 0.6B v3; Parakeet Ultra; Canary 1B v2; Qwen3-ASR 0.6B and 1.7B; Cohere Transcribe;
  Nemotron 3.5 streaming; and others
  ([`apps/server/src/speech/catalog.json`](https://github.com/pingdotgg/t3code/blob/6faf584c52e7bd45ffe23c4fac88a3d9e8beebb6/apps/server/src/speech/catalog.json)).
- Phone on-device: iOS 26+ Apple speech, Android 12+ Google speech services.
- Defect for Polish: the mobile app sends `auto` as the language for environment and cloud
  dictation. The fix, PR [#46953](https://github.com/pingdotgg/t3code/pull/46953), is open.

### 4. Edit before send

- **Stop** puts the transcript in the draft and does not send it. **Send** while recording stops the
  recording and sends in one step ([#52979](https://github.com/pingdotgg/t3code/pull/52979)).
- Other changes on 2026-12-10 and 2026-12-11: the 5-minute recording limit is removed
  ([#52526](https://github.com/pingdotgg/t3code/pull/52526)), microphones below 16 kHz work
  ([#52677](https://github.com/pingdotgg/t3code/pull/52677)), and the voice settings are simpler
  ([#53099](https://github.com/pingdotgg/t3code/pull/53099),
  [#53100](https://github.com/pingdotgg/t3code/pull/53100)).

## Orca

### 1. Custom STT endpoint

- **Yes.** "OpenAI-compatible" provider added on 2026-11-09 in
  [#40160](https://github.com/stablyai/orca/commit/9a45e8bdfb). It accepts a base URL or a full URL and
  `http://` or `https://`. The key is optional: a local server with no key gets no `Authorization`
  header ([`src/shared/speech/openai-compatible-endpoint.ts`](https://github.com/stablyai/orca/blob/b7aa2c7771fa5d92eeb60c50981687302c9f1408/src/shared/speech/openai-compatible-endpoint.ts),
  [`src/main/speech/openai-transcription-client.ts`](https://github.com/stablyai/orca/blob/b7aa2c7771fa5d92eeb60c50981687302c9f1408/src/main/speech/openai-transcription-client.ts)).
  It is in release `v1.4.305`.
- The host does the upload. When the provider is ready on the host, the phone can select it
  ([`runtime-mobile-speech-catalog.ts:69-76`](https://github.com/stablyai/orca/blob/b7aa2c7771fa5d92eeb60c50981687302c9f1408/src/main/runtime/speech/runtime-mobile-speech-catalog.ts#L69-L76)).
  A paired web client cannot set up the provider yet. The fix, PR [#54441](https://github.com/stablyai/orca/pull/54441), is open.
- No WebSocket STT. The session keeps up to 10 minutes of audio and sends one WAV on finish
  ([`OpenAiTranscriptionSession`](https://github.com/stablyai/orca/blob/b7aa2c7771fa5d92eeb60c50981687302c9f1408/src/main/speech/openai-transcription-client.ts#L101)).
  Open PRs [#46058](https://github.com/stablyai/orca/pull/46058),
  [#56969](https://github.com/stablyai/orca/pull/56969) (Soniox), and
  [#62058](https://github.com/stablyai/orca/pull/62058) (Doubao) add vendor-specific real-time streaming. None of them adds a generic WebSocket URL.

### 2. Live preview

- Local models on the host: yes. The phone streams audio chunks to the host
  (`speech.dictation.chunk`). Each reply returns `committed` and `tentative` text
  ([`runtime-mobile-dictation-controller.ts:125`](https://github.com/stablyai/orca/blob/b7aa2c7771fa5d92eeb60c50981687302c9f1408/src/main/runtime/speech/runtime-mobile-dictation-controller.ts#L125)).
- OpenAI-compatible URL: no live words. Open PR [#58493](https://github.com/stablyai/orca/pull/58493)
  (2026-12-06, head `3d908c4a`) adds an opt-in `livePreview` setting. During dictation it sends
  periodic snapshots to `/v1/audio/transcriptions`, then replaces the draft with the final text.
  This mode fits Huginn's HTTP endpoint.

### 3. Local STT and Polish

- Engine: `transcribe-cpp` 0.4.1 with pinned GGUF models. GPU setting is `auto` or `off`, through
  Metal or Vulkan ([`stt-transcribe-cpp-recognizer.ts`](https://github.com/stablyai/orca/blob/b7aa2c7771fa5d92eeb60c50981687302c9f1408/src/main/speech/stt-transcribe-cpp-recognizer.ts)).
  CUDA is not mentioned. The engine runs on the desktop or daemon host, not on the phone.
- Polish (`pl`) is in the language lists for Whisper (tiny, large-v3-turbo), Parakeet TDT 0.6B v3, and
  Nemotron streaming, and in the cloud dictation list
  ([`dictation-language.ts`](https://github.com/stablyai/orca/blob/b7aa2c7771fa5d92eeb60c50981687302c9f1408/src/shared/speech/models/dictation-language.ts)).
  The language goes to the OpenAI-compatible server as the `language` field.

### 4. Edit before send

- Dictated text goes into the composer or terminal for review. Auto-send after dictation is only in
  open PRs [#41198](https://github.com/stablyai/orca/pull/41198) and
  [#41239](https://github.com/stablyai/orca/pull/41239) (mobile countdown).

## Herdr

### 1. Custom STT endpoint

- **No.** The `herdr`, `herdr-app`, and `herdr-core` source code has no STT code. Herdr Mobile is
  not in a public repository. The [Herdr Mobile page](https://herdr.dev/mobile/) names only "a speech
  model you download once" or "Apple's or Google's speech engine". No issue or PR asks for a custom URL.
- Since herdr-core 0.1.18 / herdr-app 0.1.13 (2026-11-04), terminal programs on macOS can use the
  microphone and the local network
  ([herdr-app CHANGELOG](https://github.com/herdrdev/herdr-app/blob/master/CHANGELOG.md)).
  Thus a terminal dictation tool or an agent that calls Huginn can run inside a Herdr pane.

### 2. Live preview

- No documentation. The app is closed source, so this cannot be checked.

### 3. Local STT and Polish

- On the phone only. Issue [#6143](https://github.com/herdrdev/herdr/issues/6143) shows the engine:
  Settings → Dictation engine downloads Parakeet TDT 0.6B v3 and Silero VAD from sherpa-onnx releases.
  Parakeet v3 includes Polish. Apple and Google engines also support Polish. The host GPU is not used.
- Open defects: the model download times out ([#6143](https://github.com/herdrdev/herdr/issues/6143));
  Android hides keyboard dictation in the terminal input ([#6356](https://github.com/herdrdev/herdr/issues/6356), 2026-12-06).
  The iOS crash on dictation ([#6128](https://github.com/herdrdev/herdr/issues/6128)) is fixed (closed 2026-12-05).

### 4. Edit before send

- The compose sheet lets you write, paste, or dictate. It then sends the text "as one paste, then Enter"
  ([herdr.dev/mobile](https://herdr.dev/mobile/)). The text is in the sheet before you send it.

## Recommendation for Huginn

1. **Orca** is the only tool of the three that can use Huginn now (HTTP batch, from desktop and from the phone through the host).
   Watch PR #58493 for live preview over HTTP.
2. **T3 Code**: use the host engine with a Polish model (for example Whisper large-v3-turbo on Vulkan).
   Watch PR #44270 for a custom URL and PR #46953 for the Polish language on mobile.
3. **Herdr**: phone-only dictation. To use Huginn, run a dictation tool in a pane or pair it with ColliePWA.

## Limits of this check

- GitHub search was rate-limited for part of the check. Orca and T3 Code PR lists are for the main
  voice terms only.
- No live test with Huginn was done for any tool.
