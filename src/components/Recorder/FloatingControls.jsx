import React, { useState, useEffect } from 'react';
import { formatDuration } from '../../utils/formatUtils';
import './FloatingControls.css';

const FloatingControls = () => {
  const [isPaused, setIsPaused] = useState(false);
  const [duration, setDuration] = useState(0);
  const [isRecording, setIsRecording] = useState(true);

  useEffect(() => {
    // Listen for messages from parent window
    const handleMessage = (event) => {
      // Security: verify origin if needed
      if (event.data.type === 'RECORDING_STATE') {
        setIsPaused(event.data.isPaused);
        setDuration(event.data.duration);
        setIsRecording(event.data.isRecording);
        
        // Close window if recording stopped
        if (!event.data.isRecording) {
          setTimeout(() => window.close(), 500);
        }
      }
    };

    window.addEventListener('message', handleMessage);
    
    // Notify parent that popup is ready
    if (window.opener) {
      window.opener.postMessage({ type: 'POPUP_READY' }, '*');
    }

    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const handlePause = () => {
    if (window.opener) {
      window.opener.postMessage({ type: 'PAUSE_RECORDING' }, '*');
    }
  };

  const handleResume = () => {
    if (window.opener) {
      window.opener.postMessage({ type: 'RESUME_RECORDING' }, '*');
    }
  };

  const handleStop = () => {
    if (window.opener) {
      window.opener.postMessage({ type: 'STOP_RECORDING' }, '*');
    }
  };

  if (!isRecording) {
    return null;
  }

  return (
    <div className="floating-controls">
      <div className="floating-header">
        <div className="recording-indicator">
          <span className={`recording-dot ${isPaused ? 'paused' : ''}`}></span>
          <span className="recording-text">{isPaused ? 'Paused' : 'Recording'}</span>
        </div>
        <div className="recording-duration">{formatDuration(duration)}</div>
      </div>
      
      <div className="floating-buttons">
        {isPaused ? (
          <button 
            className="control-btn resume-btn" 
            onClick={handleResume}
            title="Resume Recording"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
              <polygon points="5 3 19 12 5 21 5 3" />
            </svg>
          </button>
        ) : (
          <button 
            className="control-btn pause-btn" 
            onClick={handlePause}
            title="Pause Recording"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
              <rect x="6" y="4" width="4" height="16" />
              <rect x="14" y="4" width="4" height="16" />
            </svg>
          </button>
        )}
        
        <button 
          className="control-btn stop-btn" 
          onClick={handleStop}
          title="Stop & Save Recording"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
            <rect x="6" y="6" width="12" height="12" rx="2" />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default FloatingControls;
