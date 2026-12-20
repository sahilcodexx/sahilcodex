---
title: Arowhisper
image: /projects/arowhisper.png
description: >-
  Arowhisper is a native Linux dictation app built with Rust and GPUI. It records
  speech, transcribes it locally, and inserts the result into the focused app
  on Niri or X11, with manual copy available on other Wayland compositors.
technologies:
  - Rust
  - GPUI
  - transcribe.cpp
  - Linux
  - Local inference
  - Speech to text
role: Developer
status: completed
statusLabel: Completed
isLive: false
featured: true
dateModified: '2026-12-20'
applicationCategory: ProductivityApplication
operatingSystem: Linux
problem: >-
  I want a free voice-dictation workflow that runs locally and treats Linux as
  a primary platform. The goal is to speak instead of typing while keeping
  transcription on the user's machine.
contribution: >-
  Built Arowhisper, the app behind this Linux Dictation project: a native
  Rust and GPUI desktop interface, microphone capture and resampling, local
  speech-model management, recording shortcuts, transcript delivery, and
  optional text cleanup. The dashboard and floating recorder share the same
  speech service.
decisions:
  - title: Keep speech recognition local
    description: >-
      transcribe.cpp runs speech inference on the CPU using downloaded models.
      Model loading and inference run in a background worker. Audio capture
      stays on the device; optional external cleanup receives final text only
      when enabled.
  - title: Respect desktop boundaries
    description: >-
      Automatic insertion restores a known destination through Niri IPC or
      X11 window activation before sending a paste shortcut. Other Wayland
      compositors retain manual Copy instead of guessing where text belongs.
  - title: Separate recognition from cleanup
    description: >-
      Dictation works without an LLM. Optional cleanup can use a local GGUF
      model, a custom endpoint, or a selected cloud provider. Raw dictation
      bypasses AI cleanup for one recording without changing saved settings.
  - title: Keep failures recoverable
    description: >-
      Failed cleanup falls back to the original formatted transcript. Paste
      errors retain the text for manual copy, and cancellation prevents
      insertion. Model downloads support resuming interrupted transfers and
      verify size and checksum before installation.
outcome: >-
  The local implementation includes the recording-to-text workflow, model
  management, Linux desktop integration, optional cleanup, and an AppImage
  packaging script. A local testing AppImage exists. Public download
  availability, cross-distribution compatibility, and measured recognition
  accuracy or latency are not established here.
---

## From a planned idea to Arowhisper

Linux Dictation started as a working title. The implemented app is called
**Arowhisper**. The idea is still the same: speak into a microphone and get text
back into the application you were already using, without needing a cloud
transcription subscription.

The model is only one part of that workflow. Recording needs to use the right
microphone. A pause should finish the session without cutting off the first
word. Opening a recorder should not lose the destination window. If a paste
fails, the transcript should still be there.

Arowhisper handles those parts in a native Rust application with a GPUI settings
dashboard and a separate floating recorder. This page describes the current
implementation. It does not treat a local build as a publicly released product
or claim recognition benchmarks that have not been measured.

## The recording workflow

Choose a speech model in the dashboard, download it, and wait for it to connect.
The selected model, microphone, language, and preferences persist across
restarts. Focus the input where the text should go before starting dictation.

The default global shortcut is **Ctrl+Alt+Space**. Hold-to-talk records while the
shortcut is held and stops on release. Toggle mode starts and stops on successive
presses. Recording can also start from the dashboard, floating pill, or system
tray.

While listening, the waveform follows the microphone's actual signal level.
Models with native streaming support update the transcript during speech;
models without it, including Whisper, produce the transcript after recording
stops. Live and processing text is read-only. Finished text can be selected,
edited, and copied.

After speech, the recorder can finish automatically on silence or stop manually.
The visible states cover listening, transcription, optional refinement, and
pasting. Escape or the recorder's close control cancels the session without
inserting the result. There is also a two-minute recording safety limit.

