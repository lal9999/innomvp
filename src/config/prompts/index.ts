import { STEP_01_TRENDS } from './step01-trends'
import { STEP_02_VOC } from './step02-voc'
import { STEP_03_PERSONA } from './step03-persona'
import { STEP_04_NEEDS } from './step04-needs'
import { STEP_05_COMPETE } from './step05-compete'
import { STEP_06_VALUE } from './step06-value'
import { STEP_07_CONCEPT } from './step07-concept'
import { STEP_08_MAP } from './step08-map'
import { STEP_09_IDEATE } from './step09-ideate'
import { STEP_10_FILTER } from './step10-filter'
import { STEP_11_MATCH } from './step11-match'
import { STEP_12_MVP } from './step12-mvp'
import { STEP_13_EXPERIMENT } from './step13-experiment'
import { STEP_14_JOURNEY } from './step14-journey'
import { STEP_15_PROTOTYPE } from './step15-prototype'
import { STEP_16_LAUNCH } from './step16-launch'
import { STEP_17_DATA } from './step17-data'
import { STEP_18_HYPOTHESIS } from './step18-hypothesis'
import { STEP_19_METRICS } from './step19-metrics'
import { STEP_20_PMF } from './step20-pmf'
import { STEP_21_PIVOT } from './step21-pivot'
import { STEP_22_GROWTH } from './step22-growth'
import { STEP_23_ROADMAP } from './step23-roadmap'
import { STEP_24_SCALE } from './step24-scale'
import { EXPERT_01_DISCOVER } from './expert01-discover'
import { EXPERT_02_DEFINE } from './expert02-define'
import { EXPERT_03_IDEATE } from './expert03-ideate'
import { EXPERT_04_DEVELOP } from './expert04-develop'
import { EXPERT_05_VALIDATE } from './expert05-validate'
import { EXPERT_06_EVOLVE } from './expert06-evolve'

const STEP_PROMPTS: Record<number, string> = {
  1: STEP_01_TRENDS,
  2: STEP_02_VOC,
  3: STEP_03_PERSONA,
  4: STEP_04_NEEDS,
  5: STEP_05_COMPETE,
  6: STEP_06_VALUE,
  7: STEP_07_CONCEPT,
  8: STEP_08_MAP,
  9: STEP_09_IDEATE,
  10: STEP_10_FILTER,
  11: STEP_11_MATCH,
  12: STEP_12_MVP,
  13: STEP_13_EXPERIMENT,
  14: STEP_14_JOURNEY,
  15: STEP_15_PROTOTYPE,
  16: STEP_16_LAUNCH,
  17: STEP_17_DATA,
  18: STEP_18_HYPOTHESIS,
  19: STEP_19_METRICS,
  20: STEP_20_PMF,
  21: STEP_21_PIVOT,
  22: STEP_22_GROWTH,
  23: STEP_23_ROADMAP,
  24: STEP_24_SCALE,
}

const EXPERT_PROMPTS: Record<number, string> = {
  1: EXPERT_01_DISCOVER,
  2: EXPERT_02_DEFINE,
  3: EXPERT_03_IDEATE,
  4: EXPERT_04_DEVELOP,
  5: EXPERT_05_VALIDATE,
  6: EXPERT_06_EVOLVE,
}

export function getStepPrompt(
  stepNumber: number,
  stepName: string,
  framework: string | undefined,
  objective: string,
  mode?: 'standard' | 'expert'
): string {
  if (mode === 'expert') {
    return EXPERT_PROMPTS[stepNumber] ?? STEP_PROMPTS[stepNumber]!
  }
  return STEP_PROMPTS[stepNumber]!
}
