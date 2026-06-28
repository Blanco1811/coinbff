'use client';

import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  CardMedia,
  Typography,
  Grid,
  Switch,
  FormControlLabel,
  Chip,
  LinearProgress,
  Avatar,
  IconButton,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  Tooltip,
  CircularProgress,
  Pagination,
  TextField,
  InputAdornment,
  Select,
  MenuItem,
  FormControl,
  InputLabel
} from '@mui/material';
import type { SelectChangeEvent } from '@mui/material/Select';
import {
  TrendingUp,
  CalendarToday,
  Person,
  Visibility,
  Edit,
  DeleteOutline,
  Campaign,
  Search,
  FilterList
} from '@mui/icons-material';
import { useRouter } from 'next/navigation';

interface Campaign {
  id: string;
  name: string;
  shortDescription: string;
  financialGoal: number;
  mainImage: string;
  startDate: string;
  endDate: string;
  promotedToHome: boolean;
  totalRaised: number;
  progressPercentage: number;
  donationCount: number;
  creator: {
    firstName: string;
    lastName: string;
    email: string;
  };
}

const CampaignsManagement: React.FC = () => {
  const router = useRouter();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [filteredCampaigns, setFilteredCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [promotingId, setPromotingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean;
    campaignId: string;
    campaignName: string;
    currentStatus: boolean;
  } | null>(null);
  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean;
    campaignId: string;
    campaignName: string;
  } | null>(null);

  // Pagination and filtering state
  const [page, setPage] = useState(1);
  const [itemsPerPage] = useState(6);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'promoted' | 'not-promoted' | 'expired'>('all');

  useEffect(() => {
    fetchCampaigns();
  }, []);

  // Filter campaigns based on search term and status filter
  useEffect(() => {
    let filtered = campaigns;

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(campaign =>
        campaign.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        campaign.shortDescription.toLowerCase().includes(searchTerm.toLowerCase()) ||
        `${campaign.creator.firstName} ${campaign.creator.lastName}`.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply status filter
    switch (statusFilter) {
      case 'promoted':
        filtered = filtered.filter(campaign => campaign.promotedToHome);
        break;
      case 'not-promoted':
        filtered = filtered.filter(campaign => !campaign.promotedToHome);
        break;
      case 'expired':
        filtered = filtered.filter(campaign => isExpired(campaign.endDate));
        break;
      default:
        // 'all' - no additional filtering
        break;
    }

    setFilteredCampaigns(filtered);
    setPage(1); // Reset to first page when filters change
  }, [campaigns, searchTerm, statusFilter]);

  const fetchCampaigns = async () => {
    try {
      setLoading(true);
      const adminPassword = sessionStorage.getItem('adminPassword');
      
      if (!adminPassword) {
        setError('Admin authentication required');
        return;
      }

      const response = await fetch('/api/admin/campaigns', {
        headers: {
          'X-Admin-Password': adminPassword
        }
      });

      if (!response.ok) {
        const errorData = await response.text();
        console.error('API Error:', response.status, errorData);
        throw new Error(`Failed to fetch campaigns: ${response.status} ${errorData}`);
      }

      const data = await response.json();
      console.log('Campaigns data received:', data);
      setCampaigns(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handlePromotionToggle = async (campaignId: string, currentStatus: boolean) => {
    const adminPassword = sessionStorage.getItem('adminPassword');
    if (!adminPassword) return;

    setPromotingId(campaignId);
    try {
      const response = await fetch(`/api/campaigns/${campaignId}/promote`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-Admin-Password': adminPassword
        },
        body: JSON.stringify({ promotedToHome: !currentStatus })
      });

      if (!response.ok) {
        const errorData = await response.text();
        console.error('Promotion API Error:', response.status, errorData);
        throw new Error(`Failed to update promotion status: ${response.status} - ${errorData}`);
      }

      // Update local state
      setCampaigns(prev => prev.map(campaign => 
        campaign.id === campaignId 
          ? { ...campaign, promotedToHome: !currentStatus }
          : campaign
      ));
      
      setConfirmDialog(null);
    } catch (error) {
      console.error('Error updating promotion status:', error);
      setError('Failed to update promotion status. Please try again.');
    } finally {
      setPromotingId(null);
    }
  };

  const handleDeleteCampaign = async (campaignId: string) => {
    const adminPassword = sessionStorage.getItem('adminPassword');
    if (!adminPassword) {
      setError('Admin authentication required');
      return;
    }

    setDeletingId(campaignId);
    try {
      const response = await fetch(`/api/campaigns/${campaignId}`, {
        method: 'DELETE',
        headers: {
          'X-Admin-Password': adminPassword
        }
      });

      if (!response.ok) {
        const errorData = await response.text();
        console.error('Delete campaign error:', response.status, errorData);
        throw new Error(`Failed to delete campaign: ${response.status} - ${errorData}`);
      }

      setCampaigns(prev => prev.filter(campaign => campaign.id !== campaignId));
      setDeleteDialog(null);
    } catch (deleteError) {
      console.error('Error deleting campaign:', deleteError);
      setError('Failed to delete campaign. Please try again.');
    } finally {
      setDeletingId(null);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const isExpired = (endDate: string) => {
    return new Date(endDate) < new Date();
  };

  const getProgressColor = (percentage: number) => {
    if (percentage >= 100) return 'success';
    if (percentage >= 75) return 'info';
    if (percentage >= 50) return 'warning';
    return 'error';
  };

  // Pagination calculations
  const totalPages = Math.ceil(filteredCampaigns.length / itemsPerPage);
  const startIndex = (page - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedCampaigns = filteredCampaigns.slice(startIndex, endIndex);

  const handlePageChange = (event: React.ChangeEvent<unknown>, value: number) => {
    setPage(value);
  };

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
  };

  const handleStatusFilterChange = (event: SelectChangeEvent) => {
    setStatusFilter(event.target.value as 'all' | 'promoted' | 'not-promoted' | 'expired');
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress size={50} />
        <Typography variant="h6" sx={{ ml: 2 }}>Loading campaigns...</Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Box p={3}>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
        <Button variant="contained" onClick={fetchCampaigns}>
          Retry
        </Button>
      </Box>
    );
  }

  return (
    <Box p={3}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h4" gutterBottom>
            Campaign Management
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Manage campaign visibility and promotion on the home page
          </Typography>
        </Box>
        <Box display="flex" gap={1}>
          <Chip 
            icon={<TrendingUp />} 
            label={`${campaigns.filter(c => c.promotedToHome).length} Featured`}
            color="success"
            variant="outlined"
          />
          <Chip 
            icon={<Campaign />} 
            label={`${campaigns.length} Total`}
            color="primary"
            variant="outlined"
          />
        </Box>
      </Box>

      {/* Search and Filter Controls */}
      <Box display="flex" gap={2} mb={3} flexWrap="wrap">
        <TextField
          placeholder="Search campaigns, creators..."
          value={searchTerm}
          onChange={handleSearchChange}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search />
              </InputAdornment>
            ),
          }}
          sx={{ minWidth: 300, flexGrow: 1 }}
        />
        
        <FormControl sx={{ minWidth: 200 }}>
          <InputLabel>Filter by Status</InputLabel>
          <Select
            value={statusFilter}
            label="Filter by Status"
            onChange={handleStatusFilterChange}
            startAdornment={<FilterList sx={{ mr: 1 }} />}
          >
            <MenuItem value="all">All Campaigns</MenuItem>
            <MenuItem value="promoted">Featured Only</MenuItem>
            <MenuItem value="not-promoted">Not Featured</MenuItem>
            <MenuItem value="expired">Expired</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {/* Results Summary */}
      <Box mb={2}>
        <Typography variant="body2" color="text.secondary">
          Showing {startIndex + 1}-{Math.min(endIndex, filteredCampaigns.length)} of {filteredCampaigns.length} campaigns
          {searchTerm && ` matching "${searchTerm}"`}
          {statusFilter !== 'all' && ` (${statusFilter.replace('-', ' ')})`}
        </Typography>
      </Box>

      {filteredCampaigns.length === 0 ? (
        <Box textAlign="center" py={8}>
          <Campaign sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" color="text.secondary" gutterBottom>
            {campaigns.length === 0 ? 'No campaigns found' : 'No campaigns match your search'}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {campaigns.length === 0 
              ? 'Campaigns will appear here once they are created by users.'
              : 'Try adjusting your search terms or filters.'
            }
          </Typography>
        </Box>
      ) : (
        <>
          <Grid container spacing={3}>
            {paginatedCampaigns.map((campaign) => (
            <Grid item xs={12} sm={6} md={4} key={campaign.id}>
              <Card 
                sx={{ 
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  border: campaign.promotedToHome ? '2px solid #4caf50' : '1px solid #e0e0e0',
                  position: 'relative'
                }}
              >
                {campaign.promotedToHome && (
                  <Chip
                    icon={<TrendingUp />}
                    label="FEATURED"
                    color="success"
                    size="small"
                    sx={{
                      position: 'absolute',
                      top: 8,
                      right: 8,
                      zIndex: 1,
                      fontWeight: 'bold'
                    }}
                  />
                )}

                <CardMedia
                  component="img"
                  height="200"
                  image={campaign.mainImage || '/placeholder-campaign.svg'}
                  alt={campaign.name}
                  onError={(e: React.SyntheticEvent<HTMLImageElement>) => {
                    if (e.currentTarget.src !== '/placeholder-campaign.svg') {
                      e.currentTarget.src = '/placeholder-campaign.svg';
                    }
                  }}
                  sx={{
                    objectFit: 'cover',
                    objectPosition: 'center',
                    width: '100%',
                    height: '200px',
                    backgroundColor: '#f5f5f5'
                  }}
                />

                <CardContent sx={{ flexGrow: 1 }}>
                  <Typography variant="h6" gutterBottom noWrap>
                    {campaign.name}
                  </Typography>
                  
                  <Typography 
                    variant="body2" 
                    color="text.secondary" 
                    sx={{ 
                      mb: 2,
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden'
                    }}
                  >
                    {campaign.shortDescription}
                  </Typography>

                  <Box display="flex" alignItems="center" mb={1}>
                    <Avatar sx={{ width: 32, height: 32, mr: 1, bgcolor: 'primary.main' }}>
                      <Person fontSize="small" />
                    </Avatar>
                    <Box>
                      <Typography variant="body2" fontWeight={500}>
                        {campaign.creator.firstName} {campaign.creator.lastName}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {campaign.creator.email}
                      </Typography>
                    </Box>
                  </Box>

                  <Box mb={2}>
                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                      <Typography variant="body2" fontWeight={500}>
                        {formatCurrency(campaign.totalRaised)} raised
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {campaign.progressPercentage.toFixed(0)}%
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={Math.min(campaign.progressPercentage, 100)}
                      color={getProgressColor(campaign.progressPercentage)}
                      sx={{ height: 6, borderRadius: 3 }}
                    />
                    <Typography variant="caption" color="text.secondary" mt={0.5}>
                      Goal: {formatCurrency(campaign.financialGoal)} - {campaign.donationCount} donors
                    </Typography>
                  </Box>

                  <Box display="flex" alignItems="center" gap={1} mb={2}>
                    <CalendarToday fontSize="small" color="action" />
                    <Typography variant="caption" color="text.secondary">
                      Ends {formatDate(campaign.endDate)}
                    </Typography>
                    {isExpired(campaign.endDate) && (
                      <Chip label="EXPIRED" size="small" color="error" />
                    )}
                  </Box>

                  <Box display="flex" justifyContent="space-between" alignItems="center">
                    <FormControlLabel
                      control={
                        <Switch
                          checked={campaign.promotedToHome}
                          onChange={() => setConfirmDialog({
                            open: true,
                            campaignId: campaign.id,
                            campaignName: campaign.name,
                            currentStatus: campaign.promotedToHome
                          })}
                          disabled={promotingId === campaign.id}
                          color="success"
                        />
                      }
                      label={
                        <Typography variant="body2" fontWeight={500}>
                          {campaign.promotedToHome ? 'Featured' : 'Promote'}
                        </Typography>
                      }
                    />

                    <Box display="flex" gap={0.5}>
                      <Tooltip title="Edit Campaign">
                        <IconButton
                          size="small"
                          onClick={() => router.push(`/admin/campaigns/edit/${campaign.id}`)}
                          color="primary"
                        >
                          <Edit />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="View Campaign">
                        <IconButton
                          size="small"
                          onClick={() => router.push(`/campaign/${encodeURIComponent(campaign.name.toLowerCase().replace(/\s+/g, '-'))}`)}
                        >
                          <Visibility />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete Campaign">
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => setDeleteDialog({
                            open: true,
                            campaignId: campaign.id,
                            campaignName: campaign.name
                          })}
                          disabled={deletingId === campaign.id}
                        >
                          {deletingId === campaign.id ? <CircularProgress size={18} /> : <DeleteOutline />}
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
          </Grid>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <Box display="flex" justifyContent="center" alignItems="center" mt={4} gap={2}>
              <Typography variant="body2" color="text.secondary">
                Page {page} of {totalPages}
              </Typography>
              <Pagination
                count={totalPages}
                page={page}
                onChange={handlePageChange}
                color="primary"
                size="large"
                showFirstButton
                showLastButton
                siblingCount={1}
                boundaryCount={1}
              />
            </Box>
          )}
        </>
      )}

      {/* Confirmation Dialog */}
      <Dialog
        open={confirmDialog?.open || false}
        onClose={() => setConfirmDialog(null)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          {confirmDialog?.currentStatus ? 'Remove from Featured' : 'Promote to Featured'}
        </DialogTitle>
        <DialogContent>
          <Typography>
            {confirmDialog?.currentStatus 
              ? `Remove "${confirmDialog?.campaignName}" from the featured campaigns on the home page?`
              : `Promote "${confirmDialog?.campaignName}" to be featured on the home page?`
            }
          </Typography>
          {!confirmDialog?.currentStatus && (
            <Alert severity="info" sx={{ mt: 2 }}>
              Featured campaigns appear in a special section on the home page and get more visibility to potential donors.
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmDialog(null)}>
            Cancel
          </Button>
          <Button
            onClick={() => confirmDialog && handlePromotionToggle(confirmDialog.campaignId, confirmDialog.currentStatus)}
            variant="contained"
            color={confirmDialog?.currentStatus ? 'error' : 'success'}
            disabled={promotingId !== null}
          >
            {promotingId === confirmDialog?.campaignId ? (
              <CircularProgress size={20} />
            ) : (
              confirmDialog?.currentStatus ? 'Remove' : 'Promote'
            )}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialog?.open || false}
        onClose={() => setDeleteDialog(null)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          Delete Campaign
        </DialogTitle>
        <DialogContent>
          <Typography>
            {`Are you sure you want to delete "${deleteDialog?.campaignName}"?`}
          </Typography>
          <Alert severity="warning" sx={{ mt: 2 }}>
            This action cannot be undone. All donations and related campaign data will be permanently deleted.
          </Alert>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog(null)} disabled={deletingId !== null}>
            Cancel
          </Button>
          <Button
            onClick={() => deleteDialog && handleDeleteCampaign(deleteDialog.campaignId)}
            variant="contained"
            color="error"
            disabled={deletingId !== null}
          >
            {deletingId === deleteDialog?.campaignId ? <CircularProgress size={20} /> : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default CampaignsManagement;