## Architecture: one speech service, two interfaces

The dashboard and recorder consume the same speech service. Selecting a model
in one view changes the model used by the other; recording state does not need
to be maintained separately in two windows.

| Module | Responsibility |
| --- | --- |
| `main.rs` | Initialize the native application and shared services. |
| `speech.rs` | Model storage, downloads, selection, inference, recording state, and transcript history. |
| `audio.rs` | Microphone discovery, capture, sample conversion, resampling, and silence detection. |
| `capture.rs` and `ui.rs` | Floating recorder and settings dashboard using the shared speech state. |
| `input.rs` and `desktop.rs` | Shortcut handling, tray actions, and single-instance desktop commands. |
| `output.rs` | Track the destination application, copy text, restore focus, and deliver paste shortcuts. |
| `cleanup.rs`, `refine.rs`, and `local_cleanup.rs` | Cleanup instructions, response checks, external providers, and local cleanup execution. |
| `setup.rs` | Check whether the host has the required devices, tools, and permissions. |

The speech service tracks explicit phases such as loading, ready, recording,
transcribing, refining, pasting, and error. Background work updates that shared
state instead of making the interface own model execution. The implementation
uses a worker command channel and shared synchronized state for those updates.

## Audio capture and knowing when to stop

On Linux, named microphone inputs come from PipeWire/PulseAudio through `pactl`,
with `parec` handling capture from the selected source. Speaker-monitor sources
are excluded. CPAL provides a system-default fallback where PulseAudio tools
are unavailable. If a specifically selected microphone disconnects, the app
reports the problem instead of silently switching to another input.

Captured audio is converted to **16 kHz mono**. Input sample rates can differ,
so the pipeline downmixes channels and uses an FFT resampler when conversion
is needed. Speech inference and voice detection then receive a consistent
format.

Silence detection uses WebRTC VAD on 20 ms frames after resampling. It arms only
after detecting speech: initial silence should not immediately end a recording.
Once speech has started, the configured non-speech timeout controls when the
session finishes. The available settings range from half a second to five
seconds, with one second as the default.

That distinction matters. Automatic stopping follows the audio signal rather
than waiting for a transcription model to finish processing it. Manual Stop
remains available when the silence setting does not suit the speaker.

## Local speech models and download management

Speech recognition runs through **transcribe.cpp** with its CPU backend. The
model library includes supported speech families such as Whisper, Parakeet,
Moonshine, Canary, and Qwen ASR. The interface exposes model size, language
support, streaming capability, and download state instead of treating every
model as interchangeable.

Only one speech model is loaded at a time. Downloads use pinned model revisions,
retain partial files when interrupted, and support resuming them. A model must
match its expected size and checksum before it becomes an installed catalog
model. Catalog weights are checked again before loading.

Compatible local GGUF speech models can also be placed in the models folder
and discovered through Rescan. A GGUF extension alone does not make a file a
speech model: the inference engine must support it. Older ONNX bundles and
legacy GGML `.bin` models are not accepted by this implementation.

CPU inference avoids requiring a speech-compute GPU setup, but it does not make
large models cheap to run. Memory use, recognition quality, and processing time
depend on the model and machine. GPUI rendering still needs a working graphics
driver. There is no fixed-latency promise on this page.

## Getting text back into the right application

Automatic insertion currently supports **Niri and X11**. The app remembers the
last external application focused before recording. On Niri it uses compositor
IPC to restore the target; on X11 it uses `xdotool` window activation.

After a successful, nonempty final result, the app copies the transcript and
sends a paste shortcut. It waits for recording-shortcut modifiers to be released
first. Terminals receive **Ctrl+Shift+V**; other applications receive **Ctrl+V**.
The app does not send Enter or submit the destination input.

Clipboard integration uses `wl-clipboard` on Wayland or `xclip` on X11.
Automatic paste also needs permission to create a virtual keyboard through
`/dev/uinput`. Global shortcut listening separately needs access to
`/dev/input/event*`. Those permissions are host requirements, not something
an AppImage automatically solves.

