import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  StatusBar,
  Animated,
  PanResponder,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Path, Circle, Line, G, Text as SvgText } from 'react-native-svg';


const AnimatedPath = Animated.createAnimatedComponent(Path);

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

// --- deterministic random so graphs don’t change every render ---
function seededRandom(seed) {
  let t = seed + 0x6d2b79f5;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

function makeSeries(seed, points = 28, min = 10, max = 90, trend = 0.25) {
  const arr = [];
  let v = min + seededRandom(seed) * (max - min);
  for (let i = 0; i < points; i++) {
    const noise = (seededRandom(seed + i * 97) - 0.5) * 14;
    v = v + noise + trend;
    v = clamp(v, min, max);
    arr.push(v);
  }
  return arr;
}

function buildPath(points) {
  if (!points.length) return '';
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i++) d += ` L ${points[i].x} ${points[i].y}`;
  return d;
}

function approxLength(points) {
  let len = 0;
  for (let i = 1; i < points.length; i++) {
    const dx = points[i].x - points[i - 1].x;
    const dy = points[i].y - points[i - 1].y;
    len += Math.sqrt(dx * dx + dy * dy);
  }
  return Math.max(len, 1);
}

function LineChart({
  values,
  height = 140,
  padding = 16,
  lineWidth = 3,
}) {
  const [width, setWidth] = useState(0);
  const [activeIndex, setActiveIndex] = useState(null);

  const dashOffset = useRef(new Animated.Value(0)).current;
  const fadeIn = useRef(new Animated.Value(0)).current;

  const computed = useMemo(() => {
    if (!width || !values?.length) return null;

    const innerW = width - padding * 2;
    const innerH = height - padding * 2;

    const minV = Math.min(...values);
    const maxV = Math.max(...values);
    const span = Math.max(maxV - minV, 1);

    const step = innerW / Math.max(values.length - 1, 1);

    const pts = values.map((v, i) => {
      const x = padding + i * step;
      const y = padding + (1 - (v - minV) / span) * innerH;
      return { x, y, v };
    });

    const path = buildPath(pts);
    const length = approxLength(pts);

    return { pts, path, length, step };
  }, [values, width, height, padding]);

  useEffect(() => {
    if (!computed) return;

    dashOffset.setValue(computed.length);
    fadeIn.setValue(0);

    Animated.parallel([
      Animated.timing(dashOffset, {
        toValue: 0,
        duration: 650,
        useNativeDriver: false,
      }),
      Animated.timing(fadeIn, {
        toValue: 1,
        duration: 450,
        useNativeDriver: true,
      }),
    ]).start();
  }, [computed]);

  const panResponder = useMemo(() => {
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt) => {
        if (!computed) return;
        const x = evt.nativeEvent.locationX;
        const idx = clamp(
          Math.round((x - padding) / computed.step),
          0,
          computed.pts.length - 1
        );
        setActiveIndex(idx);
      },
      onPanResponderMove: (evt) => {
        if (!computed) return;
        const x = evt.nativeEvent.locationX;
        const idx = clamp(
          Math.round((x - padding) / computed.step),
          0,
          computed.pts.length - 1
        );
        setActiveIndex(idx);
      },
      onPanResponderRelease: () => {
        // keep last point shown
      },
    });
  }, [computed, padding]);

  const activePoint = computed && activeIndex != null ? computed.pts[activeIndex] : null;

  return (
    <View
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      style={{ height }}
      {...panResponder.panHandlers}
    >
      {computed && (
        <Animated.View style={{ opacity: fadeIn, height }}>
          <Svg width={width} height={height}>
            <Line
              x1={padding}
              y1={height - padding}
              x2={width - padding}
              y2={height - padding}
              stroke="#E5E7EB"
              strokeWidth="1"
            />

            <AnimatedPath
              d={computed.path}
              stroke="#2563EB"
              strokeWidth={lineWidth}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={`${computed.length} ${computed.length}`}
              strokeDashoffset={dashOffset}
            />

            {activePoint && (
              <>
                <Circle cx={activePoint.x} cy={activePoint.y} r="6" fill="#2563EB" />
                <Circle cx={activePoint.x} cy={activePoint.y} r="12" fill="rgba(37,99,235,0.12)" />
              </>
            )}
          </Svg>

          {activePoint && (
            <View
              pointerEvents="none"
              style={[
                styles.tooltip,
                {
                  left: clamp(activePoint.x - 38, 6, width - 82),
                  top: clamp(activePoint.y - 46, 6, height - 56),
                },
              ]}
            >
              <Text style={styles.tooltipText}>{activePoint.v.toFixed(0)}</Text>
            </View>
          )}
        </Animated.View>
      )}
    </View>
  );
}

/** ===== PIE / DONUT ===== */

