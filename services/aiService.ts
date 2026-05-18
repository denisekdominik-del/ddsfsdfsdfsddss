import Constants from 'expo-constants';
import { format, addDays, parseISO, startOfWeek } from 'date-fns';
import type {
  AthleteProfile,
  SessionType,
  TrainingSession,
  AIPlanResponse,
  Exercise,
} from '@/types';

const MODEL = 'claude-sonnet-4-20250514';
const ANTHROPIC_URL = 'https://api.anthropic.com/v1/messages';

function getApiKey(): string | null {
  const fromExtra = (Constants.expoConfig?.extra as { anthropicApiKey?: string } | undefined)
    ?.anthropicApiKey;
  if (fromExtra && fromExtra.length > 0) return fromExtra;
  const fromEnv = process.env.EXPO_PUBLIC_ANTHROPIC_API_KEY;
  if (fromEnv && fromEnv.length > 0) return fromEnv;
  return null;
}

function buildSystemPrompt(types: SessionType[]): string {
  const typeList = types
    .map((t) => `- ${t.name} (id: ${t.id}, intensity weight: ${t.intensityWeight})`)
    .join('\n');

  return `You are Forma, a sports performance coach for team sport athletes. You design weekly training plans that respect existing team commitments while filling in gym, mobility, and recovery work.

Hard rules:
1. No hard gym session within 24h before a match.
2. After a match: light mobility/recovery only for 24h.
3. If 3+ consecutive hard days (intensity >= 4), insert a recovery or rest day.
4. Match days are sacred — do not add anything else on a match day except optional 10-min activation.
5. Honor the user's stated goal (performance/strength/recovery/balance).

Output strictly valid JSON only — no prose, no markdown fences. Use this exact schema:
{
  "days": [
    {
      "day": "YYYY-MM-DD",
      "sessions": [
        {
          "name": "Lower Body Strength",
          "type": "gym",
          "duration": 60,
          "intensity": 3,
          "exercises": [
            { "name": "Back Squat", "sets": 4, "reps": "6", "rest": "2:30", "notes": "RPE 8" }
          ]
        }
      ]
    }
  ]
}

The "type" field must be one of these user-defined session type ids:
${typeList}

Each generated session must have 3–7 exercises (mobility/recovery sessions can have fewer). Be specific, practical, and time-efficient.`;
}

function buildUserPrompt(
  profile: AthleteProfile,
  committed: TrainingSession[],
  weekStart: string,
  types: SessionType[],
): string {
  const days: string[] = [];
  const start = parseISO(weekStart);
  for (let i = 0; i < 7; i++) {
    const d = addDays(start, i);
    const dateStr = format(d, 'yyyy-MM-dd');
    const dayName = format(d, 'EEEE');
    const onDay = committed.filter((s) => s.date === dateStr);
    if (onDay.length === 0) {
      days.push(`${dayName} (${dateStr}): OPEN — fill with appropriate training`);
    } else {
      const lines = onDay
        .map((s) => {
          const t = types.find((x) => x.id === s.typeId);
          return `  • ${t?.name ?? s.typeId} — ${s.name} — ${s.duration}min — intensity ${s.intensity}/5`;
        })
        .join('\n');
      days.push(`${dayName} (${dateStr}): COMMITTED\n${lines}`);
    }
  }

  return `Athlete: ${profile.name}
Sport: ${profile.sport}
Position: ${profile.position || 'n/a'}
Goal: ${profile.goal}
Fitness level: ${profile.fitnessLevel}/5

Week starting ${weekStart}:
${days.join('\n')}

Plan ONLY the OPEN days (do not include any session for COMMITTED days — those are fixed). Output JSON with one entry per day in the week, but include sessions only for days you are filling. Open days should get appropriate gym, mobility, recovery, or rest based on the committed schedule and the athlete profile. Return JSON only.`;
}

export interface GenerateOpts {
  profile: AthleteProfile;
  committed: TrainingSession[];
  weekStart: string;
  types: SessionType[];
  onChunk?: (text: string) => void;
}

export async function generateWeekPlan(opts: GenerateOpts): Promise<AIPlanResponse> {
  const apiKey = getApiKey();
  if (!apiKey) {
    return mockPlan(opts);
  }

  const streamed = await tryStream(apiKey, opts);
  if (streamed) return streamed;

  const res = await fetch(ANTHROPIC_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 4096,
      system: buildSystemPrompt(opts.types),
      messages: [
        { role: 'user', content: buildUserPrompt(opts.profile, opts.committed, opts.weekStart, opts.types) },
      ],
    }),
  });

  if (!res.ok) {
    throw new Error(`Claude API error: ${res.status} ${res.statusText}`);
  }

  const data = await res.json();
  const text: string = data.content?.[0]?.text ?? '';
  opts.onChunk?.(text);
  return extractJson(text);
}

async function tryStream(apiKey: string, opts: GenerateOpts): Promise<AIPlanResponse | null> {
  try {
    const res = await fetch(ANTHROPIC_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 4096,
        system: buildSystemPrompt(opts.types),
        messages: [
          { role: 'user', content: buildUserPrompt(opts.profile, opts.committed, opts.weekStart, opts.types) },
        ],
        stream: true,
      }),
    });

    if (!res.ok) return null;
    const body = (res as unknown as { body?: ReadableStream<Uint8Array> | null }).body;
    if (!body || typeof body.getReader !== 'function') return null;
    if (typeof TextDecoder === 'undefined') return null;

    const reader = body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let assembled = '';
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';
      for (const line of lines) {
        if (!line.startsWith('data:')) continue;
        const data = line.slice(5).trim();
        if (!data || data === '[DONE]') continue;
        try {
          const parsed = JSON.parse(data);
          if (parsed.type === 'content_block_delta' && parsed.delta?.text) {
            assembled += parsed.delta.text;
            opts.onChunk?.(assembled);
          }
        } catch {
          // ignore non-JSON lines
        }
      }
    }
    return extractJson(assembled);
  } catch {
    return null;
  }
}

