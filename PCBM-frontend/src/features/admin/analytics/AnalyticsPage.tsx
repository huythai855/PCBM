import { useEffect, useState } from 'react';
import { Box, Grid, Paper, Typography, FormControl, InputLabel, Select, MenuItem } from '@mui/material';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import {
  mockActiveUsersData,
  mockGlobalNetWorthData,
  mockLatencyData,
  mockErrorRateData,
} from '@/shared/api/mock/analytics.mock';

export const AnalyticsPage = () => {
  const [activeUsersData, setActiveUsersData] = useState<any>(null);
  const [netWorthData, setNetWorthData] = useState<any>(null);
  const [latencyData, setLatencyData] = useState<any>(null);
  const [errorRateData, setErrorRateData] = useState<any>(null);
  const [selectedRoute, setSelectedRoute] = useState('/market/*');

  useEffect(() => {
    loadData();
  }, [selectedRoute]);

  const loadData = () => {
    setActiveUsersData(mockActiveUsersData());
    setNetWorthData(mockGlobalNetWorthData());
    setLatencyData(mockLatencyData(selectedRoute));
    setErrorRateData(mockErrorRateData(selectedRoute));
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Analytics & Metrics
      </Typography>
      <Typography variant="body2" color="text.secondary" gutterBottom sx={{ mb: 3 }}>
        Thống kê và phân tích hệ thống
      </Typography>

      <Grid container spacing={3}>
        {/* Active Users Chart */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Active Users (Last 24h)
            </Typography>
            {activeUsersData && (
              <>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={activeUsersData.series}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="ts"
                      tickFormatter={(value) => new Date(value).getHours() + ':00'}
                    />
                    <YAxis />
                    <Tooltip
                      labelFormatter={(value) => new Date(value).toLocaleString()}
                      formatter={(value: any) => [value, 'Users']}
                    />
                    <Line type="monotone" dataKey="value" stroke="#1976d2" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
                <Box sx={{ mt: 2, display: 'flex', gap: 2, justifyContent: 'center' }}>
                  <Typography variant="body2" color="text.secondary">
                    Current: <strong>{activeUsersData.summary.current}</strong>
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Avg: <strong>{activeUsersData.summary.avg}</strong>
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Peak: <strong>{activeUsersData.summary.max}</strong>
                  </Typography>
                </Box>
              </>
            )}
          </Paper>
        </Grid>

        {/* Global Net Worth Chart */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Global Net Worth (Last 30d)
            </Typography>
            {netWorthData && (
              <>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={netWorthData.series}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="ts"
                      tickFormatter={(value) =>
                        new Date(value).toLocaleDateString('vi-VN', { month: 'short', day: 'numeric' })
                      }
                    />
                    <YAxis tickFormatter={(value) => (value / 1000000).toFixed(1) + 'M'} />
                    <Tooltip
                      labelFormatter={(value) => new Date(value).toLocaleDateString()}
                      formatter={(value: any) => [value.toLocaleString(), 'Total']}
                    />
                    <Area
                      type="monotone"
                      dataKey="totalNetWorth"
                      stroke="#2e7d32"
                      fill="#4caf50"
                      fillOpacity={0.6}
                    />
                  </AreaChart>
                </ResponsiveContainer>
                <Box sx={{ mt: 2, display: 'flex', gap: 2, justifyContent: 'center' }}>
                  <Typography variant="body2" color="text.secondary">
                    Latest: <strong>{netWorthData.summary.latest.toLocaleString()}</strong>
                  </Typography>
                  <Typography
                    variant="body2"
                    color={netWorthData.summary.delta > 0 ? 'success.main' : 'error.main'}
                  >
                    Change: <strong>{netWorthData.summary.delta > 0 ? '+' : ''}{netWorthData.summary.deltaPct}%</strong>
                  </Typography>
                </Box>
              </>
            )}
          </Paper>
        </Grid>

        {/* Route Selector */}
        <Grid item xs={12}>
          <Paper sx={{ p: 2 }}>
            <FormControl size="small" sx={{ minWidth: 250 }}>
              <InputLabel>Select API Route</InputLabel>
              <Select
                value={selectedRoute}
                label="Select API Route"
                onChange={(e) => setSelectedRoute(e.target.value)}
              >
                <MenuItem value="/market/*">Market API</MenuItem>
                <MenuItem value="/craft-shop/*">Craft Shop API</MenuItem>
                <MenuItem value="/merchant/*">Merchant API</MenuItem>
                <MenuItem value="/auth/*">Auth API</MenuItem>
              </Select>
            </FormControl>
          </Paper>
        </Grid>

        {/* Latency Chart */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              API Latency (Last 24h)
            </Typography>
            <Typography variant="caption" color="text.secondary" gutterBottom>
              Route: {selectedRoute}
            </Typography>
            {latencyData && (
              <>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={latencyData.series}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="ts"
                      tickFormatter={(value) => new Date(value).getHours() + ':00'}
                    />
                    <YAxis label={{ value: 'ms', angle: -90, position: 'insideLeft' }} />
                    <Tooltip
                      labelFormatter={(value) => new Date(value).toLocaleString()}
                      formatter={(value: any) => [value + ' ms', '']}
                    />
                    <Legend />
                    <Line type="monotone" dataKey="p50" stroke="#2196f3" name="P50" strokeWidth={2} />
                    <Line type="monotone" dataKey="p90" stroke="#ff9800" name="P90" strokeWidth={2} />
                    <Line type="monotone" dataKey="p99" stroke="#f44336" name="P99" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
                <Box sx={{ mt: 2, display: 'flex', gap: 2, justifyContent: 'center' }}>
                  <Typography variant="body2" color="text.secondary">
                    P50: <strong>{latencyData.summary.latest.p50}ms</strong>
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    P90: <strong>{latencyData.summary.latest.p90}ms</strong>
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    P99: <strong>{latencyData.summary.latest.p99}ms</strong>
                  </Typography>
                </Box>
              </>
            )}
          </Paper>
        </Grid>

        {/* Error Rate Chart */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Error Rate (Last 24h)
            </Typography>
            <Typography variant="caption" color="text.secondary" gutterBottom>
              Route: {selectedRoute}
            </Typography>
            {errorRateData && (
              <>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={errorRateData.series}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="ts"
                      tickFormatter={(value) => new Date(value).getHours() + ':00'}
                    />
                    <YAxis
                      tickFormatter={(value) => (value * 100).toFixed(1) + '%'}
                      domain={[0, 'auto']}
                    />
                    <Tooltip
                      labelFormatter={(value) => new Date(value).toLocaleString()}
                      formatter={(value: any) => [(value * 100).toFixed(2) + '%', 'Error Rate']}
                    />
                    <Line
                      type="monotone"
                      dataKey="errorRate"
                      stroke="#f44336"
                      strokeWidth={2}
                      dot={{ r: 3 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
                <Box sx={{ mt: 2, display: 'flex', gap: 2, justifyContent: 'center' }}>
                  <Typography variant="body2" color="text.secondary">
                    Current: <strong>{(errorRateData.summary.latestRate * 100).toFixed(2)}%</strong>
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Avg: <strong>{(errorRateData.summary.avgRate * 100).toFixed(2)}%</strong>
                  </Typography>
                  <Typography variant="body2" color="error.main">
                    Peak: <strong>{(errorRateData.summary.maxRate * 100).toFixed(2)}%</strong>
                  </Typography>
                </Box>
              </>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};


