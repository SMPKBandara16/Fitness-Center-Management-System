import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  Box,
  Typography,
  Button,
  IconButton,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Tooltip,
  TextField,
  Drawer,
  useMediaQuery,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import { useTheme } from '@mui/material/styles';
import Notification from '../components/Notification';
import SideBar from '../components/AdminSideBar';
import NavBar from '../components/AdminNavBar';
import BG from '../Assests/BG2.jpg';
import AddSessionModal from './AddSession';
import EditSessionModal from './EditSession'; // adjust path as needed


function ViewSessions() {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState({ message: '', type: '' });
  const [search, setSearch] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
const [openAddSession, setOpenAddSession] = useState(false);


const [openEditSession, setOpenEditSession] = useState(false);
const [selectedSessionId, setSelectedSessionId] = useState(null);


  useEffect(() => {
    fetchSessions();
    // eslint-disable-next-line
  }, []);

  const fetchSessions = async () => {
    try {
      setLoading(true);
      const response = await axios.get('http://localhost:5000/api/sessions');
      if (response.data.success) {
        setSessions(response.data.data);
      } else {
        throw new Error(response.data.message || 'Failed to fetch sessions');
      }
    } catch (error) {
      setNotification({
        message:
          error.response?.data?.message ||
          error.message ||
          'Error fetching sessions. Please try again later.',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this session?')) {
      try {
        const response = await axios.delete(`http://localhost:5000/api/sessions/${id}`);
        if (response.data.success) {
          setNotification({
            message: 'Session deleted successfully',
            type: 'success',
          });
          fetchSessions();
        } else {
          throw new Error(response.data.message || 'Failed to delete session');
        }
      } catch (error) {
        setNotification({
          message:
            error.response?.data?.message ||
            error.message ||
            'Error deleting session. Please try again later.',
          type: 'error',
        });
      }
    }
  };

  const handleEdit = (id) => {
    setSelectedSessionId(id);
    setOpenEditSession(true);
  };
  

  const handleAddSession = () => {
    navigate('/admin/add-session');
  };

  const handleGoBack = () => {
    navigate('/admin/appointments');
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const handleDownload = () => {
    try {
      const filteredSessions = sessions.filter(
        (session) =>
          session.sessionName.toLowerCase().includes(search.toLowerCase()) ||
          session.description.toLowerCase().includes(search.toLowerCase()) ||
          session.location.toLowerCase().includes(search.toLowerCase())
      );

      const printDiv = document.createElement('div');
      printDiv.id = 'printSection';
      printDiv.style.padding = '40px';
      printDiv.style.fontFamily = 'Arial, sans-serif';
      printDiv.style.backgroundColor = '#ffffff';

      // Header
      const header = document.createElement('div');
      header.style.display = 'flex';
      header.style.alignItems = 'center';
      header.style.marginBottom = '30px';
      header.style.borderBottom = '2px solid #224562';
      header.style.paddingBottom = '20px';

      const logoText = document.createElement('div');
      logoText.style.fontSize = '24px';
      logoText.style.fontWeight = 'bold';
      logoText.style.color = '#224562';
      logoText.textContent = 'Max Fitness Club';
      header.appendChild(logoText);

      const titleDiv = document.createElement('div');
      titleDiv.style.marginLeft = 'auto';
      titleDiv.style.textAlign = 'right';

      const title = document.createElement('h1');
      title.textContent = 'Sessions Report';
      title.style.fontSize = '28px';
      title.style.color = '#333';
      title.style.margin = '0';
      title.style.fontWeight = '600';

      const date = document.createElement('p');
      date.textContent = `Generated on: ${new Date().toLocaleDateString()}`;
      date.style.color = '#666';
      date.style.margin = '5px 0 0 0';
      date.style.fontSize = '14px';

      titleDiv.appendChild(title);
      titleDiv.appendChild(date);
      header.appendChild(titleDiv);
      printDiv.appendChild(header);

      // Summary
      const summary = document.createElement('div');
      summary.style.marginBottom = '30px';
      summary.style.padding = '15px';
      summary.style.backgroundColor = '#f8f9fa';
      summary.style.borderRadius = '8px';

      const summaryText = document.createElement('p');
      summaryText.innerHTML = `<strong>Total Sessions:</strong> ${filteredSessions.length}`;
      summaryText.style.margin = '0';
      summaryText.style.color = '#495057';
      summary.appendChild(summaryText);
      printDiv.appendChild(summary);

      // Table
      const table = document.createElement('table');
      table.style.width = '100%';
      table.style.borderCollapse = 'collapse';
      table.style.marginBottom = '20px';
      table.style.boxShadow = '0 0 20px rgba(0, 0, 0, 0.1)';
      table.style.borderRadius = '8px';
      table.style.overflow = 'hidden';

      const thead = document.createElement('thead');
      thead.innerHTML = `
        <tr style="background: linear-gradient(90deg, #224562 0%, #2e5c7a 100%); color: white;">
          <th style="padding: 15px; text-align: left; border: none;">Session Name</th>
          <th style="padding: 15px; text-align: left; border: none;">Description</th>
          <th style="padding: 15px; text-align: left; border: none;">Date</th>
          <th style="padding: 15px; text-align: left; border: none;">Time</th>
          <th style="padding: 15px; text-align: left; border: none;">Location</th>
        </tr>
      `;
      table.appendChild(thead);

      const tbody = document.createElement('tbody');
      filteredSessions.forEach((session, index) => {
        const tr = document.createElement('tr');
        tr.style.backgroundColor = index % 2 === 0 ? '#ffffff' : '#f8f9fa';
        tr.innerHTML = `
          <td style="padding: 15px; border: none; border-bottom: 1px solid #dee2e6;">${session.sessionName}</td>
          <td style="padding: 15px; border: none; border-bottom: 1px solid #dee2e6;">${
            session.description.length > 100
              ? session.description.substring(0, 100) + '...'
              : session.description
          }</td>
          <td style="padding: 15px; border: none; border-bottom: 1px solid #dee2e6;">${formatDate(
            session.date
          )}</td>
          <td style="padding: 15px; border: none; border-bottom: 1px solid #dee2e6;">${
            session.startingTime
          } - ${session.endingTime}</td>
          <td style="padding: 15px; border: none; border-bottom: 1px solid #dee2e6;">${
            session.location
          }</td>
        `;
        tbody.appendChild(tr);
      });
      table.appendChild(tbody);
      printDiv.appendChild(table);

      // Footer
      const footer = document.createElement('div');
      footer.style.marginTop = '30px';
      footer.style.paddingTop = '20px';
      footer.style.borderTop = '1px solid #dee2e6';
      footer.style.textAlign = 'center';
      footer.style.color = '#6c757d';
      footer.style.fontSize = '12px';
      footer.innerHTML = `
        <p>© ${new Date().getFullYear()} Max Fitness Club. All rights reserved.</p>
        <p>This is a computer-generated document.</p>
      `;
      printDiv.appendChild(footer);

      document.body.appendChild(printDiv);
      window.print();
      document.body.removeChild(printDiv);

      setNotification({
        message: 'Print dialog opened successfully. Select "Save as PDF" to download.',
        type: 'success',
      });
    } catch (error) {
      setNotification({
        message: 'Error generating print view. Please try again.',
        type: 'error',
      });
    }
  };

  // Filtered sessions
  const filteredSessions = sessions.filter(
    (session) =>
      session.sessionName.toLowerCase().includes(search.toLowerCase()) ||
      session.location.toLowerCase().includes(search.toLowerCase())
  );

  // Sidebar content for Drawer (mobile)
  const SidebarContent = <SideBar />;

  return (
    <Box
      sx={{
        minHeight: '100vh',
        minWidth: '100vw',
        m: 0,
        p: 0,
        display: 'flex',
        flexDirection: 'row',
        backgroundImage: `url(${BG})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        overflow: 'hidden',
      }}
    >
      {/* Sidebar: Drawer for mobile, fixed for desktop */}
      {isMobile ? (
        <>
          <IconButton
            onClick={() => setDrawerOpen(true)}
            sx={{
              position: 'absolute',
              top: 18,
              left: 18,
              zIndex: 1301,
              bgcolor: 'rgba(34,69,98,0.92)',
              color: '#fff',
              boxShadow: 2,
              '&:hover': { bgcolor: 'rgba(34,69,98,1)' },
            }}
          >
            <MenuIcon fontSize="large" />
          </IconButton>
          <Drawer
            anchor="left"
            open={drawerOpen}
            onClose={() => setDrawerOpen(false)}
            PaperProps={{
              sx: {
                backgroundImage: `url(${BG})`,
                backgroundColor: 'rgba(1, 21, 37, 0.92)',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                color: '#fff',
              },
            }}
          >
            {SidebarContent}
          </Drawer>
        </>
      ) : (
        <Box sx={{ minWidth: 250, maxWidth: 320, height: '100vh', position: 'sticky', top: 0 }}>
          {SidebarContent}
        </Box>
      )}

      {/* Main Content */}
      <Box
        sx={{
          flex: 1,
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          justifyContent: 'flex-start',
          px: { xs: 1, sm: 6 },
          py: 4,
        }}
      >
        {/* Navbar */}
        <Box sx={{ width: '100%', mb: 3 }}>
          <NavBar />
        </Box>

        {/* Header and Actions */}
        <Box
          sx={{
            width: '100%',
            maxWidth: '100%',
            bgcolor: 'rgba(255,255,255,0.7)',
            borderRadius: 5,
            boxShadow: 10,
            p: { xs: 2, sm: 4 },
            mb: 4,
          }}
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              justifyContent: 'space-between',
              alignItems: { xs: 'flex-start', sm: 'center' },
              mb: 2,
            }}
          >
            <Typography variant="h4" fontWeight="bold" mb={{ xs: 2, sm: 0 }}>
              Manage Sessions
            </Typography>
            <Box sx={{ display: 'flex', gap: 2 }}>
                            <Button
                              variant="contained"
                              color="success"
                              onClick={() => setOpenAddSession(true)}
              
                              sx={{
                                fontWeight: 'bold',
                                borderRadius: 2,
                                boxShadow: '0 2px 8px 0 rgba(34,69,98,0.09)',
                              }}
                            >
                              Add Session
                            </Button>
                            <AddSessionModal
                open={openAddSession}
                onClose={() => setOpenAddSession(false)}
                onAdded={fetchSessions}
              />
              <Button
                variant="outlined"
                color="primary"
                onClick={handleGoBack}
                sx={{
                  fontWeight: 'bold',
                  borderRadius: 2,
                  boxShadow: '0 2px 8px 0 rgba(34,69,98,0.09)',
                }}
              >
                Go Back
              </Button>
            </Box>
          </Box>

          {/* Search */}
          <TextField
            variant="outlined"
            placeholder="Search sessions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{
              mb: 2,
              width: '100%',
              maxWidth: 400,
              background: '#f8fafc',
              borderRadius: 2,
              boxShadow: '0 1px 4px 0 rgba(34,69,98,0.05)',
            }}
            size="small"
          />

          {/* Notification */}
          {notification.message && (
            <Notification
              message={notification.message}
              type={notification.type}
              onClose={() => setNotification({ message: '', type: '' })}
            />
          )}

          {/* Table */}
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <CircularProgress />
            </Box>
          ) : filteredSessions.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 6 }}>
              <Typography variant="h6" color="text.secondary">
                No sessions found.
              </Typography>
            </Box>
          ) : (
            <Box>
              <Button
                variant="contained"
                color="secondary"
                sx={{
                  mb: 2,
                  fontWeight: 'bold',
                  borderRadius: 2,
                  boxShadow: '0 2px 8px 0 rgba(34,69,98,0.09)',
                }}
                onClick={handleDownload}
              >
                Download Sessions
              </Button>
              <TableContainer
                component={Paper}
                elevation={0}
                sx={{
                  borderRadius: 4,
                  boxShadow: 5,
                  background: 'rgba(245,248,255,0.80)',
                  mb: 2,
                }}
              >
                <Table
                  sx={{
                    minWidth: 100,
                    '& th': {
                      background: 'linear-gradient(90deg, #224562 0%, #2e5c7a 100%)',
                      color: '#fff',
                      fontWeight: 'bold',
                      fontSize: 17,
                      borderBottom: '2px solid #e3e8ee',
                    },
                    '& td': {
                      fontSize: 16,
                      borderBottom: '1px solid #e3e8ee',
                    },
                    '& tr:hover td': {
                      background: 'rgba(34,69,98,0.06)',
                    },
                  }}
                  stickyHeader
                >
                  <TableHead>
                    <TableRow>
                      <TableCell>Session Name</TableCell>
                      <TableCell>Description</TableCell>
                      <TableCell>Date</TableCell>
                      <TableCell>Time</TableCell>
                      <TableCell>Location</TableCell>
                      <TableCell>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredSessions.map((session) => (
                      <TableRow key={session._id} hover>
                        <TableCell>{session.sessionName}</TableCell>
                        <TableCell>
                          {session.description.length > 100
                            ? session.description.substring(0, 100) + '...'
                            : session.description}
                        </TableCell>
                        <TableCell>{formatDate(session.date)}</TableCell>
                        <TableCell>
                          {session.startingTime} - {session.endingTime}
                        </TableCell>
                        <TableCell>{session.location}</TableCell>
                        <TableCell>
                          <Box sx={{ display: 'flex', gap: 1 }}>
                            <Tooltip title="Edit">
                              <Button
                                size="small"
                                variant="contained"
                                color="primary"
                                sx={{ borderRadius: 2, fontWeight: 'bold' }}
                                onClick={() => handleEdit(session._id)}
                              >
                                Edit
                              </Button>
                              <EditSessionModal
  open={openEditSession}
  sessionId={selectedSessionId}
  onClose={() => setOpenEditSession(false)}
  onUpdated={fetchSessions}
/>

                            </Tooltip>
                            <Tooltip title="Delete">
                              <Button
                                size="small"
                                variant="outlined"
                                color="error"
                                sx={{ borderRadius: 2, fontWeight: 'bold' }}
                                onClick={() => handleDelete(session._id)}
                              >
                                Delete
                              </Button>
                            </Tooltip>
                          </Box>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          )}
        </Box>
      </Box>
    </Box>
  );
}

export default ViewSessions;
