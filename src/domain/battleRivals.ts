export const battleRivals = {
  dragon: {
    label: '화염룡',
    entrance: '붉은 문 앞에서 포효하며 등장하는 화염룡',
    study: '안경을 쓴 화염룡이 노트에 필기하고 있어요',
    deadline: '화염룡이 거꾸로 든 노트 너머로 시간을 곁눈질해요',
  },
  tiger: {
    label: '백호',
    entrance: '발톱을 세우고 으르렁거리며 등장하는 백호',
    study: '백호가 노트에 꼼꼼하게 기록해요',
    deadline: '백호가 자와 노트를 움켜쥔 채 초조하게 시간을 쳐다봐요',
  },
  golem: {
    label: '바위 골렘',
    entrance: '거대한 돌주먹을 들어 올리는 바위 골렘',
    study: '바위 골렘이 작은 연필을 쥐고 필기해요',
    deadline: '바위 골렘이 작은 체크리스트를 쥔 채 안절부절못해요',
  },
  girl: {
    label: '새침한 소녀',
    entrance: '턱을 들고 당당하게 도전하는 소녀',
    study: '소녀가 색연필로 노트를 정리해요',
    deadline: '소녀가 태연한 척하며 색 책갈피를 만지작거려요',
  },
  boy: {
    label: '장난기 많은 소년',
    entrance: '자신만만하게 손을 흔들며 도전하는 소년',
    study: '소년이 모형을 만들 설계도를 그려요',
    deadline: '소년이 마감 시각을 보고 설계도 앞에서 눈을 크게 떠요',
  },
  senior: {
    label: '인생 2막을 준비하는 노인',
    entrance: '여유 있는 미소로 승부를 청하는 노인',
    study: '노인이 제빵 실습 계획을 수첩에 적어요',
    deadline: '노인이 태연한 척 펜 뚜껑을 만지작거려요',
  },
  'job-seeker': {
    label: '취업 준비생',
    entrance: '옷매무새를 가다듬고 자신 있게 등장하는 취업 준비생',
    study: '취업 준비생이 면접 답변을 노트에 정리해요',
    deadline: '취업 준비생이 표시한 줄을 살피며 서류철을 꼭 쥐어요',
  },
  examinee: {
    label: '고시생',
    entrance: '단호하게 손을 뻗어 승부를 거는 고시생',
    study: '고시생이 공부한 내용을 짧게 요약해요',
    deadline: '고시생이 초조하게 책갈피와 페이지를 뒤져요',
  },
} as const

export type BattleRivalId = keyof typeof battleRivals
export const defaultBattleRival: BattleRivalId = 'dragon'

export function isBattleRivalId(value: unknown): value is BattleRivalId {
  return typeof value === 'string' && Object.hasOwn(battleRivals, value)
}
