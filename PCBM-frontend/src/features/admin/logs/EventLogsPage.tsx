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
import { mockEventLogs } from '@/shared/api/mock/logs.mock';
import { formatDate } from '@/shared/utils/formatters';

const EventRow = ({ event }: { event: any }) => {
  const [open, setOpen] = useState(false);

  const getTypeColor = (type: string) => {
    const colors: Record<string, any> = {
      'craft-shop': 'primary',
      'market': 'secondary',
      'merchant': 'success',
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
        <TableCell>{formatDate(event.createdAt)}</TableCell>
        <TableCell>{event.username}</TableCell>
        <TableCell>
          <Chip label={event.type} color={getTypeColor(event.type)} size="small" />
        </TableCell>
        <TableCell>{event.action}</TableCell>
        <TableCell>
          <Chip
            label={event.status}
            color={event.status === 'success' ? 'success' : 'error'}
            size="small"
          />
        </TableCell>
        <TableCell>{event.ip}</TableCell>
      </TableRow>
      <TableRow>
        <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={7}>
          <Collapse in={open} timeout="auto" unmountOnExit>
            <Box sx={{ margin: 2, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
              <Typography variant="subtitle2" gutterBottom>
                Event Details:
              </Typography>
              <Typography variant="body2" component="pre" sx={{ fontFamily: 'monospace', fontSize: 12 }}>
                {JSON.stringify(event.data, null, 2)}
              </Typography>
            </Box>
          </Collapse>
        </TableCell>
      </TableRow>
    </>
  );
};

export const EventLogsPage = () => {
  const [logs, setLogs] = useState<any[]>([]);
  const [typeFilter, setTypeFilter] = useState('all');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);

  useEffect(() => {
    setLogs(mockEventLogs);
  }, []);

  const filteredLogs = logs.filter((log) =>
    typeFilter === 'all' ? true : log.type === typeFilter
  );

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Event Logs
      </Typography>
      <Typography variant="body2" color="text.secondary" gutterBottom sx={{ mb: 3 }}>
        Logs hoạt động của người chơi
      </Typography>

      {/* Filters */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <FormControl size="small" sx={{ minWidth: 200 }}>
            <InputLabel>Loại sự kiện</InputLabel>
            <Select
              value={typeFilter}
              label="Loại sự kiện"
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <MenuItem value="all">Tất cả</MenuItem>
              <MenuItem value="craft-shop">Craft Shop</MenuItem>
              <MenuItem value="market">Market</MenuItem>
              <MenuItem value="merchant">Merchant</MenuItem>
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
              <TableCell>User</TableCell>
              <TableCell>Type</TableCell>
              <TableCell>Action</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>IP</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredLogs.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  Không có logs
                </TableCell>
              </TableRow>
            ) : (
              filteredLogs
                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                .map((event) => <EventRow key={event.eventId} event={event} />)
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


