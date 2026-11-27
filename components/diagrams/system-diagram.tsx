'use client';

import { motion, useReducedMotion, Variants } from 'framer-motion';
import { DiagramKey } from '@/lib/data';

const W = 168;
const H = 56;

interface NodeDef {
  label: string;
  x: number;
  y: number;
  active?: boolean;
}

// Long labels wrap to two lines instead of shrinking to stay legible.
function wrapLabel(label: string): string[] {
  if (label.length <= 15) return [label];
  const words = label.split(' ');
  if (words.length < 2) return [label];
  let best = 0;
  let bestDiff = Infinity;
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(' ').length;
    const b = words.slice(i).join(' ').length;
    const diff = Math.abs(a - b);
    if (diff < bestDiff) {
      bestDiff = diff;
      best = i;
    }
  }
  return [words.slice(0, best).join(' '), words.slice(best).join(' ')];
}

const nodeVariants: Variants = {
  hidden: { opacity: 0, scale: 0.92 },
  show: { opacity: 1, scale: 1, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } },
};

const lineVariants: Variants = {
  hidden: { pathLength: 0, opacity: 0 },
  show: { pathLength: 1, opacity: 1, transition: { duration: 0.5, ease: 'easeInOut' } },
};

function Node({ label, x, y, active }: NodeDef) {
  const lines = wrapLabel(label);
  const cx = x + W / 2;
  const cy = y + H / 2;
  return (
    <motion.g variants={nodeVariants} style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
      <rect
        x={x}
        y={y}
        width={W}
        height={H}
        rx={8}
        fill="hsl(var(--card))"
        stroke={active ? 'hsl(var(--primary))' : 'hsl(var(--border))'}
        strokeWidth={active ? 2 : 1}
      />
      <text x={cx} textAnchor="middle" className="font-mono" fontSize={14} fill="hsl(var(--foreground))">
        {lines.length === 1 ? (
          <tspan x={cx} y={cy + 5}>
            {lines[0]}
          </tspan>
        ) : (
          <>
            <tspan x={cx} y={cy - 5}>
              {lines[0]}
            </tspan>
            <tspan x={cx} y={cy + 13}>
              {lines[1]}
            </tspan>
          </>
        )}
      </text>
    </motion.g>
  );
}

function Arrow({
  from,
  to,
  y,
  cobalt,
}: {
  from: number;
  to: number;
  y: number;
  cobalt?: boolean;
}) {
  const stroke = cobalt ? 'hsl(var(--primary))' : 'hsl(var(--muted-foreground))';
  return (
    <motion.line
      x1={from}
      y1={y}
      x2={to}
      y2={y}
      stroke={stroke}
      strokeWidth={1.25}
      markerEnd={cobalt ? 'url(#arrow-cobalt)' : 'url(#arrow-grey)'}
      variants={lineVariants}
      opacity={0.7}
    />
  );
}

function Defs() {
  return (
    <defs>
      <marker id="arrow-grey" markerWidth="9" markerHeight="7" refX="8" refY="3.5" orient="auto">
        <polygon points="0 0, 9 3.5, 0 7" fill="hsl(var(--muted-foreground))" />
      </marker>
      <marker id="arrow-cobalt" markerWidth="9" markerHeight="7" refX="8" refY="3.5" orient="auto">
        <polygon points="0 0, 9 3.5, 0 7" fill="hsl(var(--primary))" />
      </marker>
    </defs>
  );
}

function rowX(i: number) {
  return 12 + i * 190; // node left edges: 12,202,392,582,772
}

