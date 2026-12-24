

"use client";

import React, { useCallback, useEffect, useRef, useState, useMemo } from "react";
import * as faceapi from "face-api.js";
import "./FacePunch.css";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useAuth } from "../../context/AuthProvider.client";

const COOLDOWN_PERIOD = 10000;

const FacePunch = () => {
  const { user } = useAuth();

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const lastToastRef = useRef({ message: "", time: 0 });

  const [isVideoReady, setIsVideoReady] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [lastPunchTime, setLastPunchTime] = useState(0);
  const [cooldownRemaining, setCooldownRemaining] = useState(0);
  const [employeeInfo, setEmployeeInfo] = useState(null);
  const [faceMatcher, setFaceMatcher] = useState(null);
  const [recentCheckIns, setRecentCheckIns] = useState([]);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [showSuccess, setShowSuccess] = useState(false);
  const [dailyQuote, setDailyQuote] = useState(
    "Better People Build a Brighter Future"
  );

  const API_KEY = process.env.NEXT_PUBLIC_API_KEY;
  const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

  // ---------- Prevent double toast ----------
  const showToast = useCallback((type, message, options = {}) => {
    const now = Date.now();
    if (
      lastToastRef.current.message === message &&
      now - lastToastRef.current.time < 3500
    ) {
      return;
    }
    lastToastRef.current = { message, time: now };

    toast.dismiss(); // clear any existing toast first

    if (type === "success") toast.success(message, options);
    else if (type === "error") toast.error(message, options);
    else if (type === "warn") toast.warn(message, options);
    else toast(message, options);
  }, []);

  function normalizeDescriptor(desc) {
    if (!desc) return null;
    if (desc instanceof Float32Array) return desc;
    if (typeof desc === "string") return new Float32Array(JSON.parse(desc));
    if (Array.isArray(desc)) return new Float32Array(desc);
    if (typeof desc === "object") return new Float32Array(Object.values(desc));
    return null;
  }

  const dashboardData = useMemo(
    () =>
      typeof window !== "undefined"
        ? JSON.parse(localStorage.getItem("dashboardData") || "{}")
        : {},
    []
  );

  const headers = useMemo(
    () => ({
      "x-api-key": API_KEY ?? "",
      "x-employee-id": dashboardData.employeeId || user?.employeeId || "",
      "x-org-id": dashboardData.orgId || user?.orgId || "",
    }),
    [API_KEY, dashboardData, user]
  );

  const loadTodayPunches = useCallback(async () => {
    try {
      const res = await axios.get(`${BACKEND_URL}/face-punch/today`, {
        headers,
        withCredentials: true,
      });

      setRecentCheckIns(
        (res.data.punches || []).map((punch) => ({
          id: punch.punch_id,
          name: punch.employee_name || punch.employee_id,
          photo: punch.photo_url || null,
          status: punch.punch_status,
          punchInTime: punch.punchin_time,
          punchOutTime: punch.punchout_time,
        }))
      );
    } catch (error) {
      console.error("Failed to load today's face punches", error);
      showToast("error", "Failed to load today's punch list");
    }
  }, [BACKEND_URL, headers, showToast]);

  useEffect(() => {
    if (user) loadTodayPunches();
  }, [user, loadTodayPunches]);

  const loginLocation = useMemo(() => {
    const loc =
      user?.location ||
      user?.raw?.location ||
      dashboardData.location ||
      "";
    const pin =
      user?.pincode ||
      user?.raw?.pincode ||
      dashboardData.pincode ||
      "";
    return {
      location: String(loc || "").trim(),
      pincode: String(pin || "").trim(),
    };
  }, [user, dashboardData]);

  // Live clock
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Daily quote
  useEffect(() => {
    const loadQuote = async () => {
      try {
        const res = await fetch("/quotes.json");
        const quotes = await res.json();
        if (!Array.isArray(quotes) || quotes.length === 0) return;
        const today = new Date();
        const dayOfYear = Math.floor(
          (today - new Date(today.getFullYear(), 0, 0)) / 1000 / 60 / 60 / 24
        );
        setDailyQuote(quotes[dayOfYear % quotes.length]);
      } catch (err) {
        console.error("Failed to load quotes", err);
      }
    };
    loadQuote();
  }, []);

  /* ---------------- Load Models + Camera ---------------- */
  useEffect(() => {
    if (!user) return;

    const loadModels = async () => {
      const MODEL_URL = "/models";
      try {
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
          faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
        ]);
        startVideo();
      } catch {
        showToast("error", "Model loading failed");
      }
    };

    const startVideo = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 640, height: 480 },
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          setIsVideoReady(true);
        }
      } catch {
        showToast("error", "Unable to access webcam.");
      }
    };

    loadModels();

    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      if (videoRef.current) videoRef.current.srcObject = null;
    };
  }, [user]);

  const processEmployeeDescriptors = (emp) => {
    const d128 = [];
    const d512 = [];
    emp.descriptors.forEach((d) => {
      const n = normalizeDescriptor(d);
      if (!n) return;
      if (n.length === 128) d128.push(n);
      if (n.length === 512) d512.push(n);
    });
    return { d128, d512 };
  };

  /* ---------------- LOAD FACE DATA ---------------- */
  useEffect(() => {
    if (!user) return;

    const loadFaceData = async () => {
      try {
        const res = await axios.get(`${BACKEND_URL}/face-punch/face-data`, {
          headers,
          withCredentials: true,
        });

        const desc128 = [];
        const desc512 = [];

        res.data.faces.forEach((emp) => {
          const { d128, d512 } = processEmployeeDescriptors(emp);
          if (d128.length)
            desc128.push(
              new faceapi.LabeledFaceDescriptors(emp.employee_id, d128)
            );
          if (d512.length)
            desc512.push(
              new faceapi.LabeledFaceDescriptors(emp.employee_id, d512)
            );
        });

        setFaceMatcher({
          matcher128: desc128.length
            ? new faceapi.FaceMatcher(desc128, 0.45)
            : null,
          matcher512: desc512.length
            ? new faceapi.FaceMatcher(desc512, 0.45)
            : null,
        });
      } catch {
        showToast("error", "Failed to load face data");
      }
    };

    loadFaceData();
  }, [user]);

  const performDetection = async () => {
    const detections = await faceapi
      .detectAllFaces(
        videoRef.current,
        new faceapi.TinyFaceDetectorOptions()
      )
      .withFaceLandmarks()
      .withFaceDescriptors();

    if (canvasRef.current && videoRef.current) {
      const canvas = canvasRef.current;
      const displaySize = {
        width: videoRef.current.videoWidth,
        height: videoRef.current.videoHeight,
      };
      faceapi.matchDimensions(canvas, displaySize);
      const resized = faceapi.resizeResults(detections, displaySize);
      const ctx = canvas.getContext("2d");
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      faceapi.draw.drawDetections(canvas, resized);
    }

    return detections;
  };

  const validateDetection = (detection) => {
    const score = detection.detection.score;
    const box = detection.detection.box;
    const faceArea = box.width * box.height;
    const frameArea =
      videoRef.current.videoWidth * videoRef.current.videoHeight;
    const faceCoverage = faceArea / frameArea;

    if (score < 0.85) {
      showToast("warn", "Face not clear. Please face the camera properly.", {
        autoClose: 2000,
      });
      return false;
    }
    if (faceCoverage < 0.06) {
      showToast("warn", "Come closer to the camera.", { autoClose: 2000 });
      return false;
    }
    return true;
  };

  const findMatch = (detection) => {
    let match = null;
    if (detection.descriptor.length === 128 && faceMatcher?.matcher128) {
      match = faceMatcher.matcher128.findBestMatch(detection.descriptor);
    }
    if (detection.descriptor.length === 512 && faceMatcher?.matcher512) {
      match = faceMatcher.matcher512.findBestMatch(detection.descriptor);
    }
    if (!match || match.label === "unknown") {
      showToast("warn", "Face not recognized", { autoClose: 2000 });
      return null;
    }
    return match;
  };

  const handlePunch = async (match, detection) => {
    await punch({
      descriptor: detection.descriptor,
      employeeId: match.label,
    });
    setLastPunchTime(Date.now());
    setCooldownRemaining(COOLDOWN_PERIOD / 1000);
  };

  /* ---------------- Detection Loop ---------------- */
  useEffect(() => {
    if (!isVideoReady) return;

    const intervalId = setInterval(async () => {
      const now = Date.now();
      if (isProcessing) return;

      if (now - lastPunchTime < COOLDOWN_PERIOD) {
        setCooldownRemaining(
          Math.ceil((COOLDOWN_PERIOD - (now - lastPunchTime)) / 1000)
        );
        return;
      }

      if (!videoRef.current || !faceMatcher) return;

      try {
        setIsProcessing(true);
        const detections = await performDetection();

        if (detections.length === 1) {
          const detection = detections[0];
          if (!validateDetection(detection)) return;
          const match = findMatch(detection);
          if (!match) return;
          await handlePunch(match, detection);
        } else if (detections.length > 1) {
          showToast(
            "warn",
            "Multiple faces detected. Only one person should be visible.",
            { autoClose: 2000 }
          );
        }
      } finally {
        setIsProcessing(false);
      }
    }, 1000);

    return () => clearInterval(intervalId);
  }, [isVideoReady, isProcessing, lastPunchTime, faceMatcher]);

  /* ---------------- Punch API ---------------- */
  const punch = async ({ descriptor, employeeId }) => {
    try {
      const punchLocation =
        loginLocation.location || loginLocation.pincode || "Office HQ";

      const res = await axios.post(
        `${BACKEND_URL}/face-punch`,
        {
          descriptor: Array.from(descriptor),
          employeeId,
          device: "Desktop",
          location: punchLocation,
        },
        { withCredentials: true, headers }
      );

      const name = res.data.employee_name || "Employee";
      const status = res.data.message.toLowerCase().includes("out")
        ? "punched out"
        : "punched in";

      setEmployeeInfo({ id: res.data.employee_id, name });
      setShowSuccess(true);

      await loadTodayPunches();

      setTimeout(() => setShowSuccess(false), 4000);

      window.speechSynthesis.speak(
        new SpeechSynthesisUtterance(`${name} ${status}`)
      );
      showToast("success", res.data.message);
    } catch {
      showToast("error", "Punch failed");
    }
  };

  const timeStr = currentTime.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
  const dateStr = currentTime.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  return (
    <div className="face-punch-ui">
      {/* LEFT PANEL */}
      <div className="panel left-panel">
        <div className="logo-area">
          <img
            className="brand-logo"
            src="/images/sukalpa_logo.png"
            alt="Sukalpatech Solutions"
          />
        </div>

        <div className="time-block">
          <div className="big-time">{timeStr}</div>
          <div className="date">{dateStr}</div>
        </div>

        <div className="slogan">{dailyQuote}</div>
      </div>

      {/* CENTER PANEL */}
      <div className="panel center-panel">
        <div className="camera-container">
          <video ref={videoRef} autoPlay muted playsInline />
          <canvas ref={canvasRef} className="overlay-canvas" />

          <div className="face-guide">
            <span className="corner tl"></span>
            <span className="corner tr"></span>
            <span className="corner bl"></span>
            <span className="corner br"></span>
          </div>

          {/* {showSuccess && employeeInfo && (
            <div className="success-overlay">
              <div className="success-check">✓</div>
              <div className="success-title">Check-in Successful</div>
              <div className="success-name">{employeeInfo.name}</div>
              <div className="success-time">
                {timeStr} | {dateStr}
              </div>
            </div>
          )} */}
        </div>
      </div>

      {/* RIGHT PANEL */}
      <div className="panel right-panel">
        <div className="recent-title">Today's Attendance</div>
        <div className="recent-list">
          {recentCheckIns.length === 0 ? (
            <div className="empty-recent">No punches recorded today</div>
          ) : (
            recentCheckIns.map((item) => (
              <div key={item.id} className="recent-item">
                <div className="avatar">
                  {item.photo ? (
                    <img src={item.photo} alt={item.name} />
                  ) : (
                    <span>{item.name.charAt(0)}</span>
                  )}
                </div>
                <div className="info">
                  <div className="name">{item.name}</div>
                  <div className="time">
                    In: {item.punchInTime || "--"}
                    {" · "}
                    Out: {item.punchOutTime || "--"}
                  </div>
                </div>
                <div className="check" title={item.status}>
                  {item.status === "Punch Out" ? "✓" : "•"}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {(isProcessing || cooldownRemaining > 0) && (
        <div className="cooldown-message">
          {isProcessing
            ? "Processing punch..."
            : `Wait ${cooldownRemaining}s`}
        </div>
      )}

      <ToastContainer position="top-center" style={{ marginTop: "20px" }} />
    </div>
  );
};

export default FacePunch;