import { useState } from 'react'
import axios from 'axios'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import heroImg from './assets/hero.png'
import './App.css'
import { Container, Typography, Box, TextField, FormControl, InputLabel, Select, MenuItem, Button, CircularProgress } from '@mui/material'

function App() {
  const [emailContent, setEmailContent] = useState('')
  const [emailTone, setEmailTone] = useState('')
  const [generatedReply, setGeneratedReply] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async () => {
    setLoading(true)
    setError('')
    try {
      const response = await axios.post("http://localhost:8080/api/email/generate", {
        emailContent,
        emailTone
      })
      setGeneratedReply(typeof response.data === 'string' ? response.data : JSON.stringify(response.data))
    } catch (error) {
      setError('Failed to generate email reply. Please try again');
      console.error(error)
    } finally {
      setLoading(false)
    }

  }

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography variant="h3" component="h1" gutterBottom>
        Email Reply Generator
      </Typography>
      <Box sx={{ mx: 3 }}>
        <TextField
          fullWidth
          multiline
          rows={6}
          variant='outlined'
          label="Original Email Content"
          value={emailContent || ''}
          onChange={(e) => setEmailContent(e.target.value)}
          sx={{ mb: 2 }}
        ></TextField>

        <FormControl fullWidth>
          <InputLabel fullWidth>Tone</InputLabel>
          <Select
            value={emailTone || ''}
            label="Tone (Optional)"
            onChange={(e) => setEmailTone(e.target.value)}
          >
            <MenuItem value="">None</MenuItem>
            <MenuItem value="casual">Casual</MenuItem>
            <MenuItem value="professional">Professional</MenuItem>
            <MenuItem value="friendly">Friendly</MenuItem>
          </Select>
        </FormControl>

        <Button
          variant='contained'
          onClick={handleSubmit}
          disabled={!emailContent || loading}
          fullWidth
        >
          {loading ? <CircularProgress size={24} /> : 'Generate Reply'}
        </Button>
      </Box>

      {error && <Typography color='error' sx={{ mb: 2 }}>
        {error}
      </Typography>}

      {generatedReply && (
        <Box sx={{ mt: 3 }}>
          <Typography variant='h6' gutterBottom>
            Generated Reply:
          </Typography>
          <TextField
            fullWidth
            multiline
            rows={6}
            variant='outlined'
            value={generatedReply || ''}
            InputProps={{
              readOnly: true,
            }}
          />
          <Button
            variant='outlined'
            onClick={() => { navigator.clipboard.writeText(generatedReply); }}
            sx={{ mt: 2 }}
          >
            Copy to clipboard
          </Button>
        </Box>
      )}
    </Container>
  )
}

export default App
