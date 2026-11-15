import React, { useRef, useState, useEffect, useCallback } from 'react';
import { View, PanResponder, StyleSheet } from 'react-native';
import type { PointerEvent, StyleProp, ViewStyle } from 'react-native';
import Svg, { Line, Circle } from 'react-native-svg';
import { LIVE_ACTION_BY_KEY, MINE_ROWS, OPP_ROWS } from '../../data/liveStats';
import type { LiveActionKey } from '../../data/liveStats';
import { COLORS, SPACING } from '../../constants/theme';

// Net dimensions matching .net style: height 4 + marginVertical 2 each side
const NET_AREA = 8;

type ZoneHit = { zone: number; half: 'opp' | 'mine' };
type LayoutSize = { width: number; height: number };
type GestureStart = {
  x: number;
  y: number;
  zone: number | null;
  // Action/team the start was picked for — an armed start is only reused for the same ones.
  action: LiveActionKey;
  team: 'mine' | 'opp' | null;
  // True once the touch that picked the start zone has been released (two-tap mode).
  armed: boolean;
};
type XY = { x: number; y: number };

function isArmedFor(start: GestureStart, action: LiveActionKey | null, team: 'mine' | 'opp' | null): boolean {
  return start.armed && start.zone !== null && start.action === action && start.team === team;
}

function getZoneHit(tx: number, ty: number, w: number, h: number): ZoneHit | null {
  const pad = SPACING.lg;
  const halfH = (h - 2 * pad - NET_AREA) / 2;
  const oppStart  = pad;
  const mineStart = pad + halfH + NET_AREA;

  let half: 'opp' | 'mine';
  let relY: number;

  if (ty >= oppStart && ty < oppStart + halfH) {
    half = 'opp';
    relY = ty - oppStart;
  } else if (ty >= mineStart && ty < mineStart + halfH) {
    half = 'mine';
    relY = ty - mineStart;
  } else {
    return null;
  }

  const row = relY < halfH / 2 ? 0 : 1;
  const col = tx < w / 3 ? 0 : tx < (w * 2) / 3 ? 1 : 2;
  const rows = half === 'opp' ? OPP_ROWS : MINE_ROWS;
  return { zone: rows[row][col], half };
}

type CourtGestureLayerProps = {
  pendingAction: LiveActionKey | null;
  targetTeam: 'mine' | 'opp' | null;
  onRecord: (zone: number, zoneStart: number | null) => void;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
};