function SmartIngest({ reduce }: { reduce: boolean }) {
  const rowMid = 120;
  const labels = ['Guardrails', 'Classify', 'Extract', 'Validate', 'Route'];
  const activeIdx = 2;
  const extractCx = rowX(2) + W / 2; // 451
  const validateCx = rowX(3) + W / 2; // 631
  return (
    <motion.svg
      viewBox="0 0 940 176"
      className="h-auto w-full"
      role="img"
      aria-label="SmartIngest pipeline: Guardrails, Classify, Extract, Validate, Route, with a retry loop from Validate back to Extract"
      initial={reduce ? 'show' : 'hidden'}
      whileInView="show"
      viewport={{ once: true, margin: '-60px' }}
      variants={{ show: { transition: { staggerChildren: 0.12 } } }}
    >
      <Defs />
      {/* connectors */}
      {[0, 1, 2, 3].map((i) => (
        <Arrow key={i} from={rowX(i) + W} to={rowX(i + 1)} y={rowMid} />
      ))}
      {/* retry loop */}
      <motion.path
        d={`M ${validateCx} ${rowMid - H / 2} C ${validateCx} 44, ${extractCx} 44, ${extractCx} ${rowMid - H / 2}`}
        fill="none"
        stroke="hsl(var(--primary))"
        strokeWidth={1.25}
        strokeDasharray="5 4"
        markerEnd="url(#arrow-cobalt)"
        variants={lineVariants}
        className={reduce ? undefined : 'animate-dash'}
      />
      <text
        x={(extractCx + validateCx) / 2}
        y={36}
        textAnchor="middle"
        className="font-mono"
        fontSize={12}
        fill="hsl(var(--primary))"
      >
        retry on low confidence
      </text>
      {labels.map((label, i) => (
        <Node key={label} label={label} x={rowX(i)} y={rowMid - H / 2} active={i === activeIdx} />
      ))}
    </motion.svg>
  );
}

function RecruitRadar({ reduce }: { reduce: boolean }) {
  const rowMid = 56;
  const labels = ['JD Analyst', 'Embedding pre-filter', 'Resume Scorer', 'Interview + Outreach', 'Tracker'];
  const activeIdx = 2;
  const scorerCx = rowX(2) + W / 2;
  return (
    <motion.svg
      viewBox="0 0 940 240"
      className="h-auto w-full"
      role="img"
      aria-label="RecruitRadar crew: JD Analyst, Embedding pre-filter, Resume Scorer, Interview Designer and Outreach Drafter, Tracker, with an Evidence guard branch under Resume Scorer"
      initial={reduce ? 'show' : 'hidden'}
      whileInView="show"
      viewport={{ once: true, margin: '-60px' }}
      variants={{ show: { transition: { staggerChildren: 0.1 } } }}
    >
      <Defs />
      {[0, 1, 2, 3].map((i) => (
        <Arrow key={i} from={rowX(i) + W} to={rowX(i + 1)} y={rowMid} />
      ))}
      {/* branch to evidence guard */}
      <motion.line
        x1={scorerCx}
        y1={rowMid + H / 2}
        x2={scorerCx}
        y2={150}
        stroke="hsl(var(--primary))"
        strokeWidth={1.25}
        markerEnd="url(#arrow-cobalt)"
        variants={lineVariants}
      />
      {labels.map((label, i) => (
        <Node key={label} label={label} x={rowX(i)} y={rowMid - H / 2} active={i === activeIdx} />
      ))}
      <Node label="Evidence guard" x={rowX(2)} y={150} />
      <text
        x={scorerCx}
        y={150 + H + 18}
        textAnchor="middle"
        className="font-mono"
        fontSize={12}
        fill="hsl(var(--muted-foreground))"
      >
        rapidfuzz ≥ 85 · unsupported claims are dropped
      </text>
    </motion.svg>
  );
}

function FootballDetect({ reduce }: { reduce: boolean }) {
  const rowMid = 56;
  const labels = ['Train', 'Evaluate (gate)', 'Export ONNX', 'Quantize INT8', 'Serve (batch)'];
  const activeIdx = 1;
  const evalCx = rowX(1) + W / 2; // 271
  return (
    <motion.svg
      viewBox="0 0 940 240"
      className="h-auto w-full"
      role="img"
      aria-label="football-detect-serve pipeline: Train, Evaluate (gate), Export ONNX, Quantize INT8, Serve (batch), with a Benchmark branch under Evaluate"
      initial={reduce ? 'show' : 'hidden'}
      whileInView="show"
      viewport={{ once: true, margin: '-60px' }}
      variants={{ show: { transition: { staggerChildren: 0.1 } } }}
    >
      <Defs />
      {[0, 1, 2, 3].map((i) => (
        <Arrow key={i} from={rowX(i) + W} to={rowX(i + 1)} y={rowMid} />
      ))}
      {/* branch to benchmark/load test */}
      <motion.line
        x1={evalCx}
        y1={rowMid + H / 2}
        x2={evalCx}
        y2={150}
        stroke="hsl(var(--primary))"
        strokeWidth={1.25}
        markerEnd="url(#arrow-cobalt)"
        variants={lineVariants}
      />
      {labels.map((label, i) => (
        <Node key={label} label={label} x={rowX(i)} y={rowMid - H / 2} active={i === activeIdx} />
      ))}
      <Node label="Benchmark + load test" x={rowX(1)} y={150} />
      <text
        x={evalCx}
        y={150 + H + 18}
        textAnchor="middle"
        className="font-mono"
        fontSize={12}
        fill="hsl(var(--muted-foreground))"
      >
        4 presets · torch / fp32 / INT8 · same evaluator
      </text>
    </motion.svg>
  );
}

