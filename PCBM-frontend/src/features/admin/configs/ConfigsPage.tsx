import { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Tabs,
  Tab,
  Button,
  TextField,
  Alert,
} from '@mui/material';
import { Save, Refresh } from '@mui/icons-material';
import toast from 'react-hot-toast';

// Mock configs
const mockConfigs = {
  craft_shop: {
    item_groups: [
      {
        id: 'group_001',
        name: 'Nón Huế',
        cost: 5000,
        duration_seconds: 3600,
        drop_rates: { common: 0.7, rare: 0.25, epic: 0.05 },
      },
      {
        id: 'group_002',
        name: 'Gốm Bát Tràng',
        cost: 8000,
        duration_seconds: 7200,
        drop_rates: { common: 0.6, rare: 0.3, epic: 0.1 },
      },
    ],
  },
  market: {
    tax_rate: 0.1,
    min_price: 100,
    max_price: 1000000,
    listing_duration_hours: 168,
  },
  merchant: {
    trade_cooldown_minutes: 60,
    max_items_per_trade: 5,
  },
  leveling: {
    exp_per_level: 1000,
    exp_multiplier: 1.5,
    max_level: 100,
    rewards_per_level: { coin: 5000 },
  },
};

export const ConfigsPage = () => {
  const [tab, setTab] = useState(0);
  const [configs, setConfigs] = useState(mockConfigs);
  const [editMode, setEditMode] = useState(false);

  const configKeys = Object.keys(configs);
  const currentKey = configKeys[tab];
  const currentConfig = configs[currentKey as keyof typeof configs];

  const handleSave = () => {
    toast.success('Đã lưu cấu hình!');
    setEditMode(false);
  };

  const handleReset = () => {
    setConfigs(mockConfigs);
    toast.success('Đã reset về cấu hình mặc định');
    setEditMode(false);
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" gutterBottom>
            System Configs
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Cấu hình hệ thống và game mechanics
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          {editMode ? (
            <>
              <Button
                variant="outlined"
                startIcon={<Refresh />}
                onClick={handleReset}
              >
                Reset
              </Button>
              <Button
                variant="contained"
                startIcon={<Save />}
                onClick={handleSave}
              >
                Save Changes
              </Button>
            </>
          ) : (
            <Button
              variant="contained"
              onClick={() => setEditMode(true)}
            >
              Edit Config
            </Button>
          )}
        </Box>
      </Box>

      {editMode && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          <strong>Warning:</strong> Thay đổi cấu hình có thể ảnh hưởng đến game balance. Hãy cẩn thận!
        </Alert>
      )}

      {/* Config Tabs */}
      <Paper sx={{ mb: 3 }}>
        <Tabs value={tab} onChange={(_, newValue) => setTab(newValue)}>
          <Tab label="Craft Shop" />
          <Tab label="Market" />
          <Tab label="Merchant" />
          <Tab label="Leveling" />
        </Tabs>
      </Paper>

      {/* Config Content */}
      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          {currentKey.toUpperCase()} Configuration
        </Typography>
        
        <Box sx={{ mt: 3 }}>
          {editMode ? (
            <TextField
              multiline
              rows={20}
              fullWidth
              value={JSON.stringify(currentConfig, null, 2)}
              onChange={(e) => {
                try {
                  const newConfig = JSON.parse(e.target.value);
                  setConfigs({
                    ...configs,
                    [currentKey]: newConfig,
                  });
                } catch (error) {
                  // Invalid JSON, ignore
                }
              }}
              sx={{
                fontFamily: 'monospace',
                fontSize: 13,
              }}
            />
          ) : (
            <Paper sx={{ p: 2, bgcolor: 'grey.900', color: 'grey.100' }}>
              <Typography
                component="pre"
                sx={{
                  fontFamily: 'monospace',
                  fontSize: 13,
                  margin: 0,
                  overflow: 'auto',
                }}
              >
                {JSON.stringify(currentConfig, null, 2)}
              </Typography>
            </Paper>
          )}
        </Box>

        {/* Config Description */}
        <Box sx={{ mt: 3, p: 2, bgcolor: 'info.light', borderRadius: 1 }}>
          <Typography variant="subtitle2" gutterBottom>
            Description:
          </Typography>
          <Typography variant="body2">
            {currentKey === 'craft_shop' && 'Cấu hình các item groups, giá, thời gian, và tỉ lệ drop.'}
            {currentKey === 'market' && 'Cấu hình thuế, giá min/max, và thời gian listing.'}
            {currentKey === 'merchant' && 'Cấu hình cooldown và giới hạn trade.'}
            {currentKey === 'leveling' && 'Cấu hình EXP, level cap, và rewards.'}
          </Typography>
        </Box>
      </Paper>
    </Box>
  );
};


