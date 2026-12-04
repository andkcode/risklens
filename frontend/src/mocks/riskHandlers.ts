import { http, HttpResponse } from 'msw';
import type {
  RiskMetricsData,
  RiskTimelineItem,
  RiskInsightsData,
  RiskChatMessage,
  RiskAssessment,
  RiskAssessmentPage,
  RiskMethod,
} from '../types/risk';

const assessmentHistory: Record<string, RiskAssessment[]> = {
  '1': [
    {
      id: 'risk-1-2',
      portfolioId: '1',
      calculatedAt: '2026-12-03T14:30:00.000Z',
      method: 'HISTORICAL_VAR',
      volatility: 21.8,
      var95: 14250,
      maxDrawdown: 92840,
      sharpeRatio: 1.24,
      riskScore: 20,
    },
    {
      id: 'risk-1-1',
      portfolioId: '1',
      calculatedAt: '2026-11-28T09:15:00.000Z',
      method: 'SCORING',
      volatility: 19.4,
      var95: 12800,
      maxDrawdown: 81700,
      sharpeRatio: 1.18,
      riskScore: 34,
    },
  ],
  '2': [
    {
      id: 'risk-2-1',
      portfolioId: '2',
      calculatedAt: '2026-12-02T16:00:00.000Z',
      method: 'HISTORICAL_VAR',
      volatility: 68.4,
      var95: 28400,
      maxDrawdown: 60400,
      sharpeRatio: 0.82,
      riskScore: 82,
    },
  ],
  '3': [],
};

function createAssessment(portfolioId: string, method: RiskMethod): RiskAssessment {
  const id = crypto.randomUUID();
  const score = Math.min(
    95,
    24 + (portfolioId.length % 17) + (method === 'HISTORICAL_VAR' ? 8 : 0),
  );
  return {
    id,
    portfolioId,
    calculatedAt: new Date().toISOString(),
    method,
    volatility: Number((12 + score * 0.42).toFixed(2)),
    var95: Number((4500 + score * 215).toFixed(2)),
    maxDrawdown: Number((8 + score * 1.12).toFixed(2)),
    sharpeRatio: Number(Math.max(0.2, 1.8 - score / 100).toFixed(2)),
    riskScore: score,
  };
}

function escapePdfText(value: string): string {
  return value.replace(/[\\()]/g, '\\$&');
}

function createPdfReport(assessment: RiskAssessment): string {
  const lines = [
    'Portfolio Risk Assessment Report',
    `Assessment: ${assessment.id}`,
    `Portfolio: ${assessment.portfolioId}`,
    `Calculated: ${assessment.calculatedAt}`,
    `Method: ${assessment.method || 'SCORING'}`,
    `Risk score: ${assessment.riskScore}`,
    `VaR 95%: ${assessment.var95}`,
    `Volatility: ${assessment.volatility}`,
    `Maximum drawdown: ${assessment.maxDrawdown}`,
    `Sharpe ratio: ${assessment.sharpeRatio}`,
  ];
  const content = lines
    .map((line, index) => `BT /F1 12 Tf 50 ${780 - index * 24} Td (${escapePdfText(line)}) Tj ET`)
    .join('\n');
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
  ];
  let document = '%PDF-1.4\n';
  const offsets = [0];
  objects.forEach((object, index) => {
    offsets.push(document.length);
    document += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });
  const xrefOffset = document.length;
  document += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  document += offsets
    .slice(1)
    .map((offset) => `${String(offset).padStart(10, '0')} 00000 n \n`)
    .join('');
  document += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
  return document;
}

