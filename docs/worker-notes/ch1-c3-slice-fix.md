# Chapter 1 slice feedback, round 1

Both chapters draw fixed background dots and swap the Clerk's pose, tint and symbol on rulings. The reading stamp and Send feedback still animate. The life hook still reports the Clerk and reactions.

The customer slip is first in the shared work desk. Sorting cards come before their bins, and Send sits below the tray and hint. The desk or tray can scroll when a bench needs more room.

Book hall and browser Back return to the hall and focus the chapter tile. Direct harness pages use the same hall action with their sandbox save and no added history entry.

The U28–U32 text and R31–R33 quotes matched byte for byte. The hall redesign stays deferred.

## Verification

- Data build reported zero problems. The service worker lists 253 files. The static check passed for 82 files.
- Unit tests passed 454 of 454 in `.logs/ch1-c3-units.log`. J1, J9 and J11 passed 9 of 9 in `.logs/ch1-c3-e2e.log`.
- Reviewed C1-S003, C1-S005, S007 and S009 before and after at 390×844 and 1280×800. The slip-to-tray gap is 8 px on phone and 10 px on desktop. Also reviewed the phone reading view and hall after Back. Screenshots are in `/private/tmp/codex-debug-screenshots/ch1-c3/`.
- Checked fixed canvas pixels and hall return for the three harness entry modes using `TOKEN_POLICY_BATCHED_EXECUTION=1 node /private/tmp/codex-ch1-c3-shots.mjs harness`.
- Chromium Back verified. Android's physical back gesture was not tested.
