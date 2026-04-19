/**
 * VideoRecorderWidget Component
 * Embedded video recording UI for the interview
 */

import React from 'react';
import { useVideoRecorder } from '../hooks/useVideoRecorder';
import './VideoRecorderWidget.css';

function VideoRecorderWidget({ isInterviewActive, candidateData }) {
  const {
    isRecording,
    recordingTime,
    formattedTime,
    videoBlob,
    error,
    videoElementRef,
    startRecording,
    stopRecording,
    uploadVideo,
    reset,
  } = useVideoRecorder();

  const handleStartRecording = async () => {
    await startRecording();
  };

  const handleStopRecording = () => {
    stopRecording();
  };

  const handleUpload = async () => {
    if (candidateData && candidateData.name && candidateData.mobile) {
      const videoPath = await uploadVideo(candidateData.name, candidateData.mobile);
      if (videoPath) {
        console.log('Video uploaded to:', videoPath);
      }
    }
  };

  return (
    <div className="video-recorder-widget">
      {/* Video Display */}
      <div className="video-display-container">
        {isRecording ? (
          <video
            ref={videoElementRef}
            autoPlay
            muted
            className="video-element"
            playsInline
          />
        ) : videoBlob ? (
          <div className="video-preview">
            <div className="preview-icon">✓</div>
            <p>Video recorded successfully</p>
            <p className="preview-size">{(videoBlob.size / (1024 * 1024)).toFixed(2)} MB</p>
          </div>
        ) : (
          <div className="video-placeholder">
            <div className="placeholder-icon">🎥</div>
            <p>Camera will show here when recording</p>
          </div>
        )}
      </div>

      {/* Recording Controls */}
      <div className="recorder-controls">
        {!isRecording && !videoBlob && (
          <button
            className="btn btn-primary recording-btn"
            onClick={handleStartRecording}
            disabled={!isInterviewActive}
            title={isInterviewActive ? 'Start recording interview' : 'Interview not active'}
          >
            <span className="icon">🔴</span> Start Recording
          </button>
        )}

        {isRecording && (
          <>
            <div className="recording-status">
              <span className="recording-indicator"></span>
              <span className="recording-time">{formattedTime()}</span>
            </div>
            <button
              className="btn btn-danger recording-btn"
              onClick={handleStopRecording}
            >
              <span className="icon">⏹️</span> Stop Recording
            </button>
          </>
        )}

        {videoBlob && !isRecording && (
          <button
            className="btn btn-success recording-btn"
            onClick={handleUpload}
            title="Upload recorded video to backend"
          >
            <span className="icon">📤</span> Upload Video
          </button>
        )}
      </div>

      {/* Reset Button */}
      {videoBlob && !isRecording && (
        <button
          className="btn btn-secondary btn-small"
          onClick={reset}
          title="Clear video and start over"
        >
          New Recording
        </button>
      )}

      {/* Error Message */}
      {error && (
        <div className="error-message">
          <span className="icon">⚠️</span>
          <span>{error}</span>
          <button
            className="close-btn"
            onClick={() => { /* Clear error */ }}
          >
            ×
          </button>
        </div>
      )}

      {/* Status Message */}
      {!isRecording && !videoBlob && !error && isInterviewActive && (
        <div className="status-message">
          <span className="icon">ℹ️</span>
          <span>Press "Start Recording" to record your interview responses</span>
        </div>
      )}
    </div>
  );
}

export default VideoRecorderWidget;
