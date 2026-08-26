# Unit Converter — Design Exploration

## Approach 1: Reference Desk
**Theme Name:** Reference Desk  
**Very Brief Intro:** A scholarly, tactile digital workspace that turns everyday conversion into a clear act of reference. It uses warm paper, precise ink, and cobalt as a decisive calculation cue.  
**Probability:** 0.037

## Approach 2: Signal Cabinet
**Theme Name:** Signal Cabinet  
**Very Brief Intro:** A compact, high-contrast utility console inspired by vintage test equipment and archival index cards. It gives data categories their own coded visual language.  
**Probability:** 0.081

## Approach 3: Astral Metric
**Theme Name:** Astral Metric  
**Very Brief Intro:** A deep-space measurement surface with luminous scale marks and calm planetary geometry. It frames units as universal, physical systems.  
**Probability:** 0.019

---

# Chosen Direction: Reference Desk

## Design Movement
**Contemporary scientific editorialism.** The interface borrows the intelligibility of a well-made field guide and the purposeful rhythm of a physical reference desk, rather than imitating a generic dashboard or Android screen.

## Core Principles
1. **One conversion, zero ambiguity:** The active calculation dominates; all supporting controls remain legible but subordinate.
2. **Tactile precision:** Hairline rules, small uppercase labels, monospaced measures, and generous paper-like space reinforce trustworthy calculation.
3. **Asymmetric composition:** A narrow category rail and reference strip anchor a spacious work surface instead of centering every element in a single card.
4. **Visible momentum:** Swapping, calculating, copying, and opening drawers each provide immediate, restrained feedback.

## Color Philosophy
The base is **warm, near-white paper** rather than sterile white, setting a calm and human tone for repeated daily use. Charcoal text establishes dependable contrast, washed sage surfaces create hierarchy without visual noise, and **reference cobalt** is reserved for actions, active selection, and the conversion thread so it always signals intent.

## Layout Paradigm
The page is a **desk-top arrangement**: a persistent vertical category rail at large sizes, a main conversion workboard offset to the right, and a compact “unit ledger” reference panel below it. On mobile, the rail becomes a horizontal ribbon so the conversion surface remains first.

## Signature Elements
1. **Measurement thread:** a thin cobalt line and small tick marks that visually connect input, swap, and result.
2. **Unit stamps:** small outlined abbreviation tokens alongside full unit names.
3. **Ledger rows:** history and reference content are treated as slim ruled entries rather than soft, oversized cards.

## Interaction Philosophy
Interactions should feel like moving pieces across a clean desk: direct, quick, and explainable. Inputs update on demand and show helpful state text; the history and custom-unit controls open focused drawers rather than taking the user away from their conversion.

## Animation
Use a 180–220ms custom ease-out for drawers, select accents, and result transitions. The swap control rotates 180° with a short fade on the output; the measurement thread shifts only when a result changes. Respect reduced-motion preferences and avoid looping or ornamental animations.

## Typography System
**Sora** carries headings and buttons with compact, architectural weight. **IBM Plex Mono** is reserved for numeric values, unit symbols, result figures, and metadata. Body copy uses Sora at a relaxed size with sentence case; labels use smaller uppercase Sora with tracking. Numbers should never use a proportional body font where alignment matters.

## Brand Essence
**A precise, locally saved conversion desk for people who want fast answers without losing context.**  
Personality: **measured, lucid, tactile**.

## Brand Voice
Headlines are concise, factual, and quietly confident; calls to action describe the exact operation; microcopy explains state without cheerleading.

> “Make the measure clear.”

> “Add a unit with its factor to the base measure.”

## Wordmark & Logo
The wordmark is a custom **UNIT / DESK** lock-up that pairs a heavy geometric “UNIT” with a fine mono “DESK.” The icon is an abstract cobalt **U formed from two offset measuring rulers**, with three tiny calibration marks on the inner edge. The icon must work without any text.

## Signature Brand Color
**Reference Cobalt — #2056D8.**

## Style Decisions
- Preserve the original Android app’s category coverage and local-first behaviors, but present them through a web-native workbench.
- Do not use decorative stock photography in the utility interface; abstract visual assets must remain minimal and support the measurement theme.
- Prefer crisp corner geometry with only subtle rounding, avoiding bubble-like controls.
- The converter workboard is the dominant first-read object; the desk title and illustration only orient the calculation task.
- The cobalt measurement thread visibly traces the full source → units → swap → destination → result operation.
- All visible copy uses the calm, concise language of a reference instrument rather than product marketing.
