import type { StoryBeatSpec } from '../engine/pacing';

/**
 * Story-driven visual beat sheet for «صحيت… وأمي تقول إني ميت من ٣ سنين» (30 shots, 0.0 -> 356.945s).
 * Every single visual beat is <= 3.0s and driven strictly by the narrative moment (What-If style editing).
 */
export const THREE_YEARS_BEATS: Record<string, readonly StoryBeatSpec[]> = {
  // T01 (0.0 - 6.6 -> 6.6s)
  T01: [
    { start: 0.0, end: 1.9, kind: 'macro', label: 'Close-up knocking hand on proportional front door' },
    { start: 1.9, end: 4.1, kind: 'reveal', label: 'Door cracks behind brass chain; Mother peers out' },
    { start: 4.1, end: 6.6, kind: 'ots', label: 'Medium two-shot: Hamad asks Mother to open' },
  ],
  // T02 (6.6 - 13.8 -> 7.2s)
  T02: [
    { start: 0.0, end: 2.5, kind: 'reaction', label: 'Mother steps back behind chain: don’t say that again' },
    { start: 2.5, end: 4.7, kind: 'reaction', label: 'Reverse close-up on Hamad confused' },
    { start: 4.7, end: 7.2, kind: 'insert', label: 'Two-shot with visual echo of yesterday & day before' },
  ],
  // T03 (13.8 - 24.8 -> 11.0s) — Full Bedroom Morning Prep -> Mirror Dressing -> Kitchen Water -> Hallway End Door!
  T03: [
    { start: 0.0, end: 2.8, kind: 'establish', label: 'Bedroom: waking early before 09:00 alarm (08:57)' },
    { start: 2.8, end: 5.6, kind: 'action', label: 'Bedroom wardrobe mirror: buttoning stone shirt for work' },
    { start: 5.6, end: 8.3, kind: 'action', label: 'Furnished apartment hallway walking toward door 204' },
    { start: 8.3, end: 11.0, kind: 'reveal', label: 'Glancing back at locked end-corridor storage door' },
  ],
  // T04 (24.8 - 34.0 -> 9.2s)
  T04: [
    { start: 0.0, end: 2.5, kind: 'action', label: 'Checking jacket pocket by apartment front door' },
    { start: 2.5, end: 5.5, kind: 'macro', label: 'Key comparison: 204 present vs Mother’s vintage key missing' },
    { start: 5.5, end: 7.4, kind: 'establish', label: 'Back at Mother’s door deciding to knock again' },
    { start: 7.4, end: 9.2, kind: 'macro', label: 'Tight close-up hand raising to knock before halting' },
  ],
  // T05 (34.0 - 47.0 -> 13.0s)
  T05: [
    { start: 0.0, end: 2.5, kind: 'action', label: 'Mother lifts phone through door crack' },
    { start: 2.5, end: 5.4, kind: 'macro', label: 'Cohesive hand holding grave photograph in doorway gap' },
    { start: 5.4, end: 8.3, kind: 'reveal', label: 'Tight push-in on engraved full name «حمد»' },
    { start: 8.3, end: 10.6, kind: 'action', label: 'Mother’s thumb slides aside revealing 14/03/2023' },
    { start: 10.6, end: 13.0, kind: 'reaction', label: 'Full reveal «قبل ٣ أعوام» + cold reaction cut to Hamad' },
  ],
  // T06 (47.0 - 55.2 -> 8.2s)
  T06: [
    { start: 0.0, end: 2.8, kind: 'reaction', label: 'Close-up Hamad nervous laugh in disbelief' },
    { start: 2.8, end: 5.6, kind: 'ots', label: 'Tight OTS Mother: I chose its place, Hamad' },
    { start: 5.6, end: 8.2, kind: 'reaction', label: 'Silent close-up Hamad realizing she said his name' },
  ],
  // T07 (55.2 - 66.5 -> 11.3s)
  T07: [
    { start: 0.0, end: 2.9, kind: 'action', label: 'Mother’s hand reaches through gap toward his cheek' },
    { start: 2.9, end: 5.8, kind: 'reaction', label: 'Hand pulls back abruptly; asks if Father knows' },
    { start: 5.8, end: 8.6, kind: 'ots', label: 'Urgent warning: call me before returning to apartment' },
    { start: 8.6, end: 11.3, kind: 'establish', label: 'Door clicks shut; camera pulls back to lonely corridor' },
  ],
  // T08 (66.5 - 79.0 -> 12.5s)
  T08: [
    { start: 0.0, end: 2.5, kind: 'establish', label: 'Stairwell step 3: pulling out phone to call Father' },
    { start: 2.5, end: 5.4, kind: 'macro', label: 'Phone lock screen reveals upcoming 09:12 alarm' },
    { start: 5.4, end: 8.2, kind: 'reveal', label: 'Tight focus on two-sentence alarm warning' },
    { start: 8.2, end: 10.6, kind: 'reaction', label: 'Hamad close-up puzzled by unfamiliar ringtone' },
    { start: 10.6, end: 12.5, kind: 'action', label: '09:12 alarm vibrates & rings on stairwell' },
  ],
  // T09 (79.0 - 90.5 -> 11.5s)
  T09: [
    { start: 0.0, end: 2.9, kind: 'macro', label: 'Opening Voice Memos: single recording from yesterday' },
    { start: 2.9, end: 5.8, kind: 'action', label: 'Pressing Play — blue voice waveform activates' },
    { start: 5.8, end: 8.6, kind: 'reaction', label: 'Close-up Hamad recognizing his own recorded voice' },
    { start: 8.6, end: 11.5, kind: 'insert', label: 'Voice instruction: go down one floor, don’t answer Dad' },
  ],
  // T10 (90.5 - 101.0 -> 10.5s)
  T10: [
    { start: 0.0, end: 2.8, kind: 'action', label: 'Tracking walk descending stairs hand on balustrade' },
    { start: 2.8, end: 5.2, kind: 'establish', label: 'Arriving at bottom landing step & stopping' },
    { start: 5.2, end: 7.8, kind: 'macro', label: 'Macro cobalt-blue adhesive tape strip on handrail' },
    { start: 7.8, end: 10.5, kind: 'reaction', label: 'Hand touching blue tape as voice claims it' },
  ],
  // T11 (101.0 - 111.5 -> 10.5s)
  T11: [
    { start: 0.0, end: 2.7, kind: 'establish', label: 'Standing still on landing holding phone to ear' },
    { start: 2.7, end: 5.4, kind: 'macro', label: 'Close-up shaky breathing waveform on phone' },
    { start: 5.4, end: 8.0, kind: 'reaction', label: 'Tight face reaction recognizing his own held-back tears' },
    { start: 8.0, end: 10.5, kind: 'insert', label: 'Memory trigger: cracked ceramic mug motif appears' },
  ],
  // T12 (111.5 - 127.0 -> 15.5s)
  T12: [
    { start: 0.0, end: 2.6, kind: 'memory', label: 'Warm amber flash: ceramic mug shattering on tiles' },
    { start: 2.6, end: 5.4, kind: 'action', label: 'Crouching hands gathering broken mug shards' },
    { start: 5.4, end: 8.2, kind: 'insert', label: 'Incoming call from Mother: don’t rush out' },
    { start: 8.2, end: 10.6, kind: 'reaction', label: 'Hamad reassuring Mother he’ll call when he arrives' },
    { start: 10.6, end: 12.8, kind: 'memory', label: 'Warm kitchen memory halts on empty sunlit shards' },
    { start: 12.8, end: 15.5, kind: 'establish', label: 'Cold snap back to blue-grey stair landing' },
  ],
  // T13 (127.0 - 143.0 -> 16.0s)
  T13: [
    { start: 0.0, end: 2.8, kind: 'action', label: 'Voice memo directs him back to end corridor door' },
    { start: 2.8, end: 5.6, kind: 'action', label: 'Hand reaches into trouser pocket on stairs' },
    { start: 5.6, end: 8.4, kind: 'macro', label: 'Small silver key wrapped in matching cobalt-blue tape' },
    { start: 8.4, end: 10.8, kind: 'insert', label: 'Visual match connecting rail tape & pocket key tape' },
    { start: 10.8, end: 13.4, kind: 'reveal', label: 'Phone vibrates: incoming call from Father «أبوي»' },
    { start: 13.4, end: 16.0, kind: 'reaction', label: 'Close-up Hamad silently refusing to answer' },
  ],
  // T14 (143.0 - 155.0 -> 12.0s)
  T14: [
    { start: 0.0, end: 3.0, kind: 'establish', label: 'Returning to apartment door 204 holding brass key' },
    { start: 3.0, end: 6.0, kind: 'macro', label: 'Comparing engraved key 204 with brass door plaque' },
    { start: 6.0, end: 9.0, kind: 'reveal', label: 'Doorbell nameplate in Father’s handwriting «حمد — 204»' },
    { start: 9.0, end: 12.0, kind: 'macro', label: 'Zoom onto peeled corner showing unknown older name' },
  ],
  // T15 (155.0 - 162.5 -> 7.5s)
  T15: [
    { start: 0.0, end: 2.5, kind: 'establish', label: 'Entering kitchen & spotting identical mug on shelf' },
    { start: 2.5, end: 5.0, kind: 'action', label: 'Lifting mug from shelf and turning it over' },
    { start: 5.0, end: 7.5, kind: 'macro', label: 'Macro underside revealing unpeeled 14 SR price sticker' },
  ],
  // T16 (162.5 - 171.5 -> 9.0s)
  T16: [
    { start: 0.0, end: 3.0, kind: 'action', label: 'Pulling open kitchen utility drawer' },
    { start: 3.0, end: 6.0, kind: 'macro', label: 'Top-down view of four weekday duplicate keys' },
    { start: 6.0, end: 9.0, kind: 'reveal', label: 'Tight focus on empty dashed «اليوم» slot' },
  ],
  // T17 (171.5 - 175.5 -> 4.0s)
  T17: [
    { start: 0.0, end: 2.0, kind: 'action', label: 'Walking down hallway to end-corridor door' },
    { start: 2.0, end: 4.0, kind: 'macro', label: 'Blue-taped key turns smoothly; faint blue glow inside' },
  ],
  // T18 (175.5 - 186.5 -> 11.0s)
  T18: [
    { start: 0.0, end: 2.8, kind: 'establish', label: 'Stepping into lived-in secret office with fan hum' },
    { start: 2.8, end: 5.6, kind: 'reveal', label: 'Scanning desk, webcam, cooling tower & thermos' },
    { start: 5.6, end: 8.2, kind: 'action', label: 'Reaching for worn childhood notebook on desk' },
    { start: 8.2, end: 11.0, kind: 'macro', label: 'Closed notebook cover «دفتر حمد» & dark ink stain' },
  ],
  // T19 (186.5 - 200.0 -> 13.5s)
  T19: [
    { start: 0.0, end: 2.8, kind: 'establish', label: 'Open notebook spread with childhood house sketch' },
    { start: 2.8, end: 5.6, kind: 'reveal', label: 'Discovering unseen adult Arabic lines on left page' },
    { start: 5.6, end: 8.4, kind: 'macro', label: 'Highlighting first half: remembering Mother before accident' },
    { start: 8.4, end: 11.0, kind: 'macro', label: 'Highlighting second half: remembering frightening her today' },
    { start: 11.0, end: 13.5, kind: 'reveal', label: 'Push-in on underlined line: «أبي أقدر أتذكر الثنتين»' },
  ],
  // T20 (200.0 - 214.0 -> 14.0s)
  T20: [
    { start: 0.0, end: 2.8, kind: 'ots', label: 'OTS Hamad seeing paused video of himself on monitor' },
    { start: 2.8, end: 5.6, kind: 'reveal', label: 'Visual match: exact same stone shirt & chair' },
    { start: 5.6, end: 8.4, kind: 'action', label: 'Pressing Play — red REC dot activates' },
    { start: 8.4, end: 11.2, kind: 'macro', label: 'Monitor close-up: yesterday’s Hamad speaking to Dad' },
    { start: 11.2, end: 14.0, kind: 'reaction', label: 'Present Hamad watching his own plea not to erase him' },
  ],
  // T21 (214.0 - 225.5 -> 11.5s)
  T21: [
    { start: 0.0, end: 2.9, kind: 'macro', label: 'Monitor close-up + off-camera Father audio waveform' },
    { start: 2.9, end: 5.8, kind: 'reaction', label: 'Screen Hamad absorbing Father’s defense' },
    { start: 5.8, end: 8.7, kind: 'macro', label: 'Screen Hamad insists: yesterday I meant wanting to stay' },
    { start: 8.7, end: 11.5, kind: 'ots', label: 'OTS present Hamad leaning close in quiet realization' },
  ],
  // T22 (225.5 - 235.5 -> 10.0s)
  T22: [
    { start: 0.0, end: 2.6, kind: 'macro', label: 'Screen Hamad typing on phone before video ends' },
    { start: 2.6, end: 5.2, kind: 'reveal', label: '09:12 alarm badge pops sharp inside video frame' },
    { start: 5.2, end: 7.6, kind: 'insert', label: 'Quick realization insert linking 09:12 & blue stair tape' },
    { start: 7.6, end: 10.0, kind: 'reaction', label: 'Pull-back on Hamad understanding he left the trail himself' },
  ],
  // T23 (235.5 - 245.0 -> 9.5s)
  T23: [
    { start: 0.0, end: 2.4, kind: 'reaction', label: 'Key turns in front door — Hamad turns toward doorway' },
    { start: 2.4, end: 5.0, kind: 'action', label: 'Father steps into proportional office doorway' },
    { start: 5.0, end: 7.2, kind: 'ots', label: 'Father sees paused monitor & knows Hamad watched it' },
    { start: 7.2, end: 9.5, kind: 'action', label: 'Father sinks quietly onto floor beside doorway' },
  ],
  // T24 (245.0 - 262.0 -> 17.0s)
  T24: [
    { start: 0.0, end: 2.8, kind: 'establish', label: 'Quiet two-shot: Hamad asks what happened to him' },
    { start: 2.8, end: 5.8, kind: 'reaction', label: 'Close-up seated Father: after the accident his body failed' },
    { start: 5.8, end: 8.6, kind: 'insert', label: 'Delicate neural-activity trace schematic behind Father' },
    { start: 8.6, end: 11.4, kind: 'reaction', label: 'Close-up Father: three years to bring you online' },
    { start: 11.4, end: 14.2, kind: 'reaction', label: 'Silent close-up Hamad absorbing the 3-year truth' },
    { start: 14.2, end: 17.0, kind: 'establish', label: 'Two-shot stillness: waking to the same clear morning' },
  ],
  // T25 (262.0 - 271.0 -> 9.0s)
  T25: [
    { start: 0.0, end: 3.0, kind: 'macro', label: 'Close-up Hamad’s hands holding ink-stained notebook' },
    { start: 3.0, end: 6.0, kind: 'reaction', label: 'Hamad asks quietly: is this my hand?' },
    { start: 6.0, end: 9.0, kind: 'reaction', label: 'Father’s steady reply: the hand that wrote those words' },
  ],
  // T26 (271.0 - 299.0 -> 28.0s -> 10 story-driven beats <= 2.9s each!)
  T26: [
    { start: 0.0, end: 2.8, kind: 'establish', label: 'Two-shot: Hamad asks why Father let him leave' },
    { start: 2.8, end: 5.7, kind: 'memory', label: 'Memory insert: Father replicating apartment 204' },
    { start: 5.7, end: 8.5, kind: 'reaction', label: 'Close-up Father hoping familiar walls would soften truth' },
    { start: 8.5, end: 11.4, kind: 'memory', label: 'Memory insert: waking early & rushing to Mother’s door' },
    { start: 11.4, end: 14.3, kind: 'reaction', label: 'Close-up Hamad realizing Mother’s deeper fear' },
    { start: 14.3, end: 17.2, kind: 'memory', label: 'Brief vision of Mother behind chain fearing tomorrow' },
    { start: 17.2, end: 20.0, kind: 'reaction', label: 'Father nods slowly in heavy silence' },
    { start: 20.0, end: 22.9, kind: 'memory', label: 'Day 1 memory: sitting late before screen asking to reset' },
    { start: 22.9, end: 25.8, kind: 'memory', label: 'Day 2 memory: Father’s hand hesitating then resetting again' },
    { start: 25.8, end: 28.0, kind: 'establish', label: 'Return to quiet small office two-shot' },
  ],
  // T27 (299.0 - 322.0 -> 23.0s -> 8 story-driven beats!)
  T27: [
    { start: 0.0, end: 2.9, kind: 'action', label: 'Opening notebook to last page & offering it to Father' },
    { start: 2.9, end: 5.8, kind: 'macro', label: 'Father’s fingers steadying page edge beside final line' },
    { start: 5.8, end: 8.6, kind: 'reaction', label: 'Hamad proposes: wait until tomorrow before erasing me' },
    { start: 8.6, end: 11.1, kind: 'reaction', label: 'Father looks up and agrees: I can' },
    { start: 11.1, end: 13.6, kind: 'ots', label: 'Hamad seals agreement: from today, ask me tomorrow' },
    { start: 13.6, end: 16.5, kind: 'action', label: 'Father stands and presses stop switch on restore unit' },
    { start: 16.5, end: 19.4, kind: 'macro', label: 'Monitor switches to amber: «حمد» stays on screen' },
    { start: 19.4, end: 23.0 - 0.8, kind: 'macro', label: 'Cooling fan blades slow down audibly' },
    { start: 22.2, end: 23.0, kind: 'reaction', label: 'Hamad feels only cold & thirsty' },
  ],
  // T28 (322.0 - 338.0 -> 16.0s -> 6 beats!)
  T28: [
    { start: 0.0, end: 2.8, kind: 'action', label: 'Kitchen counter: pouring two clear glasses of water' },
    { start: 2.8, end: 5.5, kind: 'establish', label: 'Two-shot extending one glass to Father' },
    { start: 5.5, end: 8.4, kind: 'macro', label: 'Close-up fingers lingering softly on Hamad’s hand' },
    { start: 8.4, end: 10.9, kind: 'action', label: 'Father steps back & pulls open kitchen drawer' },
    { start: 10.9, end: 13.4, kind: 'macro', label: 'Mother’s vintage round-bow brass key revealed in drawer' },
    { start: 13.4, end: 16.0, kind: 'reveal', label: 'Father places Mother’s vintage key into Hamad’s palm' },
  ],
  // T29 (338.0 - 345.0 -> 7.0s -> 3 beats!)
  T29: [
    { start: 0.0, end: 2.4, kind: 'establish', label: 'Warm golden pre-sunset corridor approaching Mother’s door' },
    { start: 2.4, end: 4.8, kind: 'macro', label: 'Pocket inset: feeling Mother’s vintage brass key inside' },
    { start: 4.8, end: 7.0, kind: 'action', label: 'Choosing not to use key — knocking gently on wood' },
  ],
  // T30 (345.0 - 356.945 -> 11.945s -> 5 beats!)
  T30: [
    { start: 0.0, end: 2.6, kind: 'establish', label: 'Proportional door cracks open in golden sunset glow' },
    { start: 2.6, end: 5.6, kind: 'reveal', label: 'Push-in revealing Mother & two cups on table behind her' },
    { start: 5.6, end: 8.6, kind: 'ots', label: 'Hamad speaks warmly: second knock today, I remember the first' },
    { start: 8.6, end: 11.42, kind: 'macro', label: 'Mother’s hand slides brass security chain free' },
    { start: 11.42, end: 11.945, kind: 'reveal', label: 'Immediate cut to black in complete silence' },
  ],
};