function FootballMetrics({ reduce }: { reduce: boolean }) {
  const rowMid = 56;
  const labels = ['Metrica / SkillCorner', 'Unified schema', 'Kinematics + metrics', 'Parquet cache', 'Dashboard'];
  const activeIdx = 2;
  const metricsCx = rowX(2) + W / 2;
  return (
    <motion.svg
      viewBox="0 0 940 240"
      className="h-auto w-full"
      role="img"
      aria-label="Football Tactical Metrics pipeline: Metrica / SkillCorner, Unified schema, Kinematics and metrics, Parquet cache, Dashboard, with a Coverage rule branch under Kinematics and metrics and a Validation branch off the cache"
      initial={reduce ? 'show' : 'hidden'}
      whileInView="show"
      viewport={{ once: true, margin: '-60px' }}
      variants={{ show: { transition: { staggerChildren: 0.1 } } }}
    >
      <Defs />
      {[0, 1, 2, 3].map((i) => (
        <Arrow key={i} from={rowX(i) + W} to={rowX(i + 1)} y={rowMid} />
      ))}
      {/* branch to coverage rule */}
      <motion.line
        x1={metricsCx}
        y1={rowMid + H / 2}
        x2={metricsCx}
        y2={150}
        stroke="hsl(var(--primary))"
        strokeWidth={1.25}
        markerEnd="url(#arrow-cobalt)"
        variants={lineVariants}
      />
      {labels.map((label, i) => (
        <Node key={label} label={label} x={rowX(i)} y={rowMid - H / 2} active={i === activeIdx} />
      ))}
      {/* validation reads the cache offline; the dashboard does not depend on it */}
      <motion.line
        x1={rowX(3) + W / 2}
        y1={rowMid + H / 2}
        x2={rowX(3) + W / 2}
        y2={150}
        stroke="hsl(var(--primary))"
        strokeWidth={1.25}
        markerEnd="url(#arrow-cobalt)"
        variants={lineVariants}
      />
      <Node label="Coverage rule" x={rowX(2)} y={150} />
      <Node label="Validation" x={rowX(3)} y={150} />
      <text
        x={metricsCx}
        y={150 + H + 18}
        textAnchor="middle"
        className="font-mono"
        fontSize={12}
        fill="hsl(var(--muted-foreground))"
      >
        ≥95% tracked, or empty
      </text>
      <text
        x={rowX(3) + W / 2}
        y={150 + H + 18}
        textAnchor="middle"
        className="font-mono"
        fontSize={12}
        fill="hsl(var(--muted-foreground))"
      >
        offline check
      </text>
    </motion.svg>
  );
}