export const riskHandlers = [
  http.get('/api/risks/assessments', ({ request }) => {
    const url = new URL(request.url);
    const portfolioId = url.searchParams.get('portfolioId') || '';
    const page = Math.max(0, Number(url.searchParams.get('page') || 0));
    const size = Math.min(100, Math.max(1, Number(url.searchParams.get('size') || 10)));
    const items = assessmentHistory[portfolioId] ?? [];
    const response: RiskAssessmentPage = {
      items: items.slice(page * size, (page + 1) * size),
      page,
      size,
      totalElements: items.length,
      totalPages: Math.ceil(items.length / size),
    };
    return HttpResponse.json(response);
  }),

  http.post('/api/risks/assessments', async ({ request }) => {
    const body = (await request.json()) as { portfolioId?: string; riskMethod?: RiskMethod };
    if (!body.portfolioId || !['SCORING', 'HISTORICAL_VAR'].includes(body.riskMethod || '')) {
      return HttpResponse.json(
        { message: 'Select a portfolio and calculation method.' },
        { status: 400 },
      );
    }
    const method = body.riskMethod as RiskMethod;
    const assessment = createAssessment(body.portfolioId, method);
    assessmentHistory[body.portfolioId] ??= [];
    assessmentHistory[body.portfolioId].unshift(assessment);
    return HttpResponse.json(assessment, { status: 201 });
  }),

  http.get('/api/risks/assessments/:id/export', ({ params, request }) => {
    const assessment = Object.values(assessmentHistory)
      .flat()
      .find((item) => item.id === String(params.id));
    if (!assessment)
      return HttpResponse.json({ message: 'Assessment not found.' }, { status: 404 });

    const format = new URL(request.url).searchParams.get('format')?.toLowerCase();
    if (format !== 'csv' && format !== 'pdf') {
      return HttpResponse.json({ message: 'Unsupported report format.' }, { status: 400 });
    }
    const isPdf = format === 'pdf';
    const body = isPdf
      ? createPdfReport(assessment)
      : [
          'Metric,Value',
          `Assessment ID,${assessment.id}`,
          `Portfolio ID,${assessment.portfolioId}`,
          `Calculated at,${assessment.calculatedAt}`,
          `Method,${assessment.method || 'SCORING'}`,
          `Risk score,${assessment.riskScore}`,
          `VaR 95%,${assessment.var95}`,
          `Volatility,${assessment.volatility}`,
          `Maximum drawdown,${assessment.maxDrawdown}`,
          `Sharpe ratio,${assessment.sharpeRatio}`,
        ].join('\r\n');
    return new HttpResponse(body, {
      headers: {
        'Content-Type': isPdf ? 'application/pdf' : 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="risk-assessment-${assessment.id}.${format}"`,
      },
    });
  }),

  http.get('/api/risks/header', () =>
    HttpResponse.json({
      portfolioName: 'Main Equity Fund',
      lastAnalyzedTime: '2 hours ago',
    }),
  ),

  http.get('/api/risks/metrics', () => {
    const data: RiskMetricsData = {
      overallScore: 20,
      overallLevel: 'Low',
      scoreChange: 4,
      varAmount: '-$14,250',
      varPercentage: '-3.8%',
      stressCrashPercent: '-20%',
      stressAmount: '-$92,840',
      stressDrawdown: '24.9%',
      stressRecoveryMonths: '8–14',
      heatmapAssetsCount: 9,
      heatmapStats: [
        { level: 'High', percentage: 42, count: 5 },
        { level: 'Medium', percentage: 33, count: 1 },
        { level: 'Low', percentage: 25, count: 3 },
      ],
    };
    return HttpResponse.json(data);
  }),

  http.get('/api/risks/timeline', () => {
    const data: RiskTimelineItem[] = [
      {
        id: '1',
        name: 'Bitcoin',
        category: 'Crypto',
        ticker: 'BTC',
        badgeLetter: 'B',
        liquidityScore: 92,
        volatility: '68.4%',
        scheduleLabel: 'Liquid · No lockup',
        scheduleProgressPercent: 100,
        riskLevel: 'High',
      },
      {
        id: '2',
        name: 'NVIDIA',
        category: 'Stock',
        ticker: 'NVDA',
        badgeLetter: 'N',
        liquidityScore: 96,
        volatility: '52.1%',
        scheduleLabel: 'Liquid · T+1',
        scheduleProgressPercent: 85,
        riskLevel: 'High',
      },
      {
        id: '3',
        name: 'Ethereum',
        category: 'Crypto',
        ticker: 'ETH',
        badgeLetter: 'E',
        liquidityScore: 88,
        volatility: '61.7%',
        scheduleLabel: '12.4 ETH unlock · 48d',
        scheduleProgressPercent: 70,
        riskLevel: 'High',
      },
      {
        id: '4',
        name: 'Tesla',
        category: 'Stock',
        ticker: 'TSLA',
        badgeLetter: 'T',
        liquidityScore: 94,
        volatility: '46.8%',
        scheduleLabel: 'Liquid · T+1',
        scheduleProgressPercent: 60,
        riskLevel: 'Medium',
      },
      {
        id: '5',
        name: 'Apple',
        category: 'Stock',
        ticker: 'AAPL',
        badgeLetter: 'A',
        liquidityScore: 98,
        volatility: '24.2%',
        scheduleLabel: 'Liquid · T+1',
        scheduleProgressPercent: 40,
        riskLevel: 'Low',
      },
    ];
    return HttpResponse.json(data);
  }),

  http.get('/api/risks/insights', () => {
    const data: RiskInsightsData = {
      primaryTitle: 'What is driving your portfolio risk?',
      primaryDescription:
        'Your portfolio has a 42% risk concentration in highly volatile crypto assets. Bitcoin and Ethereum contribute $8,420—or 59%—of total daily VaR. During stressed markets, their correlation with NVDA rises from 0.34 to 0.81, reducing the diversification you expect.',
      items: [
        {
          id: '01',
          number: '01',
          title: 'Concentration exposure',
          impact: 'High impact',
          impactType: 'danger',
          description:
            'Three positions create 68% of downside risk despite representing 51% of market value.',
        },
        {
          id: '02',
          number: '02',
          title: 'Stress correlation',
          impact: 'High impact',
          impactType: 'warning',
          description:
            'Crypto and growth equities increasingly move together during high-volatility periods.',
        },
        {
          id: '03',
          number: '03',
          title: 'Liquidity resilience',
          impact: 'Protective',
          impactType: 'success',
          description:
            'Core positions remain highly liquid, supporting rapid execution if risk limits trigger.',
        },
      ],
      recommendedActions: ['Rebalance recommended', 'High correlation alert', 'Set VaR limit'],
    };
    return HttpResponse.json(data);
  }),

  http.get('/api/risks/chat', () => {
    const data: RiskChatMessage[] = [
      {
        id: '1',
        sender: 'ai',
        text: 'Your current risk score is 20. I can explain any metric or model a lower-risk allocation.',
      },
      {
        id: '2',
        sender: 'user',
        text: 'Why is my portfolio VaR high?',
      },
      {
        id: '3',
        sender: 'ai',
        text: 'Crypto represents 42% of your risk contribution. BTC and ETH also show a 0.81 correlation during market stress.',
      },
    ];
    return HttpResponse.json(data);
  }),
];
