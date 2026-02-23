import { useEffect, useState } from 'react';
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
  IconButton,
  Collapse,
  TextField,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  TablePagination,
} from '@mui/material';
import { KeyboardArrowDown, KeyboardArrowUp } from '@mui/icons-material';
import { mockAuditLogs } from '@/shared/api/mock/logs.mock';
import { formatDate } from '@/shared/utils/formatters';

const AuditRow = ({ audit }: { audit: any }) => {
  const [open, setOpen] = useState(false);

  const getTypeColor = (type: string) => {
    const colors: Record<string, any> = {
      'ban': 'error',
      'unban': 'success',
      'item_created': 'primary',
      'item_updated': 'info',
      'config_changed': 'warning',
    };
    return colors[type] || 'default';
  };

  return (
    <>
      <TableRow hover>
        <TableCell>
          <IconButton size="small" onClick={() => setOpen(!open)}>
            {open ? <KeyboardArrowUp /> : <KeyboardArrowDown />}
          </IconButton>
        </TableCell>
        <TableCell>{formatDate(audit.createdAt)}</TableCell>
        <TableCell>{audit.adminUsername}</TableCell>
        <TableCell>
          <Chip label={audit.type} color={getTypeColor(audit.type)} size="small" />
        </TableCell>
        <TableCell>{audit.target?.username || audit.target?.itemName || '-'}</TableCell>
        <TableCell>
          <Chip
            label={audit.status}
            color={audit.status === 'success' ? 'success' : 'error'}
            size="small"
          />
        </TableCell>
      </TableRow>
      <TableRow>
        <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={6}>
          <Collapse in={open} timeout="auto" unmountOnExit>
            <Box sx={{ margin: 2, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
              <Typography variant="subtitle2" gutterBottom>
                Audit Details:
              </Typography>
              <Typography variant="body2" sx={{ mb: 1 }}>
                <strong>Target:</strong> {JSON.stringify(audit.target)}
              </Typography>
              <Typography variant="body2" component="pre" sx={{ fontFamily: 'monospace', fontSize: 12 }}>
                {JSON.stringify(audit.data, null, 2)}
              </Typography>
            </Box>
          </Collapse>
        </TableCell>
      </TableRow>
    </>
  );
};

export const AuditLogsPage = () => {
  const [logs, setLogs] = useState<any[]>([]);
  const [typeFilter, setTypeFilter] = useState('all');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);

  useEffect(() => {
    setLogs(mockAuditLogs);
  }, []);

  const filteredLogs = logs.filter((log) =>
    typeFilter === 'all' ? true : log.type === typeFilter
  );

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Audit Logs
      </Typography>
      <Typography variant="body2" color="text.secondary" gutterBottom sx={{ mb: 3 }}>
        Logs hành động của admin
      </Typography>

      {/* Filters */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <FormControl size="small" sx={{ minWidth: 200 }}>
            <InputLabel>Loại hành động</InputLabel>
            <Select
              value={typeFilter}
              label="Loại hành động"
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <MenuItem value="all">Tất cả</MenuItem>
              <MenuItem value="ban">Ban User</MenuItem>
              <MenuItem value="unban">Unban User</MenuItem>
              <MenuItem value="item_created">Item Created</MenuItem>
              <MenuItem value="item_updated">Item Updated</MenuItem>
            </Select>
          </FormControl>
          <TextField
            label="Từ ngày"
            type="date"
            size="small"
            InputLabelProps={{ shrink: true }}
            sx={{ minWidth: 180 }}
          />
          <TextField
            label="Đến ngày"
            type="date"
            size="small"
            InputLabelProps={{ shrink: true }}
            sx={{ minWidth: 180 }}
          />
        </Box>
      </Paper>

      {/* Logs Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell width={50} />
              <TableCell>Timestamp</TableCell>
              <TableCell>Admin</TableCell>
              <TableCell>Action Type</TableCell>
              <TableCell>Target</TableCell>
              <TableCell>Status</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredLogs.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center">
                  Không có logs
                </TableCell>
              </TableRow>
            ) : (
              filteredLogs
                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                .map((audit) => <AuditRow key={audit.auditId} audit={audit} />)
            )}
          </TableBody>
        </Table>
        <TablePagination
          rowsPerPageOptions={[10, 20, 50]}
          component="div"
          count={filteredLogs.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={(_, newPage) => setPage(newPage)}
          onRowsPerPageChange={(e) => {
            setRowsPerPage(parseInt(e.target.value, 10));
            setPage(0);
          }}
        />
      </TableContainer>
    </Box>
  );
};