function FootballTracker({ reduce }: { reduce: boolean }) {
  const rowMid = 56;
  const labels = ['Detect (YOLO26)', 'Track: BoT-SORT + GMC', 'Torso colour', 'Team vote', 'Export'];
  const activeIdx = 1;
  const trackCx = rowX(1) + W / 2; // 271
  return (
    <motion.svg
      viewBox="0 0 940 240"
      className="h-auto w-full"
      role="img"
      aria-label="Football Team Tracker pipeline: Detect, Track, Torso colour, Team vote, Export, with an Oracle vs real benchmark branch under Track"
      initial={reduce ? 'show' : 'hidden'}
      whileInView="show"
      viewport={{ once: true, margin: '-60px' }}
      variants={{ show: { transition: { staggerChildren: 0.1 } } }}
    >
      <Defs />
      {[0, 1, 2, 3].map((i) => (
        <Arrow key={i} from={rowX(i) + W} to={rowX(i + 1)} y={rowMid} />
      ))}
      {/* branch to oracle-vs-real benchmark */}
      <motion.line
        x1={trackCx}
        y1={rowMid + H / 2}
        x2={trackCx}
        y2={150}
        stroke="hsl(var(--primary))"
        strokeWidth={1.25}
        markerEnd="url(#arrow-cobalt)"
        variants={lineVariants}
      />
      {labels.map((label, i) => (
        <Node key={label} label={label} x={rowX(i)} y={rowMid - H / 2} active={i === activeIdx} />
      ))}
      <Node label="Oracle vs real" x={rowX(1)} y={150} />
      <text
        x={trackCx}
        y={150 + H + 18}
        textAnchor="middle"
        className="font-mono"
        fontSize={12}
        fill="hsl(var(--muted-foreground))"
      >
        perfect boxes vs my detector
      </text>
    </motion.svg>
  );
}

function ResearchAssistant({ reduce }: { reduce: boolean }) {
  const rowMid = 56;
  const labels = ['Plan', 'Parallel researchers', 'Jev checks', 'Write + ship check', 'Human review'];
  const activeIdx = 2;
  const jevCx = rowX(2) + W / 2;
  const researchCx = rowX(1) + W / 2;
  return (
    <motion.svg
      viewBox="0 0 940 240"
      className="h-auto w-full"
      role="img"
      aria-label="Research assistant graph: Plan, Parallel researchers, Jev checks, Write and ship check, Human review, with a retry or escalate loop from Jev checks back to the researchers and a rejection loop from Human review back to the writer"
      initial={reduce ? 'show' : 'hidden'}
      whileInView="show"
      viewport={{ once: true, margin: '-60px' }}
      variants={{ show: { transition: { staggerChildren: 0.1 } } }}
    >
      <Defs />
      {[0, 1, 2, 3].map((i) => (
        <Arrow key={i} from={rowX(i) + W} to={rowX(i + 1)} y={rowMid} />
      ))}
      {/* retry loop: Jev checks -> Retry or escalate -> researchers */}
      <motion.path
        d={`M ${jevCx} ${rowMid + H / 2} V 150`}
        fill="none"
        stroke="hsl(var(--primary))"
        strokeWidth={1.25}
        markerEnd="url(#arrow-cobalt)"
        variants={lineVariants}
      />
      <motion.path
        d={`M ${rowX(2)} ${150 + H / 2} H ${researchCx} V ${rowMid + H / 2 + 2}`}
        fill="none"
        stroke="hsl(var(--muted-foreground))"
        strokeWidth={1.25}
        markerEnd="url(#arrow-grey)"
        variants={lineVariants}
        opacity={0.7}
      />
      {labels.map((label, i) => (
        <Node key={label} label={label} x={rowX(i)} y={rowMid - H / 2} active={i === activeIdx} />
      ))}
      <Node label="Retry or escalate" x={rowX(2)} y={150} />
      <text
        x={jevCx}
        y={150 + H + 18}
        textAnchor="middle"
        className="font-mono"
        fontSize={12}
        fill="hsl(var(--muted-foreground))"
      >
        Jev picks; code caps retries at two
      </text>
      <text
        x={rowX(4) + W / 2}
        y={rowMid + H / 2 + 22}
        textAnchor="middle"
        className="font-mono"
        fontSize={12}
        fill="hsl(var(--muted-foreground))"
      >
        reject → redraft
      </text>
    </motion.svg>
  );
}

export function SystemDiagram({ diagram }: { diagram: DiagramKey }) {
  const reduce = useReducedMotion() ?? false;
  return (
    <div className="w-full">
      {diagram === 'smartingest' ? (
        <SmartIngest reduce={reduce} />
      ) : diagram === 'recruitradar' ? (
        <RecruitRadar reduce={reduce} />
      ) : diagram === 'footballdetect' ? (
        <FootballDetect reduce={reduce} />
      ) : diagram === 'footballtracker' ? (
        <FootballTracker reduce={reduce} />
      ) : diagram === 'researchassistant' ? (
        <ResearchAssistant reduce={reduce} />
      ) : (
        <FootballMetrics reduce={reduce} />
      )}
    </div>
  );
}
