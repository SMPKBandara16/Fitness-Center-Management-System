import React, { useState, useEffect } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions, TextField, Button, Box, Typography,
  IconButton, useTheme, CircularProgress, FormHelperText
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
  photo: null, // Will store base64 string
};

const AddSessionModal = ({ open, onClose, onAdded }) => {
  const theme = useTheme();
  const [formData, setFormData] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [imagePreview, setImagePreview] = useState(null); // For displaying preview
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(''); // Separate state for submission errors

  // Reset form when modal closes or opens
  useEffect(() => {
    if (open) {
      setFormData(initialForm);
      setErrors({});
      setImagePreview(null);
      setIsSubmitting(false);
      setSubmitError('');
    }
  }, [open]);

  const validateForm = () => {
    const newErrors = {};
    if (!formData.sessionName.trim()) newErrors.sessionName = 'Session name is required';
    else if (formData.sessionName.length < 3) newErrors.sessionName = 'Session name must be at least 3 characters';

    if (!formData.description.trim()) newErrors.description = 'Description is required';
    else if (formData.description.length < 10) newErrors.description = 'Description must be at least 10 characters';

    if (!formData.date) newErrors.date = 'Date is required';
    else {
      const selectedDate = new Date(formData.date);
      const today = new Date();
      today.setHours(0, 0, 0, 0); // Compare dates only
      if (selectedDate < today) newErrors.date = 'Date must be today or in the future';
    }

    if (!formData.startingTime) newErrors.startingTime = 'Starting time is required';
    if (!formData.endingTime) newErrors.endingTime = 'Ending time is required';
    // Optional: Add validation for ending time > starting time if needed

    if (!formData.location.trim()) newErrors.location = 'Location is required';
    if (!formData.photo) newErrors.photo = 'Photo is required'; // Check if base64 string is present

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear specific error when user types
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
    // Clear general submit error on any input change
    if (submitError) setSubmitError('');
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Basic validation (can be enhanced)
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        setErrors(prev => ({ ...prev, photo: 'Photo size should be less than 5MB' }));
        setFormData(prev => ({ ...prev, photo: null })); // Clear photo data
        setImagePreview(null);
        return;
      }
      if (!file.type.startsWith('image/')) {
        setErrors(prev => ({ ...prev, photo: 'Please upload an image file' }));
        setFormData(prev => ({ ...prev, photo: null })); // Clear photo data
        setImagePreview(null);
        return;
      }

      // Read file as base64 data URL (like the original component)
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, photo: reader.result })); // Store base64 string
        setImagePreview(reader.result); // Use base64 for preview
        setErrors(prev => ({ ...prev, photo: '' })); // Clear photo error
      };
      reader.onerror = () => {
         setErrors(prev => ({ ...prev, photo: 'Failed to read file' }));
         setFormData(prev => ({ ...prev, photo: null }));
         setImagePreview(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleClose = () => {
    // Reset logic is now handled by useEffect on 'open'
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError(''); // Clear previous submit errors

    if (!validateForm()) {
        // Optionally set a general message if specific errors are missed
        setSubmitError('Please fix the errors above.');
        return;
    }

    setIsSubmitting(true);

    try {
        // Prepare the data in the format the backend expects (like the original component)
        // Explicitly format the date as the original code did implicitly through new Date()
        const sessionDate = new Date(formData.date);
        sessionDate.setHours(0, 0, 0, 0); // Ensure time part is zeroed if needed by backend

        const sessionData = {
            sessionName: formData.sessionName,
            description: formData.description,
            // Send the date in a format the backend expects.
            // The original sent a Date object which Axios likely stringified to ISO format.
            // Let's explicitly send an ISO string without timezone for date-only.
            // Adjust if your backend specifically needs just 'YYYY-MM-DD' or a full ISO string.
            date: sessionDate.toISOString().split('T')[0], // Send as YYYY-MM-DD string
            // Or if backend expects full ISO: date: sessionDate.toISOString(),
            startingTime: formData.startingTime,
            endingTime: formData.endingTime,
            location: formData.location,
            photo: formData.photo // Send the base64 string
        };

        console.log('Sending session data (JSON):', sessionData); // Debug log

        // Use standard JSON POST request, Axios defaults Content-Type to application/json
        const response = await axios.post('http://localhost:5000/api/sessions', sessionData);

        console.log('Server Response:', response); // Debug log

        if (response.data.success || response.status === 200 || response.status === 201) { // Check for success status/property
            if (onAdded) onAdded(); // Callback to refresh data
            handleClose(); // Close modal on success
        } else {
             // If the backend sends success=false or an unexpected structure
             throw new Error(response.data.message || 'An unexpected response received from the server.');
        }

    } catch (error) {
        console.error('Error adding session:', error);
        let errorMessage = 'Failed to add session. ';
        if (error.response) {
            // Handle backend validation errors or other server errors
            console.error('Error response data:', error.response.data);
             console.error('Error response status:', error.response.status);
            errorMessage += `Server error: ${error.response.status} - ${error.response.data?.message || error.response.data?.error || 'Unknown server error'}`;
             // Optionally map server-side validation errors back to fields if provided
            if (error.response.data?.errors && typeof error.response.data.errors === 'object') {
                 setErrors(prev => ({ ...prev, ...error.response.data.errors }));
            } else if (error.response.data?.errors && Array.isArray(error.response.data.errors)) {
                // Handle array of error messages if backend sends that
                 errorMessage += ` Details: ${error.response.data.errors.join(', ')}`;
            }
        } else if (error.request) {
            errorMessage += 'No response from server. Please check if the server is running and accessible.';
        } else {
            errorMessage += `An unexpected error occurred: ${error.message}`;
        }
        setSubmitError(errorMessage); // Display the error message below the form
    } finally {
        setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm"
      PaperProps={{ sx: { borderRadius: 4, background: theme.palette.background.paper } }}>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 1, borderBottom: `1px solid ${theme.palette.divider}` }}>
        <Typography variant="h6" fontWeight="bold">Add New Session</Typography>
        <IconButton onClick={handleClose} size="large" aria-label="close">
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers sx={{ px: 3, pt: 2 }}> {/* Added pt */}
        {/* Form fields remain largely the same as the broken version */}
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
            InputLabelProps={{ shrink: true }} // Keep label floated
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
            InputLabelProps={{ shrink: true }}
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
            inputProps={{ min: new Date().toISOString().split('T')[0] }} // Set min date
          />
          <Box sx={{ display: 'flex', gap: 2, mt: 1 }}> {/* Added margin top */}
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
               sx={{ mt: 0 }} // Remove default top margin from TextField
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
              sx={{ mt: 0 }} // Remove default top margin from TextField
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
            InputLabelProps={{ shrink: true }}
          />
          <Box sx={{ mt: 2 }}>
             <Typography variant="body2" color="textSecondary" gutterBottom>Session Photo</Typography>
            <Button
              variant="outlined"
              component="label"
              color={errors.photo ? 'error' : 'primary'}
              sx={{ borderRadius: 2 }}
              fullWidth // Make button full width for better mobile view
            >
              {imagePreview ? 'Change Photo' : 'Choose Photo'}
              <input
                type="file"
                hidden
                accept="image/*" // Only accept image files
                onChange={handleImageChange}
              />
            </Button>
             {/* Display specific photo error message */}
            {errors.photo && (
              <FormHelperText error sx={{ mt: 1 }}>{errors.photo}</FormHelperText>
            )}
            {/* Display image preview */}
            {imagePreview && (
              <Box mt={2} textAlign="center"> {/* Center preview */}
                <img src={imagePreview} alt="Preview" style={{ maxWidth: '100%', maxHeight: '200px', borderRadius: 6, border: `1px solid ${theme.palette.divider}` }} />
              </Box>
            )}
          </Box>

         {/* Display general submission error message */}
          {submitError && (
            <Box mt={2} sx={{
              background: theme.palette.error.lighter || '#ffebee', // Lighter red background
              color: theme.palette.error.dark,
              p: 1.5,
              borderRadius: 2,
              border: `1px solid ${theme.palette.error.main}`
            }}>
              <Typography variant="body2">{submitError}</Typography>
            </Box>
          )}
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2, pt: 2, borderTop: `1px solid ${theme.palette.divider}` }}>
        <Button onClick={handleClose} color="secondary" variant="outlined" sx={{ borderRadius: 2 }}>
          Cancel
        </Button>
        <Button
          onClick={handleSubmit} // Trigger submit via onClick, form submission is handled
          type="button" // Set type to button to prevent default form submit interference
          variant="contained"
          color="primary"
          sx={{ borderRadius: 2, minWidth: 120 }}
          disabled={isSubmitting}
        >
          {isSubmitting ? <CircularProgress size={24} color="inherit" /> : 'Add Session'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AddSessionModal;