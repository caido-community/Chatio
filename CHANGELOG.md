# Changelog

All notable changes to Chatio are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.2.0] - 2026-12-03

### Changed

- The interface uses the Caido design system, so colours, type and spacing match Caido and follow the active theme, including light mode.
- Chatio requires Caido 0.60.0 or newer.

### Fixed

- The OpenAI and xAI logos were white and disappeared in light mode.
- Code blocks, quotes and tables in replies were hard to read in light mode.

## [2.1.0] - 2026-10-27

### Changed

- Chatio uses the AI providers and models configured in Caido.

## [2.0.1] - 2026-08-12

Requires Caido 0.57.0 or newer. Fixes the model catalog and provider wiring, which were broken for most models, and makes failures visible instead of silent.

### Added

- Responses keep generating in the background when you switch chats.
- The Help tab lists the current models, the reasoning models and the Caido version requirement.

### Changed

- The catalog has 33 current models: Claude Opus 4.8 and Sonnet 4.6, GPT 5.6, 5.5 and 5.4, Gemini 3.1 Pro and 3 Flash, Grok 4.5, DeepSeek V4 and Mercury 2.
- Claude models have "Thinking" variants.
- Image attachments are blocked with an explanation, because Caido's AI provider accepts only text and an image caused the whole message to be dropped. Text files are unaffected.
- Files attach in the order you selected them.
- Errors are shown instead of producing an empty reply.

### Fixed

- Anthropic, OpenAI and Google models returned no response because of malformed model IDs.
- Three duplicate model IDs silently routed to the wrong provider.
- Reasoning effort was forced to "high", and reasoning was enabled for OpenAI, which does not support it.
- Newly configured providers stayed greyed out until the plugin was reloaded.
- A failed request could leave a chat permanently unusable.
- The system prompt was not sent unless Settings had been saved once.
- `@` mentions of Replay sessions inserted nothing, so the model never saw the request.
- The "Auto-save History" toggle had no effect.
- The 50 MB total attachment limit was not enforced.