const CourtGestureLayer = ({ pendingAction, targetTeam, onRecord, children, style }: CourtGestureLayerProps) => {
  const viewRef = useRef<View>(null);
  const [gestureStart, setGestureStart] = useState<GestureStart | null>(null);
  const [currentXY, setCurrentXY] = useState<XY | null>(null);

  const pendingActionRef = useRef<LiveActionKey | null>(pendingAction);
  const targetTeamRef    = useRef<'mine' | 'opp' | null>(targetTeam);
  const layoutRef        = useRef<LayoutSize | null>(null);
  const gestureStartRef  = useRef<GestureStart | null>(null);
  const onRecordRef      = useRef(onRecord);
  // Screen-absolute offset of this View, used to convert pageX/pageY → local coords.
  // pageX/pageY in PanResponder events are reliable regardless of which child was touched.
  const pageOffsetRef    = useRef<XY>({ x: 0, y: 0 });
  // True between grant and release/terminate — guards the async measure() callback.
  const touchActiveRef   = useRef(false);

  // Latest-value refs read by the PanResponder (created once).
  useEffect(() => { pendingActionRef.current = pendingAction; }, [pendingAction]);
  useEffect(() => { targetTeamRef.current = targetTeam; }, [targetTeam]);
  useEffect(() => { onRecordRef.current = onRecord; }, [onRecord]);

  // Measure the View's screen position whenever layout changes.
  // measure() gives pageX/pageY = absolute screen coords of this View's origin.
  const handleLayout = useCallback(() => {
    if (viewRef.current) {
      viewRef.current.measure((_x, _y, width, height, pageX, pageY) => {
        layoutRef.current = { width, height };
        pageOffsetRef.current = { x: pageX, y: pageY };
      });
    }
  }, []);

  // Convert screen-absolute touch coords to coords local to this View.
  // Called from PanResponder callbacks; reads the stable ref so no stale-closure risk.
  const toLocal = (pageX: number, pageY: number): XY => ({
    x: pageX - pageOffsetRef.current.x,
    y: pageY - pageOffsetRef.current.y,
  });

  const startGesture = (start: GestureStart | null): void => {
    gestureStartRef.current = start;
    setGestureStart(start);
  };

  const clearGesture = (): void => {
    touchActiveRef.current = false;
    startGesture(null);
    setCurrentXY(null);
  };

  const panResponder = useRef(
    PanResponder.create({
      // Capture phase: claim the touch before child TouchableOpacity handlers fire.
      onStartShouldSetPanResponderCapture: () => pendingActionRef.current !== null,
      onStartShouldSetPanResponder:        () => pendingActionRef.current !== null,
      onMoveShouldSetPanResponder:         () => pendingActionRef.current !== null,

      onPanResponderGrant: (evt) => {
        // Use pageX/pageY (screen-absolute) converted to local coords.
        // locationX/Y can be relative to the child element that was touched, not this View.
        const { pageX, pageY } = evt.nativeEvent;
        touchActiveRef.current = true;
        const begin = (): void => {
          if (!touchActiveRef.current) return;
          const layout = layoutRef.current;
          const action = pendingActionRef.current;
          if (!layout || !action) return;
          const team  = targetTeamRef.current;
          const local = toLocal(pageX, pageY);
          let zone: number | null = null;
          if (LIVE_ACTION_BY_KEY[action].needsStartZone) {
            // Start zone is on the acting team's half; landing is on the opposing half.
            const startHalf: 'mine' | 'opp' = team === 'opp' ? 'opp' : 'mine';
            const hit = getZoneHit(local.x, local.y, layout.width, layout.height);
            zone = hit && hit.half === startHalf ? hit.zone : null;

            // Two-tap mode: a start zone is already armed for this action → this touch
            // is the landing tap (unless it lands on the start half again: re-pick start).
            const armed = gestureStartRef.current;
            if (zone === null && armed && isArmedFor(armed, action, team)) {
              setCurrentXY(local);
              return;
            }
          }
          startGesture({ x: local.x, y: local.y, zone, action, team, armed: false });
          setCurrentXY(local);
        };
        // The offset captured in onLayout can be stale (screen transition animation,
        // content above the court resizing without this View re-laying out).
        // Re-measure at the start of every gesture so start/end points match the finger.
        const view = viewRef.current;
        if (!view) {
          begin();
          return;
        }
        view.measure((_x, _y, width, height, offX, offY) => {
          if (width > 0 && height > 0) {
            layoutRef.current = { width, height };
            pageOffsetRef.current = { x: offX, y: offY };
          }
          begin();
        });
      },

      onPanResponderMove: (evt) => {
        // Only the dashed trajectory line uses currentXY — skip re-renders otherwise.
        const action = pendingActionRef.current;
        if (!action || !LIVE_ACTION_BY_KEY[action].needsStartZone) return;
        if (gestureStartRef.current?.zone == null) return;
        setCurrentXY(toLocal(evt.nativeEvent.pageX, evt.nativeEvent.pageY));
      },

      onPanResponderRelease: (evt) => {
        const layout = layoutRef.current;
        const action = pendingActionRef.current;
        const start  = gestureStartRef.current;
        if (!layout || !action) {
          clearGesture();
          return;
        }
        const local   = toLocal(evt.nativeEvent.pageX, evt.nativeEvent.pageY);
        const landing = getZoneHit(local.x, local.y, layout.width, layout.height);
        const needsStartZone = !!LIVE_ACTION_BY_KEY[action].needsStartZone;
        // Landing half is always opposite to the acting team's half.
        const landingHalf: 'mine' | 'opp' = targetTeamRef.current === 'opp' ? 'mine' : 'opp';
        const startZone = needsStartZone ? start?.zone ?? null : null;

        const validLanding = landing !== null && landing.half === landingHalf;

        // Start zone picked but not released on the opposing half (simple click, or
        // drag aborted): keep the start armed and wait for a second tap on the landing zone.
        if (!validLanding && needsStartZone && start && startZone !== null) {
          touchActiveRef.current = false;
          startGesture({ ...start, armed: true });
          setCurrentXY({ x: start.x, y: start.y });
          return;
        }

        if (!landing || !validLanding || (needsStartZone && startZone === null)) {
          clearGesture();
          return;
        }
        clearGesture();
        onRecordRef.current(landing.zone, startZone);
      },

      onPanResponderTerminate: clearGesture,
    })
  ).current;

  // Two-tap mode with a mouse (web/PC): once a start zone is armed, the dashed line
  // follows the hovering cursor until the second click. Touch has no hover, so ignored.
  const handlePointerMove = useCallback((evt: PointerEvent) => {
    if (touchActiveRef.current) return; // a press is in progress — PanResponder handles it
    if (evt.nativeEvent.pointerType !== 'mouse') return;
    const start = gestureStartRef.current;
    if (!start || !isArmedFor(start, pendingActionRef.current, targetTeamRef.current)) return;
    setCurrentXY({
      x: evt.nativeEvent.pageX - pageOffsetRef.current.x,
      y: evt.nativeEvent.pageY - pageOffsetRef.current.y,
    });
  }, []);

  // Cursor left the court: collapse the line back onto the armed start point.
  const handlePointerLeave = useCallback(() => {
    if (touchActiveRef.current) return;
    const start = gestureStartRef.current;
    if (!start || !isArmedFor(start, pendingActionRef.current, targetTeamRef.current)) return;
    setCurrentXY({ x: start.x, y: start.y });
  }, []);

  // Feedback only for a gesture started with the current action/team (a stale armed start
  // from a cancelled action is hidden, and ignored by the next grant via isArmedFor).
  const showFeedback =
    pendingAction !== null &&
    gestureStart !== null &&
    currentXY !== null &&
    gestureStart.action === pendingAction &&
    gestureStart.team === targetTeam;
  const needsStart   = pendingAction !== null && !!LIVE_ACTION_BY_KEY[pendingAction].needsStartZone;
  const hasStartZone = gestureStart !== null && gestureStart.zone !== null;

  return (
    <View
      ref={viewRef}
      style={style}
      collapsable={false}
      onLayout={handleLayout}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      {...panResponder.panHandlers}
    >
      {children}
      {showFeedback && (
        // Explicit 100% size: on web an absolutely-positioned <svg> is not stretched by
        // top/bottom (replaced element) and falls back to its 150px intrinsic height,
        // clipping the line to the top of the court.
        <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" pointerEvents="none">
          {needsStart && hasStartZone && (
            <Line
              x1={gestureStart.x}
              y1={gestureStart.y}
              x2={currentXY.x}
              y2={currentXY.y}
              stroke={COLORS.yellow}
              strokeWidth={3}
              strokeDasharray="8,5"
              strokeLinecap="round"
            />
          )}
          <Circle
            cx={gestureStart.x}
            cy={gestureStart.y}
            r={12}
            fill={needsStart && hasStartZone ? COLORS.yellow : COLORS.pink}
            fillOpacity={0.6}
          />
        </Svg>
      )}
    </View>
  );
};

export default CourtGestureLayer;