function polarToCartesian(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180.0;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeArc(cx, cy, r, startAngle, endAngle) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArcFlag} 0 ${end.x} ${end.y}`;
}
function describeSector(cx, cy, r, startAngle, endAngle) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';

  return [
    `M ${cx} ${cy}`,
    `L ${start.x} ${start.y}`,
    `A ${r} ${r} 0 ${largeArcFlag} 0 ${end.x} ${end.y}`,
    'Z',
  ].join(' ');
}

function midAngle(start, end) {
  return (start + end) / 2;
}

function angleToOffset(angleDeg, dist) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: Math.cos(rad) * dist, y: Math.sin(rad) * dist };
}

function PieChart({ onPercent = 70, size = 170, interactive = true }) {
  const [active, setActive] = useState('on'); // 'on' | 'off'
  const enter = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    enter.setValue(0);
    Animated.timing(enter, {
      toValue: 1,
      duration: 520,
      useNativeDriver: true,
    }).start();
  }, [onPercent]);

  const center = size / 2;
  const r = size * 0.34; // pie radius
  const labelR = r + 22; // label distance
  const popOut = 8; // slice pop distance

  const on = clamp(Math.round(onPercent), 0, 100);
  const off = 100 - on;

  // Angles (0 at top, clockwise)
  const onSweep = (360 * on) / 100;
  const onStart = 0;
  const onEnd = onSweep;

  const offStart = onEnd;
  const offEnd = 360;

  // Slice paths
  const onPath = describeSector(center, center, r, onStart, onEnd);
  const offPath = describeSector(center, center, r, offStart, offEnd);

  // Label positions
  const onMid = midAngle(onStart, onEnd);
  const offMid = midAngle(offStart, offEnd);

  const onLabel = polarToCartesian(center, center, labelR, onMid);
  const offLabel = polarToCartesian(center, center, labelR, offMid);

  // Leader line start points (edge of pie)
  const onEdge = polarToCartesian(center, center, r, onMid);
  const offEdge = polarToCartesian(center, center, r, offMid);

  // Pop-out translate for active slice
  const onPop = angleToOffset(onMid, active === 'on' ? popOut : 0);
  const offPop = angleToOffset(offMid, active === 'off' ? popOut : 0);

  return (
    <Animated.View
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        transform: [{ scale: enter }],
        opacity: enter,
      }}
    >
      <Svg width={size} height={size}>
        {/* OFF slice (gray) */}
        <G transform={`translate(${offPop.x}, ${offPop.y})`}>
          <Path
            d={offPath}
            fill="#CBD5E1"
            onPress={() => interactive && setActive('off')}
          />
        </G>

        {/* ON slice (blue) */}
        <G transform={`translate(${onPop.x}, ${onPop.y})`}>
          <Path
            d={onPath}
            fill="#2563EB"
            onPress={() => interactive && setActive('on')}
          />
        </G>

        {/* Outline for cleaner look */}
        <Circle
          cx={center}
          cy={center}
          r={r}
          stroke="rgba(17,24,39,0.08)"
          strokeWidth="2"
          fill="transparent"
        />

        {/* Leader lines */}
        <Line x1={onEdge.x} y1={onEdge.y} x2={onLabel.x} y2={onLabel.y} stroke="#94A3B8" strokeWidth="1" />
        <Line x1={offEdge.x} y1={offEdge.y} x2={offLabel.x} y2={offLabel.y} stroke="#94A3B8" strokeWidth="1" />

        {/* Labels */}
        <SvgText
          x={onLabel.x}
          y={onLabel.y - 4}
          fontSize="11"
          fontWeight="800"
          fill="#111827"
          textAnchor={onLabel.x >= center ? 'start' : 'end'}
        >
          {`Hand on wheel`}
        </SvgText>
        <SvgText
          x={onLabel.x}
          y={onLabel.y + 12}
          fontSize="11"
          fontWeight="700"
          fill="#2563EB"
          textAnchor={onLabel.x >= center ? 'start' : 'end'}
        >
          {`${on}%`}
        </SvgText>

        <SvgText
          x={offLabel.x}
          y={offLabel.y - 4}
          fontSize="11"
          fontWeight="800"
          fill="#111827"
          textAnchor={offLabel.x >= center ? 'start' : 'end'}
        >
          {`No grip`}
        </SvgText>
        <SvgText
          x={offLabel.x}
          y={offLabel.y + 12}
          fontSize="11"
          fontWeight="700"
          fill="#64748B"
          textAnchor={offLabel.x >= center ? 'start' : 'end'}
        >
          {`${off}%`}
        </SvgText>
      </Svg>

      {/* Small legend like the sample */}
      <View style={styles.legendRow}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: '#2563EB' }]} />
          <Text style={styles.legendText}>Hand on wheel</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: '#CBD5E1' }]} />
          <Text style={styles.legendText}>No grip</Text>
        </View>
      </View>

      {interactive && (
        <Text style={{ fontSize: 10, color: '#9CA3AF', marginTop: 6 }}>
          tap slice to highlight
        </Text>
      )}
    </Animated.View>
  );
}

/** ===== Report Card ===== */

function ReportCard({ metricTitle, dateText, seed, index, type }) {
  const enter = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(enter, {
      toValue: 1,
      duration: 380,
      delay: index * 90,
      useNativeDriver: true,
    }).start();
  }, [index]);

  const translateY = enter.interpolate({
    inputRange: [0, 1],
    outputRange: [14, 0],
  });

  const opacity = enter;

  // For line graphs
  const values = useMemo(() => makeSeries(seed, 30, 10, 95, 0.35), [seed]);

  // For donut (steering-wheel): deterministic “on %”
  const onPercent = useMemo(() => {
    // 55%..95% range, deterministic by seed
    const p = 55 + Math.floor(seededRandom(seed + 999) * 40);
    return clamp(p, 0, 100);
  }, [seed]);

  return (
    <Animated.View style={[styles.card, { opacity, transform: [{ translateY }] }]}>
      <View style={styles.cardTop}>
        <View>
          <Text style={styles.metricTitle}>{metricTitle}</Text>
          <Text style={styles.metricSub}>per day</Text>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={styles.dateLabel}>DATE</Text>
          <Text style={styles.dateText}>{dateText}</Text>
        </View>
      </View>

     {type === 'steering-wheel' ? (
  <PieChart onPercent={onPercent} />
) : (
  <LineChart values={values} />
)}

    </Animated.View>
  );
}

export default function ReportsScreen({ type, level, onBack }) {
  const title = useMemo(() => {
    switch (type) {
      case 'eye-lid':
        return 'Eye Lid Monitoring';
      case 'steering-wheel':
        return 'Hand on Steering Wheel';
      case 'yawning':
        return 'Yawning (MAR)';
      case 'nodding':
        return 'Nodding Analysis';
      default:
        return 'Reports';
    }
  }, [type]);

  const metricTitle = useMemo(() => {
    switch (type) {
      case 'eye-lid':
        return 'PERCLOS';
      case 'steering-wheel':
        return 'HAND ON WHEEL';
      case 'yawning':
        return 'MAR';
      case 'nodding':
        return 'NODDING ANALYSIS';
      default:
        return 'METRIC';
    }
  }, [type]);

  const headerBlue = '#1E88E5';

  const days = useMemo(() => {
    const base = [
      { date: 'December 15, 2025', seed: 1512 },
      { date: 'December 14, 2025', seed: 1412 },
      { date: 'December 13, 2025', seed: 1312 },
      { date: 'December 12, 2025', seed: 1212 },
      { date: 'December 11, 2025', seed: 1112 },
    ];

    const typeBump =
      type === 'eye-lid' ? 10 :
      type === 'steering-wheel' ? 40 :
      type === 'yawning' ? 70 :
      type === 'nodding' ? 100 : 0;

    return base.map((d) => ({ ...d, seed: d.seed + typeBump }));
  }, [type]);

  return (
    <View style={[styles.container, { backgroundColor: headerBlue }]}>
      <StatusBar barStyle="light-content" />

      <View style={styles.header}>
        <TouchableOpacity onPress={onBack}>
          <Ionicons name="chevron-back" size={26} color="white" />
        </TouchableOpacity>

        <View style={{ flex: 1, alignItems: 'center' }}>
          <Text style={styles.headerTitle}>REPORTS</Text>
          <Text style={styles.headerSubtitle}>{title}</Text>
        </View>

        <View style={{ width: 26 }} />
      </View>

      <View style={styles.sheet}>
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 24 }}>
          {days.map((d, idx) => (
            <ReportCard
              key={d.date}
              metricTitle={metricTitle}
              dateText={d.date}
              seed={d.seed}
              index={idx}
              type={type}
            />
          ))}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  header: {
    paddingTop: 54,
    paddingHorizontal: 16,
    paddingBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTitle: { color: 'white', fontSize: 16, fontWeight: '800', letterSpacing: 0.6 },
  headerSubtitle: { color: 'rgba(255,255,255,0.85)', fontSize: 12, marginTop: 2 },

  sheet: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: 'hidden',
  },

  card: {
    backgroundColor: 'white',
    borderRadius: 18,
    padding: 16,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },

  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },

  metricTitle: { fontSize: 12, fontWeight: '800', color: '#111827' },
  metricSub: { fontSize: 11, color: '#6B7280', marginTop: 2 },

  dateLabel: { fontSize: 10, color: '#6B7280', fontWeight: '700' },
  dateText: { fontSize: 11, color: '#111827', marginTop: 2 },

  tooltip: {
    position: 'absolute',
    backgroundColor: '#111827',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  tooltipText: { color: 'white', fontWeight: '800', fontSize: 12 },

  donutCenter: {
    position: 'absolute',
    left: 0,
    top: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  donutBig: { fontSize: 22, fontWeight: '900', color: '#111827' },
  donutSmall: { fontSize: 12, color: '#6B7280', marginTop: 2 },
  donutHint: { fontSize: 10, color: '#9CA3AF', marginTop: 4 },

  legendRow: {
    flexDirection: 'row',
    marginTop: 10,
    gap: 16,
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  legendDot: { width: 10, height: 10, borderRadius: 999 },
  legendText: { fontSize: 12, color: '#6B7280', fontWeight: '700' },
});
