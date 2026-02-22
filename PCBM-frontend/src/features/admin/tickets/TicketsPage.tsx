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
  TextField,
} from '@mui/material';
import { SupportAgent, Send } from '@mui/icons-material';
import toast from 'react-hot-toast';

// Mock data
const mockTickets = [
  {
    ticketId: 'tck_001',
    userId: 'user_002',
    username: 'Player2',
    subject: 'Không nhận được vật phẩm sau khi mua',
    category: 'market',
    status: 'RECEIVED',
    priority: 'NORMAL',
    createdAt: '2026-01-24T03:12:00Z',
    updatedAt: '2026-01-24T03:15:10Z',
    message: 'Tôi đã mua Iron Sword nhưng không nhận được vào inventory',
  },
  {
    ticketId: 'tck_002',
    userId: 'user_003',
    username: 'SuspiciousUser',
    subject: 'Tại sao tôi bị ban?',
    category: 'ban',
    status: 'PROCESSING',
    priority: 'HIGH',
    createdAt: '2026-01-23T15:20:00Z',
    updatedAt: '2026-01-24T08:00:00Z',
    message: 'Tôi không hiểu tại sao tài khoản bị khóa',
  },
  {
    ticketId: 'tck_003',
    userId: 'user_001',
    username: 'TopPlayer',
    subject: 'Đề xuất tính năng mới',
    category: 'suggestion',
    status: 'DONE',
    priority: 'LOW',
    createdAt: '2026-01-22T10:00:00Z',
    updatedAt: '2026-01-23T14:30:00Z',
    message: 'Có thể thêm tính năng trade giữa players không?',
  },
];

export const TicketsPage = () => {
  const [tickets, setTickets] = useState(mockTickets);
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedTicket, setSelectedTicket] = useState<any>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [replyText, setReplyText] = useState('');

  const getStatusColor = (status: string) => {
    const colors: Record<string, any> = {
      RECEIVED: 'info',
      PROCESSING: 'warning',
      DONE: 'success',
    };
    return colors[status] || 'default';
  };

  const getPriorityColor = (priority: string) => {
    const colors: Record<string, any> = {
      LOW: 'default',
      NORMAL: 'info',
      HIGH: 'warning',
      URGENT: 'error',
    };
    return colors[priority] || 'default';
  };

  const filteredTickets = tickets.filter((t) =>
    statusFilter === 'all' ? true : t.status === statusFilter
  );

  const handleViewDetail = (ticket: any) => {
    setSelectedTicket(ticket);
    setDetailOpen(true);
    setReplyText('');
  };

  const handleUpdateStatus = (newStatus: string) => {
    setTickets(tickets.map(t => 
      t.ticketId === selectedTicket.ticketId 
        ? { ...t, status: newStatus, updatedAt: new Date().toISOString() } 
        : t
    ));
    setSelectedTicket({ ...selectedTicket, status: newStatus });
    toast.success(`Đã cập nhật status thành ${newStatus}!`);
  };

  const handleSendReply = () => {
    if (!replyText.trim()) {
      toast.error('Vui lòng nhập nội dung reply!');
      return;
    }
    toast.success('Đã gửi reply!');
    setReplyText('');
    handleUpdateStatus('DONE');
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Support Tickets
      </Typography>
      <Typography variant="body2" color="text.secondary" gutterBottom sx={{ mb: 3 }}>
        Quản lý yêu cầu hỗ trợ từ người chơi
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
            <MenuItem value="RECEIVED">Received</MenuItem>
            <MenuItem value="PROCESSING">Processing</MenuItem>
            <MenuItem value="DONE">Done</MenuItem>
          </Select>
        </FormControl>
      </Paper>

      {/* Tickets Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>User</TableCell>
              <TableCell>Subject</TableCell>
              <TableCell>Category</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Priority</TableCell>
              <TableCell>Created</TableCell>
              <TableCell align="center">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredTickets.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} align="center">
                  Không có tickets
                </TableCell>
              </TableRow>
            ) : (
              filteredTickets.map((ticket) => (
                <TableRow key={ticket.ticketId} hover>
                  <TableCell>{ticket.ticketId}</TableCell>
                  <TableCell>{ticket.username}</TableCell>
                  <TableCell>
                    <Typography variant="body2" noWrap sx={{ maxWidth: 300 }}>
                      {ticket.subject}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip label={ticket.category} variant="outlined" size="small" />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={ticket.status}
                      color={getStatusColor(ticket.status)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={ticket.priority}
                      color={getPriorityColor(ticket.priority)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>{new Date(ticket.createdAt).toLocaleDateString()}</TableCell>
                  <TableCell align="center">
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<SupportAgent />}
                      onClick={() => handleViewDetail(ticket)}
                    >
                      View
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
        <DialogTitle>Ticket Detail</DialogTitle>
        <DialogContent>
          {selectedTicket && (
            <Box sx={{ mt: 2 }}>
              <Box sx={{ mb: 2 }}>
                <Typography variant="caption" color="text.secondary">
                  ID: {selectedTicket.ticketId}
                </Typography>
              </Box>
              
              <Typography variant="h6" gutterBottom>
                {selectedTicket.subject}
              </Typography>
              
              <Box sx={{ my: 2, display: 'flex', gap: 1 }}>
                <Chip label={selectedTicket.username} />
                <Chip label={selectedTicket.category} variant="outlined" />
                <Chip
                  label={selectedTicket.status}
                  color={getStatusColor(selectedTicket.status)}
                />
                <Chip
                  label={selectedTicket.priority}
                  color={getPriorityColor(selectedTicket.priority)}
                />
              </Box>

              <Paper sx={{ p: 2, bgcolor: 'grey.50', my: 2 }}>
                <Typography variant="subtitle2" gutterBottom>
                  Message from user:
                </Typography>
                <Typography variant="body2">
                  {selectedTicket.message}
                </Typography>
              </Paper>

              <Typography variant="caption" color="text.secondary" display="block" gutterBottom>
                Created: {new Date(selectedTicket.createdAt).toLocaleString()}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Updated: {new Date(selectedTicket.updatedAt).toLocaleString()}
              </Typography>

              {/* Update Status */}
              <Box sx={{ mt: 3 }}>
                <FormControl fullWidth size="small" sx={{ mb: 2 }}>
                  <InputLabel>Update Status</InputLabel>
                  <Select
                    value={selectedTicket.status}
                    label="Update Status"
                    onChange={(e) => handleUpdateStatus(e.target.value)}
                  >
                    <MenuItem value="RECEIVED">Received</MenuItem>
                    <MenuItem value="PROCESSING">Processing</MenuItem>
                    <MenuItem value="DONE">Done</MenuItem>
                  </Select>
                </FormControl>
              </Box>

              {/* Reply */}
              <Box sx={{ mt: 3 }}>
                <Typography variant="subtitle2" gutterBottom>
                  Reply to user:
                </Typography>
                <TextField
                  multiline
                  rows={4}
                  fullWidth
                  placeholder="Nhập nội dung reply..."
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                />
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailOpen(false)}>Close</Button>
          <Button
            variant="contained"
            startIcon={<Send />}
            onClick={handleSendReply}
            disabled={!replyText.trim()}
          >
            Send Reply
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};