Other Wayland compositors keep manual Copy because automatic insertion needs a
compositor-specific focus integration. A missing tool, missing permission, or
unknown destination produces an error without discarding the transcript.
“Paste sent” means the shortcut was delivered; it cannot prove that another
application accepted the text.

## Optional cleanup without making it mandatory

The normal dictation path does not require an LLM. Basic formatting preferences
control punctuation and removal of common English hesitation words. AI cleanup
is a separate, opt-in step after recognition and before insertion.

Cleanup can run on the device using a compatible GGUF text model and a local
llama.cpp CPU engine. The app can download the engine and a cleanup model; an
Ollama installation is not required for that path. The cleanup process runs on
loopback for the request and is stopped afterwards, releasing its model memory.
The speech model remains loaded.

Alternatively, a custom endpoint, Ollama server, or supported cloud provider can
receive the final transcript. Cleanup styles include light editing, messages,
and structured notes. Vocabulary hints let the user provide spellings for names
and technical terms. These are editing instructions, not a guarantee that a
model will preserve every detail correctly.

**Ctrl+Alt+Shift+Space** starts a raw dictation session that skips AI cleanup
without changing the saved preference for the next recording. Punctuation and
filler preferences still apply, so “raw” here means bypassing the LLM step,
not disabling every formatting option.

Empty, truncated, invalid, or failed cleanup responses fall back to the original
formatted transcript. Cancellation prevents insertion. If an external request
has already been sent, cancelling locally does not guarantee that the remote
service stops processing it.

## Privacy and local history

Speech audio stays on the device and is held in memory for recording and
recognition. Network access is used to acquire models and the optional cleanup
engine. Enabling external cleanup additionally sends the transcript to the
selected endpoint. A remote custom endpoint has the same privacy implication
as a cloud provider; it should not be described as on-device cleanup.

Transcript history is disabled by default. When enabled, the app keeps the
latest 100 entries locally, with search, copy, and a delete-history action.
Model selection and normal settings are stored locally; provider credentials
use the desktop credential integration.

A fully local dictation-and-cleanup workflow is available after its required
downloads. It depends on selecting local cleanup or leaving cleanup disabled,
rather than enabling an external provider and assuming everything stays offline.

## Desktop integration and packaging

Arowhisper uses the StatusNotifierItem tray protocol. A desktop or bar needs a
tray host for those actions to appear. The tray can start, stop, or cancel
recording, start raw dictation, open settings, and quit the application.
Single-instance commands let compositor bindings control the existing process.

The repository includes an AppImage build script for native Linux x86_64 and
aarch64 builds, and a local x86_64 testing artifact exists. The script builds
with the locked Cargo dependencies and bundles native shared libraries. This
is a testing package: the build host's glibc baseline still affects where it
can run, and clipboard helpers, graphics drivers, audio tools, and device
permissions remain host dependencies.

Packaged autostart also has a known limitation: the saved executable path can
point into the temporary AppImage mount. Launch on startup should stay off for
that packaging path until executable-path handling is corrected. Window
placement and always-on-top behavior remain subject to compositor policy.

## Validation boundaries and current status

The codebase includes default tests for audio handling, recording state,
cleanup responses, and provider protocols using local fixtures. Separate opt-in
checks exercise real model inference, virtual microphones, Niri paste delivery,
terminal paste, shortcuts, and tray behavior. The default suite avoids recording
audio, changing the clipboard, or sending keyboard input.

Those test paths are present in the source; this portfolio update does not
claim a fresh hardware-test run or publish an accuracy score. Recognition
quality across languages, end-to-end latency on named hardware, and compatibility
across distributions still need recorded results before they can become
performance claims.

The project has moved beyond the planned prototype described here previously.
The local code implements the complete dictation workflow. Public release
availability is a separate step, so this page does not advertise a live demo
or a download that has not been verified publicly.