function extractJson(text: string): AIPlanResponse {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const candidate = fenced ? fenced[1] : text;
  const start = candidate.indexOf('{');
  const end = candidate.lastIndexOf('}');
  if (start === -1 || end === -1) throw new Error('No JSON object found in response');
  const json = candidate.slice(start, end + 1);
  return JSON.parse(json) as AIPlanResponse;
}

function mockExercises(type: string): Exercise[] {
  const banks: Record<string, Exercise[]> = {
    gym: [
      { name: 'Back Squat', sets: 4, reps: '5', rest: '2:30', notes: 'RPE 8' },
      { name: 'Romanian Deadlift', sets: 3, reps: '8', rest: '2:00' },
      { name: 'Bulgarian Split Squat', sets: 3, reps: '8 each', rest: '90s' },
      { name: 'Hip Thrust', sets: 3, reps: '10', rest: '90s' },
      { name: 'Plank', sets: 3, reps: '45s', rest: '60s' },
    ],
    mobility: [
      { name: "World's Greatest Stretch", sets: 2, reps: '5 each side' },
      { name: '90/90 Hip Switch', sets: 2, reps: '8 each' },
      { name: 'Thoracic Rotation', sets: 2, reps: '10 each' },
      { name: 'Couch Stretch', sets: 2, reps: '45s each' },
    ],
    recovery: [
      { name: 'Easy spin / walk', notes: '20 min, zone 1' },
      { name: 'Foam roll quads, glutes, calves', notes: '5 min total' },
      { name: 'Box breathing', notes: '4-4-4-4, 5 min' },
    ],
    rest: [{ name: 'Full rest day', notes: 'Sleep 8+ hours, hydrate' }],
    conditioning: [
      { name: '6x200m runs', rest: '90s', notes: '85% effort' },
      { name: 'Cooldown jog', notes: '8 min easy' },
    ],
    technical: [
      { name: 'Skill drill block', notes: 'As programmed by team' },
    ],
    tactical: [
      { name: 'Tactical block', notes: 'As programmed by team' },
    ],
    match: [{ name: 'Match warmup', notes: '20 min activation + game' }],
  };
  return banks[type] ?? banks.gym;
}

function mockPlan(opts: GenerateOpts): AIPlanResponse {
  const start = parseISO(opts.weekStart);
  const days = [];
  for (let i = 0; i < 7; i++) {
    const d = addDays(start, i);
    const dateStr = format(d, 'yyyy-MM-dd');
    const committed = opts.committed.filter((s) => s.date === dateStr);
    if (committed.length > 0) {
      days.push({ day: dateStr, sessions: [] });
      continue;
    }
    const weekday = i;
    let pick: string;
    if (weekday === 1 || weekday === 3) pick = 'gym';
    else if (weekday === 5) pick = 'conditioning';
    else if (weekday === 6) pick = 'rest';
    else pick = 'mobility';
    const t = opts.types.find((x) => x.id === pick) ?? opts.types[0];
    days.push({
      day: dateStr,
      sessions: [
        {
          name: t.name === 'Gym' ? 'Lower Body Strength' : t.name,
          type: t.id,
          duration: pick === 'rest' ? 0 : pick === 'mobility' ? 20 : 60,
          intensity: pick === 'rest' ? 0 : pick === 'mobility' ? 1 : 3,
          exercises: mockExercises(pick),
        },
      ],
    });
  }
  return { days };
}

export async function regenerateSingleSession(
  session: TrainingSession,
  profile: AthleteProfile,
  types: SessionType[],
  newIntensity: 1 | 2 | 3 | 4 | 5,
): Promise<Pick<TrainingSession, 'name' | 'duration' | 'intensity' | 'exercises'>> {
  const apiKey = getApiKey();
  const t = types.find((x) => x.id === session.typeId);
  if (!apiKey) {
    return {
      name: session.name,
      duration: session.duration,
      intensity: newIntensity,
      exercises: mockExercises(t?.id ?? 'gym'),
    };
  }

  const res = await fetch(ANTHROPIC_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 1024,
      system: `You are Forma. Rewrite a single training session at the requested intensity. Output strictly this JSON: { "name": "...", "duration": <minutes>, "intensity": ${newIntensity}, "exercises": [{ "name": "...", "sets": <n?>, "reps": "...", "rest": "...", "notes": "..." }] } — no prose.`,
      messages: [
        {
          role: 'user',
          content: `Athlete: ${profile.name}, Sport: ${profile.sport}, Goal: ${profile.goal}, Fitness: ${profile.fitnessLevel}/5.
Session type: ${t?.name ?? session.typeId}.
Current: ${session.name} — ${session.duration}min — intensity ${session.intensity}/5.
Rewrite for intensity ${newIntensity}/5.`,
        },
      ],
    }),
  });

  if (!res.ok) throw new Error(`Claude API error: ${res.status}`);
  const data = await res.json();
  const text: string = data.content?.[0]?.text ?? '';
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start === -1 || end === -1) throw new Error('No JSON');
  return JSON.parse(text.slice(start, end + 1));
}
