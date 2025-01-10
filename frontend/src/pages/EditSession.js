// EditSessionModal.js
import React, { useState, useEffect } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions, TextField, Button,
  Box, Typography, IconButton, useTheme, CircularProgress
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import axios from 'axios';

const initialForm = {
  sessionName: '',
  description: '',
  date: '',
  startingTime: '',
  endingTime: '',
  location: '',
  photo: null, // file object
};

const EditSessionModal = ({ open, onClose, sessionId, onUpdated }) => {
  const theme = useTheme();
  const [formData, setFormData] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [imagePreview, setImagePreview] = useState(null);
  const [fileName, setFileName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  // Fetch session data on open
  useEffect(() => {
    if (open && sessionId) {
      const fetchSession = async () => {
        setLoading(true);
        setErrors({});
        try {
          const response = await axios.get(`http://localhost:5000/api/sessions/${sessionId}`);
          if (response.data.success) {
            const session = response.data.data;
            setFormData({
              sessionName: session.sessionName || '',
              description: session.description || '',
              date: session.date ? new Date(session.date).toISOString().split('T')[0] : '',
              startingTime: session.startingTime || '',
              endingTime: session.endingTime || '',
              location: session.location || '',
              photo: null,
            });
            setImagePreview(session.photo || null);
            setFileName('');
          } else {
            setErrors({ submit: response.data.message || 'Failed to fetch session details' });
          }
        } catch (error) {
          setErrors({ submit: error.response?.data?.message || error.message || 'Error fetching session details.' });
        } finally {
          setLoading(false);
        }
      };
      fetchSession();
    }
  }, [open, sessionId]);

  const validateForm = () => {
    const newErrors = {};
    if (!formData.sessionName.trim()) newErrors.sessionName = 'Session name is required';
    if (!formData.description.trim()) newErrors.description = 'Description is required';
    if (!formData.date) newErrors.date = 'Date is required';
    if (!formData.startingTime) newErrors.startingTime = 'Starting time is required';
    if (!formData.endingTime) newErrors.endingTime = 'Ending time is required';
    if (!formData.location.trim()) newErrors.location = 'Location is required';
    // Photo is optional for edit, but you can require if needed
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 1 * 1024 * 1024) {
        setErrors(prev => ({ ...prev, photo: 'Photo size should be less than 1MB' }));
        return;
      }
      if (!file.type.startsWith('image/')) {
        setErrors(prev => ({ ...prev, photo: 'Please upload an image file' }));
        return;
      }
      setFormData(prev => ({ ...prev, photo: file }));
      setFileName(file.name);
      setImagePreview(URL.createObjectURL(file));
      setErrors(prev => ({ ...prev, photo: '' }));
    }
  };

  const handleClose = () => {
    setFormData(initialForm);
    setErrors({});
    setImagePreview(null);
    setFileName('');
    setIsSubmitting(false);
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setIsSubmitting(true);
    setErrors(prev => ({ ...prev, submit: '' }));
    try {
      const formDataToSend = new FormData();
      formDataToSend.append('sessionName', formData.sessionName);
      formDataToSend.append('description', formData.description);
      formDataToSend.append('date', formData.date);
      formDataToSend.append('startingTime', formData.startingTime);
      formDataToSend.append('endingTime', formData.endingTime);
      formDataToSend.append('location', formData.location);
      if (formData.photo) {
        formDataToSend.append('photo', formData.photo);
      }
      // Use multipart/form-data for file upload
      const response = await axios.put(
        `http://localhost:5000/api/sessions/${sessionId}`,
        formDataToSend,
        {
          headers: { 'Content-Type': 'multipart/form-data', 'Accept': 'application/json' },
        }
      );
      if (response.data.success) {
        if (onUpdated) onUpdated();
        handleClose();
      } else {
        setErrors({ submit: response.data.message || 'Failed to update session' });
      }
    } catch (error) {
      let errorMessage = 'Failed to update session. ';
      if (error.response) errorMessage += `Server error: ${error.response.status} - ${error.response.data?.message || 'Unknown error'}`;
      else if (error.request) errorMessage += 'No response from server. Please check if the server is running.';
      else errorMessage += error.message;
      setErrors(prev => ({ ...prev, submit: errorMessage }));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm"
      PaperProps={{ sx: { borderRadius: 4, background: theme.palette.background.paper } }}>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 1 }}>
        <Typography variant="h6" fontWeight="bold">Edit Session</Typography>
        <IconButton onClick={handleClose} size="large" aria-label="close">
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers sx={{ px: 3 }}>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress />
          </Box>
        ) : (
          <Box component="form" onSubmit={handleSubmit} noValidate sx={{ mt: 1 }}>
            <TextField
              margin="normal"
              label="Session Name"
              name="sessionName"
              value={formData.sessionName}
              onChange={handleInputChange}
              error={!!errors.sessionName}
              helperText={errors.sessionName}
              fullWidth
              required
            />
            <TextField
              margin="normal"
              label="Description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              error={!!errors.description}
              helperText={errors.description}
              fullWidth
              required
              multiline
              minRows={3}
            />
            <TextField
              margin="normal"
              label="Date"
              name="date"
              type="date"
              value={formData.date}
              onChange={handleInputChange}
              error={!!errors.date}
              helperText={errors.date}
              fullWidth
              required
              InputLabelProps={{ shrink: true }}
            />
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                margin="normal"
                label="Starting Time"
                name="startingTime"
                type="time"
                value={formData.startingTime}
                onChange={handleInputChange}
                error={!!errors.startingTime}
                helperText={errors.startingTime}
                fullWidth
                required
                InputLabelProps={{ shrink: true }}
              />
              <TextField
                margin="normal"
                label="Ending Time"
                name="endingTime"
                type="time"
                value={formData.endingTime}
                onChange={handleInputChange}
                error={!!errors.endingTime}
                helperText={errors.endingTime}
                fullWidth
                required
                InputLabelProps={{ shrink: true }}
              />
            </Box>
            <TextField
              margin="normal"
              label="Location"
              name="location"
              value={formData.location}
              onChange={handleInputChange}
              error={!!errors.location}
              helperText={errors.location}
              fullWidth
              required
            />
            <Box sx={{ mt: 2 }}>
              <Button
                variant="outlined"
                component="label"
                color={errors.photo ? 'error' : 'primary'}
                sx={{ borderRadius: 2 }}
              >
                Choose Photo
                <input
                  type="file"
                  hidden
                  accept="image/*"
                  onChange={handleImageChange}
                />
              </Button>
              {fileName && (
                <Typography variant="body2" sx={{ ml: 2, display: 'inline', color: theme.palette.text.secondary }}>
                  {fileName}
                </Typography>
              )}
              {errors.photo && (
                <Typography variant="caption" color="error" display="block">{errors.photo}</Typography>
              )}
              {imagePreview && (
                <Box mt={2}>
                  <img src={imagePreview} alt="Preview" style={{ maxWidth: 120, borderRadius: 6 }} />
                </Box>
              )}
            </Box>
            {errors.submit && (
              <Box mt={2} sx={{
                background: theme.palette.error.light,
                color: theme.palette.error.dark,
                p: 1.5,
                borderRadius: 2,
                border: `1px solid ${theme.palette.error.main}`
              }}>
                <Typography variant="body2">{errors.submit}</Typography>
              </Box>
            )}
          </Box>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={handleClose} color="secondary" variant="outlined" sx={{ borderRadius: 2 }}>
          Cancel
        </Button>
        <Button
          onClick={handleSubmit}
          type="submit"
          variant="contained"
          color="primary"
          sx={{ borderRadius: 2, minWidth: 120 }}
          disabled={isSubmitting || loading}
        >
          {isSubmitting ? <CircularProgress size={22} color="inherit" /> : 'Update Session'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default EditSessionModal;
