# Match Cache Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Persist the running match on the device and offer to resume it from the home screen.
**Architecture:** `src/data/matchCache.ts` owns storage. `MatchCacheSync` saves on every state change. Providers accept a restored initial state.
**Tech Stack:** AsyncStorage 2.2.0, Context API + useReducer.
**Spec:** `docs/superpowers/specs/2026-12-23-match-cache-design.md`

## Global Constraints

- TypeScript strict, no `any`, no `!`; theme tokens only; UI copy in French.
- The repo has no test runner: each task is checked with `npx tsc --noEmit`, a throwaway script, and a browser run.

## Review Focus

1. Clear requested while a save is in flight: the match must not come back.
2. A new match after a resumed one starts with no events from the old one.
3. Corrupted or older cache: ignored or completed with defaults, never a crash.
4. Another account signs in on the same phone: the match is not offered.
5. Drawing on a restored board: new stroke ids must not collide with restored ones.

### Task 1: Storage

- [x] `saveCachedMatch(match: CachedMatch): Promise<void>`, `loadCachedMatch(account: string | null): Promise<CachedMatch | null>`, `clearCachedMatch(): Promise<void>` in `src/data/matchCache.ts`
- [x] `tokenStore.setAccount(email)` / `getAccount()`; tests for review focus 1, 3 and 4

### Task 2: Restore

- [x] `restoreMatch(state)` in MatchContext, `restoreTeam(team)` in TeamContext, `initial` prop on LiveStatsProvider and LiveBroadcastProvider
- [x] `resetMatch` clears the cache; stale live revision resumes from the backend one
- [x] Stroke ids derived from the board content

### Task 3: UI

- [x] `MatchCacheSync` (saves, warns on failure), `ResumeMatchCard`, HomeScreen wiring
- [x] Browser run: enter points, kill the page, resume, undo, send, check the card is gone; review focus 2
