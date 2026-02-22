import { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Button,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import { Warning, CheckCircle, Block } from '@mui/icons-material';
import toast from 'react-hot-toast';

// Mock data
const mockSuspects = [
  {
    suspectId: 'sus_001',
    type: 'market_anomaly',
    status: 'UNRESOLVED',
    severity: 'HIGH',
    createdAt: '2026-01-23T04:02:10Z',
    userId: 'user_003',
    username: 'SuspiciousUser',
    signal: {
      observed: { rareTradeRatePct: 18.4, countTrades: 27 },
      expected: { rareTradeRatePct: 2.0 },
      deviationPct: 820,
      zScore: 3.1,
    },
  },
  {
    suspectId: 'sus_002',
    type: 'login_anomaly',
    status: 'RESOLVED',
    severity: 'MEDIUM',
    createdAt: '2026-01-22T10:15:00Z',
    userId: 'user_005',
    username: 'Player5',
    signal: {
      observed: { newIpCount: 5, loginAttempts: 12 },
      expected: { newIpCount: 1 },
      deviationPct: 400,
      zScore: 2.5,
    },
  },
];

export const SuspectsPage = () => {
  const [suspects, setSuspects] = useState(mockSuspects);
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedSuspect, setSelectedSuspect] = useState<any>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  const getSeverityColor = (severity: string) => {
    const colors: Record<string, any> = {
      LOW: 'info',
      MEDIUM: 'warning',
      HIGH: 'error',
      CRITICAL: 'error',
    };
    return colors[severity] || 'default';
  };

  const filteredSuspects = suspects.filter((s) =>
    statusFilter === 'all' ? true : s.status === statusFilter
  );

  const handleViewDetail = (suspect: any) => {
    setSelectedSuspect(suspect);
    setDetailOpen(true);
  };

  const handleResolve = (suspectId: string) => {
    setSuspects(suspects.map(s => s.suspectId === suspectId ? { ...s, status: 'RESOLVED' } : s));
    toast.success('Đã đánh dấu resolved!');
    setDetailOpen(false);
  };

  const handleBanUser = (userId: string) => {
    toast.success('Đã ban user!');
    setDetailOpen(false);
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Hành vi đáng ngờ
      </Typography>
      <Typography variant="body2" color="text.secondary" gutterBottom sx={{ mb: 3 }}>
        Phát hiện các hành vi bất thường trong hệ thống
      </Typography>

      {/* Filters */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <FormControl size="small" sx={{ minWidth: 200 }}>
          <InputLabel>Status</InputLabel>
          <Select
            value={statusFilter}
            label="Status"
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <MenuItem value="all">Tất cả</MenuItem>
            <MenuItem value="UNRESOLVED">Unresolved</MenuItem>
            <MenuItem value="RESOLVED">Resolved</MenuItem>
          </Select>
        </FormControl>
      </Paper>

      {/* Suspects Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Severity</TableCell>
              <TableCell>Type</TableCell>
              <TableCell>User</TableCell>
              <TableCell>Deviation</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Created At</TableCell>
              <TableCell align="center">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredSuspects.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} align="center">
                  Không có hành vi đáng ngờ
                </TableCell>
              </TableRow>
            ) : (
              filteredSuspects.map((suspect) => (
                <TableRow key={suspect.suspectId} hover>
                  <TableCell>{suspect.suspectId}</TableCell>
                  <TableCell>
                    <Chip
                      label={suspect.severity}
                      color={getSeverityColor(suspect.severity)}
                      size="small"
                      icon={<Warning />}
                    />
                  </TableCell>
                  <TableCell>{suspect.type}</TableCell>
                  <TableCell>{suspect.username}</TableCell>
                  <TableCell>
                    <Typography variant="body2" color="error.main" fontWeight="bold">
                      +{suspect.signal.deviationPct}%
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      z-score: {suspect.signal.zScore}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={suspect.status}
                      color={suspect.status === 'RESOLVED' ? 'success' : 'warning'}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>{new Date(suspect.createdAt).toLocaleString()}</TableCell>
                  <TableCell align="center">
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() => handleViewDetail(suspect)}
                    >
                      Detail
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Detail Dialog */}
      <Dialog open={detailOpen} onClose={() => setDetailOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>Chi tiết hành vi đáng ngờ</DialogTitle>
        <DialogContent>
          {selectedSuspect && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="h6" gutterBottom>
                {selectedSuspect.username} ({selectedSuspect.userId})
              </Typography>
              <Box sx={{ my: 2 }}>
                <Chip
                  label={selectedSuspect.severity}
                  color={getSeverityColor(selectedSuspect.severity)}
                  sx={{ mr: 1 }}
                />
                <Chip label={selectedSuspect.type} variant="outlined" />
              </Box>
              <Paper sx={{ p: 2, bgcolor: 'grey.50', my: 2 }}>
                <Typography variant="subtitle2" gutterBottom>
                  Anomaly Detection:
                </Typography>
                <Typography variant="body2" sx={{ mb: 1 }}>
                  <strong>Observed:</strong> {JSON.stringify(selectedSuspect.signal.observed)}
                </Typography>
                <Typography variant="body2" sx={{ mb: 1 }}>
                  <strong>Expected:</strong> {JSON.stringify(selectedSuspect.signal.expected)}
                </Typography>
                <Typography variant="body2" sx={{ mb: 1 }}>
                  <strong>Deviation:</strong> <span style={{ color: 'red', fontWeight: 'bold' }}>+{selectedSuspect.signal.deviationPct}%</span>
                </Typography>
                <Typography variant="body2">
                  <strong>Z-Score:</strong> {selectedSuspect.signal.zScore}
                </Typography>
              </Paper>
              <Typography variant="caption" color="text.secondary">
                Created: {new Date(selectedSuspect.createdAt).toLocaleString()}
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailOpen(false)}>Close</Button>
          {selectedSuspect?.status === 'UNRESOLVED' && (
            <>
              <Button
                variant="contained"
                color="success"
                startIcon={<CheckCircle />}
                onClick={() => handleResolve(selectedSuspect.suspectId)}
              >
                Mark Resolved
              </Button>
              <Button
                variant="contained"
                color="error"
                startIcon={<Block />}
                onClick={() => handleBanUser(selectedSuspect.userId)}
              >
                Ban User
              </Button>
            </>
          )}
        </DialogActions>
      </Dialog>
    </Box>
  );
};


