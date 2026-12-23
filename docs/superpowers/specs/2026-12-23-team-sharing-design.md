# Team sharing — design

**Why:** several accounts follow the same team. Until now they had to share one password or type everything twice.

**Backend contract:** `team-sharing-api-doc.md` in the MatchVolley repo (MV-006, roles in MV-007).
**Non-goals:** member edits of the roster, invitations, pseudo search, deleting a team (no backend route).

## Behaviour (approved)

- Owner: a "Membres" tab inside the team. Add by exact pseudo and role after a confirmation
  showing both, list, change role, remove. New members get "Consultation" unless "Saisie" is picked.
- Shared team: "Partagée" badge, read-only roster, "Quitter l'équipe". Never offered when creating or editing a player.
- "Consultation" (VIEWER): reads everything; the team is not offered when starting a match.
- Match list: who recorded the match; the owner can delete one, after a confirmation.
- Access or recording right removed during a match: a visible message. The entries stay on the device and can be sent if access is given back.
- Sending a match again after a lost answer no longer saves it twice.
- The "delete team" cross is removed: the backend never had the route.

## Approaches

- **`access` drives the UI (picked):** when the API does not send it, the app behaves as before and hides the sharing
  features. The front can go online before the backend, without a flag to flip.
- Build-time flag: a second deployment to coordinate.
- Wait for the backend: delays the fix for duplicated matches.

## Technical calls

- `access` and `recordedBy` are typed next to the generated types, which are not hand-edited.
- The match id lives in `MatchState`, so it is cached and reused by every retry.
- A 409 on sending only means "already saved" when the stored match has the same team and the same events. Otherwise the
  match is sent under a new id: a duplicate can be deleted, lost entries cannot be recovered.
- Teams are reloaded when opening team management or a new match. A failed reload keeps the teams already loaded, so a
  match can still be started offline.
