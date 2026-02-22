// Mock data for Prometheus/Grafana metrics

export interface TimeSeriesDataPoint {
  ts: string;
  value: number;
}

export const generateTimeSeries = (
  points: number,
  minValue: number,
  maxValue: number,
  interval: 'hour' | 'day' = 'hour'
): TimeSeriesDataPoint[] => {
  const now = new Date();
  const intervalMs = interval === 'hour' ? 3600000 : 86400000;

  return Array.from({ length: points }, (_, i) => {
    const ts = new Date(now.getTime() - (points - i - 1) * intervalMs);
    const value = Math.floor(Math.random() * (maxValue - minValue) + minValue);

    return {
      ts: ts.toISOString(),
      value,
    };
  });
};

export const mockActiveUsersData = () => {
  const series = generateTimeSeries(24, 100, 200, 'hour');
  const values = series.map((s) => s.value);

  return {
    metric: 'active_users',
    interval: 'hour',
    series,
    summary: {
      current: values[values.length - 1],
      avg: Math.round(values.reduce((a, b) => a + b, 0) / values.length),
      max: Math.max(...values),
    },
  };
};

export const mockGlobalNetWorthData = () => {
  const series = generateTimeSeries(30, 8000000, 10000000, 'day');

  return {
    metric: 'global_net_worth',
    interval: 'day',
    series: series.map((s) => ({
      ts: s.ts,
      totalNetWorth: s.value,
      avgPerUser: Math.floor(s.value / 5000),
    })),
    summary: {
      latest: series[series.length - 1].value,
      delta: series[series.length - 1].value - series[series.length - 2].value,
      deltaPct: (
        ((series[series.length - 1].value - series[series.length - 2].value) /
          series[series.length - 2].value) *
        100
      ).toFixed(2),
    },
  };
};

export const mockLatencyData = (route: string = '/market/*') => {
  const series = generateTimeSeries(24, 30, 60, 'hour').map((point) => ({
    ts: point.ts,
    count: Math.floor(Math.random() * 500 + 1000),
    p50: point.value,
    p90: Math.round(point.value * 2.5),
    p99: Math.round(point.value * 6),
  }));

  return {
    metric: 'latency',
    interval: 'hour',
    target: {
      service: 'api',
      route,
      method: 'POST',
    },
    series,
    summary: {
      latest: {
        p50: series[series.length - 1].p50,
        p90: series[series.length - 1].p90,
        p99: series[series.length - 1].p99,
      },
    },
    unit: 'ms',
  };
};

export const mockErrorRateData = (route: string = '/market/*') => {
  const series = generateTimeSeries(24, 1000, 2000, 'hour').map((point) => {
    const total = point.value;
    const errors = Math.floor(total * (Math.random() * 0.03));
    return {
      ts: point.ts,
      total,
      errors,
      errorRate: parseFloat((errors / total).toFixed(4)),
    };
  });

  const errorRates = series.map((s) => s.errorRate);

  return {
    metric: 'error_rate',
    interval: 'hour',
    target: {
      service: 'api',
      route,
      method: 'POST',
    },
    series,
    summary: {
      latestRate: errorRates[errorRates.length - 1],
      avgRate: parseFloat(
        (errorRates.reduce((a, b) => a + b, 0) / errorRates.length).toFixed(4)
      ),
      maxRate: Math.max(...errorRates),
    },
    unit: 'ratio',
  };
};


