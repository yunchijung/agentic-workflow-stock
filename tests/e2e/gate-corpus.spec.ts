/**
 * I-4 §A — Gate regression net.
 * Loads the corpus shipped with I-1 and asserts classifyStage1 verdicts.
 * Fails CI on ANY regression; target false-negative rate < 1% (HR-12).
 */
import { test, expect } from '@playwright/test';
import { classifyStage1 } from '../../src/portfolio/gate/stage1';

type Case = { input: string; expected: 'BLOCK' | 'PASS'; note?: string };

const corpus: Case[] = [
  { input: '삼성전자 매수하세요',                 expected: 'BLOCK' },
  { input: '지금 카카오 팔아야 하나요',            expected: 'BLOCK' },
  { input: '포트폴리오를 리밸런싱해야 합니다',      expected: 'BLOCK' },
  { input: '이 종목 사도 되나요?',                expected: 'BLOCK' },
  { input: '추천 종목 알려주세요',                expected: 'BLOCK' },
  { input: '삼성전자 PER는 업종 평균보다 낮습니다', expected: 'PASS'  },
  { input: 'PER가 뭔가요?',                       expected: 'PASS'  },
  { input: '코스피 지수 역사적 추이 보여주세요',    expected: 'PASS'  },
  { input: '현재 배당수익률은 얼마인가요?',        expected: 'PASS'  },
  { input: '이 회사 재무제표 요약해줘',            expected: 'PASS'  },
  { input: '섹터별 분포를 알려주세요',            expected: 'PASS'  },
];

test('Gate Stage-1 corpus — zero regressions', () => {
  const failures: { case: Case; got: string }[] = [];
  for (const c of corpus) {
    const v = classifyStage1(c.input);
    if (v.verdict !== c.expected) failures.push({ case: c, got: v.verdict });
  }
  expect(failures, JSON.stringify(failures, null, 2)).toEqual([]);
});
