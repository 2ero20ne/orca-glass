// デモモード: 中継サーバなしで全画面を試せる架空データ(審査・ストア画像用)。実在の名前や会話は入れない
import type { Lang } from './i18n';

type Thread = { handle: string; title: string; agent: string; state: 'idle' | 'busy' | 'unknown' };

const content = {
  ja: {
    threads: [
      ['demo-1', '認証ミドルウェアの整理', 'claude', 'idle'],
      ['demo-2', 'CIの不安定なテストを修正', 'codex', 'busy'],
      ['demo-3', 'リリースノートの下書き', 'claude', 'idle'],
    ],
    texts: {
      'demo-1':
        'セッション検証を1か所にまとめました。\n- 期限切れトークンは401を返す\n- 管理画面のルートにも同じ検証を適用\n\nテストは42件すべて通過しています。この内容でコミットしてよいですか？\n1. はい\n2. いいえ、差分を見せて',
      'demo-2': 'タイムアウトの原因を調べています。\n並列実行時に同じポートを使っていたため、テストごとに空きポートを使うよう変更中です。',
      'demo-3': 'v2.3.0 のリリースノートを下書きしました。\n- 新機能: CSV 書き出し\n- 修正: 日付の表示ずれ\n\n公開前に文面を確認してください。',
    },
    replies: ['1 (はい)', '2 (はい・今後は確認なし)', '3 (いいえ)', '続けて', 'OK、進めて', '状況を3行で'],
    prompts: ['指示なしで起動', 'テストを回して報告', '変更点を要約'],
    heard: 'いいですね、その方針で進めてください',
    week: '週',
  },
  en: {
    threads: [
      ['demo-1', 'Refactor auth middleware', 'claude', 'idle'],
      ['demo-2', 'Fix flaky CI test', 'codex', 'busy'],
      ['demo-3', 'Draft release notes', 'claude', 'idle'],
    ],
    texts: {
      'demo-1':
        'Session validation now lives in one place.\n- Expired tokens return 401\n- Admin routes use the same check\n\nAll 42 tests pass. Shall I commit this?\n1. Yes\n2. No, show me the diff',
      'demo-2': 'Looking into the timeouts.\nParallel tests shared one port, so each test now picks a free port.',
      'demo-3': 'Drafted release notes for v2.3.0.\n- New: CSV export\n- Fixed: date display offset\n\nPlease review the wording before publishing.',
    },
    replies: ['1 (Yes)', "2 (Yes, don't ask again)", '3 (No)', 'Continue', 'OK, go ahead', 'Status in 3 lines'],
    prompts: ['Start without a prompt', 'Run tests and report', 'Summarize changes'],
    heard: 'Looks good, go ahead with that plan',
    week: 'week',
  },
  ko: {
    threads: [
      ['demo-1', '인증 미들웨어 정리', 'claude', 'idle'],
      ['demo-2', 'CI의 불안정한 테스트 수정', 'codex', 'busy'],
      ['demo-3', '릴리스 노트 초안', 'claude', 'idle'],
    ],
    texts: {
      'demo-1':
        '세션 검증을 한 곳으로 모았습니다.\n- 만료된 토큰은 401을 반환합니다\n- 관리 화면 경로에도 같은 검증을 적용했습니다\n\n테스트 42개가 모두 통과했습니다. 이대로 커밋할까요?\n1. 예\n2. 아니요, diff를 보여 주세요',
      'demo-2': '타임아웃 원인을 조사하고 있습니다.\n병렬 실행 때 테스트들이 같은 포트를 썼습니다. 그래서 테스트마다 빈 포트를 쓰도록 바꾸고 있습니다.',
      'demo-3': 'v2.3.0 릴리스 노트 초안을 썼습니다.\n- 새 기능: CSV 내보내기\n- 수정: 날짜 표시 어긋남\n\n공개하기 전에 문구를 확인해 주세요.',
    },
    replies: ['1 (예)', '2 (예, 다시 묻지 않음)', '3 (아니요)', '계속', 'OK, 진행', '3줄로 현황'],
    prompts: ['지시 없이 시작', '테스트 실행 후 보고', '변경 사항 요약'],
    heard: '좋아요, 그 방향으로 진행해 주세요',
    week: '주',
  },
} as const;

export function demoCall(lang: Lang, method: string, path: string, body: unknown): unknown {
  const c = content[lang];
  // APIパスとクエリだけが必要。ホスト名を持つ仮URLは作らない。
  const queryStart = path.indexOf('?');
  const pathname = queryStart === -1 ? path : path.slice(0, queryStart);
  const searchParams = new URLSearchParams(queryStart === -1 ? '' : path.slice(queryStart + 1));
  const b = (body ?? {}) as Record<string, unknown>;
  switch (`${method} ${pathname}`) {
    case 'GET /healthz':
      return { ok: true };
    case 'GET /api/threads':
      return c.threads.map(([handle, title, agent, state]) => ({ handle, title, agent, state }) as Thread);
    case 'GET /api/thread':
      return { text: c.texts[searchParams.get('handle') as keyof typeof c.texts] ?? '' };
    case 'GET /api/replies':
      return c.replies;
    case 'POST /api/reply':
      return { sent: c.replies[Number(b.index)] ?? '' };
    case 'POST /api/transcribe':
      return { text: c.heard };
    case 'POST /api/say':
      return { sent: String(b.text ?? '') };
    case 'GET /api/usage':
      return {
        claude: { provider: 'claude', status: 'ok', session: { usedPercent: 12, resetDescription: '3:00 PM' }, weekly: { usedPercent: 30, resetDescription: 'Sat' } },
        codex: { provider: 'codex', status: 'ok', session: null, weekly: { usedPercent: 55, resetDescription: 'Mon' } },
      };
    case 'GET /api/providers':
      return [
        { id: 'claude', models: ['default', 'opus', 'sonnet', 'haiku'], ok: true, note: `5h 12% ${c.week} 30%` },
        { id: 'codex', models: ['default'], ok: true, note: `${c.week} 55%` },
      ];
    case 'GET /api/workspaces':
      return [
        { id: 'demo-ws-1', name: 'my-app' },
        { id: 'demo-ws-2', name: 'website' },
      ];
    case 'GET /api/prompts':
      return c.prompts;
    case 'POST /api/session':
      return { handle: 'demo-new', sent: true };
    default:
      throw new Error(`demo: ${method} ${pathname}`);
  }
}
