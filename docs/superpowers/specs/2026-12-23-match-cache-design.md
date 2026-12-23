# Match cache — design

**Why:** the coach closed the app by accident during a match and lost every entry. The match only lived in memory.

**Goal:** find the match exactly where it was left after the app is closed or killed, even offline.
**Non-goals:** several cached matches, backend backup, cross-device sync, restoring board undo history.

## Behaviour (approved)

- Save on the device after every change, from roster validation on.
- Saved: match state (score, sets, rotation, substitutions, notes), live events, team, current drawing of each board, live broadcast session.
- The home screen shows a "Reprendre le match" card (name, set, score) with an "Abandonner" button.
- "Abandonner", and "Nouveau match" while a match is cached, ask for confirmation. Abandoning ends its live broadcast.
- The cache is cleared when the match is sent, reset or abandoned. It survives a logout or an expired session, and is only offered to the account that recorded it.
- A failed save is shown on screen, never silent.

## Approaches

- **AsyncStorage (picked):** works on Android, iOS and web, no size issue. Native module, so a new EAS build is needed.
- `expo-secure-store`: meant for small secrets, not a whole match.
- `expo-file-system`: no web support.
- Backend backup: useless without network, which is common in gyms.

## Technical calls

- `clearCachedMatch` is called by `resetMatch`, the single path that ends a match.
- Writes are serialized and only the latest pending state is written, so a clear can never be overtaken by an older save.
- The live snapshot revision is not cached: on `applied: false` the app resumes from the revision returned by the backend.
- A cache saved before the account was known (session opened before this version) has no owner and is offered to whoever is signed in.
