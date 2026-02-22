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
  Tabs,
  Tab,
  Avatar,
} from '@mui/material';
import { EmojiEvents } from '@mui/icons-material';
import { mockLeaderboard } from '@/shared/api/mock/rankings.mock';
import { formatNumber } from '@/shared/utils/formatters';

export const LeaderboardPage = () => {
  const [tab, setTab] = useState(0);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const myUserId = 'user_001'; // From auth

  useEffect(() => {
    setLeaderboard(mockLeaderboard);
  }, []);

  const getRankIcon = (rank: number) => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return rank;
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Bảng Xếp Hạng
      </Typography>

      <Paper sx={{ mb: 3 }}>
        <Tabs value={tab} onChange={(_, newValue) => setTab(newValue)}>
          <Tab label="Xếp hạng theo Level" />
          <Tab label="Xếp hạng theo Tài sản" />
        </Tabs>
      </Paper>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell width={80}>Rank</TableCell>
              <TableCell>Player</TableCell>
              <TableCell align="right">{tab === 0 ? 'Level' : 'Net Worth'}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {leaderboard.map((entry) => {
              const isMe = entry.user.id === myUserId;
              return (
                <TableRow
                  key={entry.rank}
                  hover
                  sx={{
                    bgcolor: isMe ? 'action.selected' : 'inherit',
                  }}
                >
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, fontSize: 20 }}>
                      {getRankIcon(entry.rank)}
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Avatar sx={{ bgcolor: isMe ? 'primary.main' : 'grey.400' }}>
                        {entry.user.username.charAt(0).toUpperCase()}
                      </Avatar>
                      <Typography fontWeight={isMe ? 'bold' : 'normal'}>
                        {entry.user.username}
                        {isMe && ' (You)'}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell align="right">
                    <Typography variant="h6">
                      {tab === 0 ? entry.level : formatNumber(entry.netWorth)}
                    </Typography>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>

      {/* My Position Summary */}
      <Paper sx={{ p: 3, mt: 3, bgcolor: 'primary.light', color: 'primary.contrastText' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <EmojiEvents fontSize="large" />
          <Box>
            <Typography variant="body2">Vị trí của bạn</Typography>
            <Typography variant="h5">
              Hạng #{leaderboard.find((e) => e.user.id === myUserId)?.rank || 'N/A'}
            </Typography>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
};


