import React, { useRef, useEffect, useState } from 'react';
import * as tf from '@tensorflow/tfjs';
import * as cocoSsd from '@tensorflow-models/coco-ssd';
import { Play, Pause } from 'lucide-react';
import CentroidTracker from '../utils/tracker';

const TARGET_CLASSES = ['car', 'person', 'bicycle', 'motorcycle', 'truck', 'bus'];

const VideoAnalyzer = ({ videoUrl, onCountsUpdate, onVideoEnd }) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [model, setModel] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const animationRef = useRef(null);
  const trackerRef = useRef(new CentroidTracker());

  // Load the COCO-SSD model
  useEffect(() => {
    const loadModel = async () => {
      try {
        await tf.ready();
        const loadedModel = await cocoSsd.load({ base: 'lite_mobilenet_v2' });
        setModel(loadedModel);
        setIsLoading(false);
      } catch (error) {
        console.error('Failed to load model', error);
      }
    };
    loadModel();
  }, []);

  const detectFrame = async () => {
    if (!videoRef.current || !canvasRef.current || !model || videoRef.current.paused || videoRef.current.ended) {
      return;
    }

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    // Ensure canvas internal dimensions match video intrinsic dimensions
    if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
    }

    try {
      // Detect objects
      const predictions = await model.detect(video);
      
      // Clear previous drawings
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Prepare rects for the tracker
      const validRects = [];
      
      // Helper to calculate intersection over min area (IoM)
      const getIoM = (box1, box2) => {
        const [x1, y1, w1, h1] = box1;
        const [x2, y2, w2, h2] = box2;
        const xOverlap = Math.max(0, Math.min(x1 + w1, x2 + w2) - Math.max(x1, x2));
        const yOverlap = Math.max(0, Math.min(y1 + h1, y2 + h2) - Math.max(y1, y2));
        const intersectionArea = xOverlap * yOverlap;
        const minArea = Math.min(w1 * h1, w2 * h2);
        return intersectionArea / minArea;
      };

      // Gather all bike bounding boxes first (use lower threshold to avoid missing bikes)
      const bikeBoxes = [];
      predictions.forEach(p => {
        if ((p.class === 'bicycle' || p.class === 'motorcycle') && p.score > 0.3) {
          bikeBoxes.push(p.bbox);
        }
      });
      
      // Draw predictions and count
      predictions.forEach(prediction => {
        // Bikes get a lower threshold to ensure bikers aren't missed.
        // Trucks and buses also get a lower threshold because they are often harder to confidently detect.
        let threshold = 0.5;
        if (prediction.class === 'bicycle' || prediction.class === 'motorcycle') threshold = 0.3;
        if (prediction.class === 'truck' || prediction.class === 'bus') threshold = 0.35;
        
        // Only consider target classes and confidence > threshold
        if (TARGET_CLASSES.includes(prediction.class) && prediction.score > threshold) {
          
          let mappedClass = prediction.class;
          
          // Ignore the actual bike bounding boxes since we only want to track the person
          if (mappedClass === 'bicycle' || mappedClass === 'motorcycle') {
            return;
          }
          
          // Map bus to truck to improve truck tracking
          if (mappedClass === 'bus') {
            mappedClass = 'truck';
          }

          const [x, y, width, height] = prediction.bbox;
          
          // If this is a person, check if they overlap significantly with any bike
          if (mappedClass === 'person') {
            let isBiker = false;
            for (let bBox of bikeBoxes) {
              if (getIoM(prediction.bbox, bBox) > 0.1) {
                isBiker = true;
                break;
              }
            }
            // If they are riding a bike, label them as a biker
            if (isBiker) {
              mappedClass = 'biker';
            }
          }

          validRects.push({ bbox: [x, y, width, height], class: mappedClass });
          
          // Determine color based on class
          let color = '#3b82f6'; // default blue
          if (mappedClass === 'person') color = '#10b981'; // green
          if (mappedClass === 'biker') color = '#f59e0b'; // orange
          if (mappedClass === 'truck') color = '#8b5cf6'; // purple

          // Draw bounding box
          ctx.strokeStyle = color;
          ctx.lineWidth = 4;
          ctx.strokeRect(x, y, width, height);

          // Draw background for text
          ctx.fillStyle = color;
          const textWidth = ctx.measureText(mappedClass).width;
          const textHeight = parseInt(ctx.font, 10); // base 10
          ctx.fillRect(x, y, textWidth + 80, textHeight + 10);

          // Draw text
          ctx.fillStyle = '#FFFFFF';
          ctx.font = '16px Inter';
          ctx.fillText(
            `${mappedClass} ${Math.round(prediction.score * 100)}%`,
            x + 5,
            y + 16
          );
        }
      });

      // Send cumulative counts to parent
      const cumulativeCounts = trackerRef.current.update(validRects);
      onCountsUpdate({...cumulativeCounts});

      // Loop detection
      animationRef.current = requestAnimationFrame(detectFrame);
    } catch (error) {
      console.error('Detection error:', error);
    }
  };

  const handlePlayPause = () => {
    if (videoRef.current.paused) {
      videoRef.current.play();
      setIsPlaying(true);
      detectFrame();
    } else {
      videoRef.current.pause();
      setIsPlaying(false);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  if (isLoading) {
    return (
      <div className="glass-panel loading-state">
        <div className="spinner"></div>
        <h3>Loading AI Model</h3>
        <p style={{ color: 'var(--text-secondary)' }}>Initializing TensorFlow.js engines...</p>
      </div>
    );
  }

  return (
    <div className="glass-panel" style={{ padding: '1rem' }}>
      <div className="video-analyzer-container">
        <video
          ref={videoRef}
          src={videoUrl}
          className="video-element"
          onPlay={() => {
            setIsPlaying(true);
            detectFrame();
          }}
          onPause={() => setIsPlaying(false)}
          onEnded={() => {
            setIsPlaying(false);
            if (onVideoEnd) onVideoEnd(trackerRef.current.cumulativeCounts);
          }}
          muted
        />
        <canvas ref={canvasRef} className="canvas-overlay" />
        
        <div className="video-controls">
          <button className="control-btn" onClick={handlePlayPause}>
            {isPlaying ? <Pause size={20} /> : <Play size={20} />}
          </button>
        </div>
      </div>
    </div>
  );
};

export default VideoAnalyzer;
