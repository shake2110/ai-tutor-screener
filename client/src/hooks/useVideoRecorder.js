/**
 * useVideoRecorder Hook
 * Handles video recording during interview using MediaRecorder API
 */

import { useState, useRef, useCallback } from 'react';

export const useVideoRecorder = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [videoBlob, setVideoBlob] = useState(null);
  const [error, setError] = useState(null);

  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const timerIntervalRef = useRef(null);
  const videoElementRef = useRef(null);

  /**
   * Initialize camera access and start recording
   */
  const startRecording = useCallback(async () => {
    try {
      setError(null);

      // Request access to camera and microphone
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: true,
      });

      streamRef.current = stream;

      // Display live video in video element
      if (videoElementRef.current) {
        videoElementRef.current.srcObject = stream;
      }

      // Create MediaRecorder
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'video/webm;codecs=vp9',
        videoBitsPerSecond: 2500000, // 2.5 Mbps
      });

      // Reset chunks
      chunksRef.current = [];

      // Store data chunks
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      // Handle recording stop
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'video/webm' });
        setVideoBlob(blob);
        console.log('Video recorded:', {
          size: blob.size,
          type: blob.type,
          duration: recordingTime,
        });
      };

      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start();
      setIsRecording(true);

      // Start timer
      setRecordingTime(0);
      timerIntervalRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);

      console.log('✓ Recording started');
    } catch (err) {
      const errorMessage = err.name === 'NotAllowedError'
        ? 'Camera/microphone access denied. Please allow permissions.'
        : `Failed to access camera: ${err.message}`;
      
      setError(errorMessage);
      console.error('Recording start error:', err);
    }
  }, [recordingTime]);

  /**
   * Stop recording
   */
  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      
      // Stop all tracks
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }

      // Clear timer
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }

      setIsRecording(false);
      console.log('✓ Recording stopped');
    }
  }, [isRecording]);

  /**
   * Upload video to backend
   */
  const uploadVideo = useCallback(
    async (candidateName, mobile) => {
      if (!videoBlob) {
        setError('No video to upload');
        return null;
      }

      try {
        const formData = new FormData();
        formData.append('video', videoBlob, 'interview_video.webm');
        formData.append('candidateName', candidateName);
        formData.append('mobile', mobile);

        console.log('🔄 Uploading video...');

        const response = await fetch('/api/upload-video', {
          method: 'POST',
          body: formData,
        });

        if (!response.ok) {
          throw new Error(`Upload failed: ${response.statusText}`);
        }

        const data = await response.json();
        console.log('✓ Video uploaded successfully:', data);

        return data.videoPath;
      } catch (err) {
        const errorMessage = `Failed to upload video: ${err.message}`;
        setError(errorMessage);
        console.error('Upload error:', err);
        return null;
      }
    },
    [videoBlob]
  );

  /**
   * Format recording time as MM:SS
   */
  const formattedTime = useCallback(() => {
    const minutes = Math.floor(recordingTime / 60);
    const seconds = recordingTime % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }, [recordingTime]);

  /**
   * Reset video recorder
   */
  const reset = useCallback(() => {
    setVideoBlob(null);
    setRecordingTime(0);
    setError(null);
    chunksRef.current = [];
  }, []);

  return {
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
  };
};

export default useVideoRecorder;
