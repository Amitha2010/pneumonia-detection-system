import React, { useState } from "react";
import { motion } from "framer-motion";

function PneumoniaDetection() {
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState("");
  const [confidence, setConfidence] = useState(0);
  const [loading, setLoading] = useState(false);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImage(file);
    setPreview(URL.createObjectURL(file));
    setResult("");
    setConfidence(0);
  };

  const handlePredict = async () => {
    if (!image) return;
    setLoading(true);

    const formData = new FormData();
    formData.append("file", image);

    try {
      const response = await fetch("http://127.0.0.1:5000/predict", {
        method: "POST",
        body: formData,
      });
      const data = await response.json();
      setResult(data.prediction);
      setConfidence(data.confidence.toFixed(2));
    } catch (error) {
      setResult("Prediction Failed");
      setConfidence(0);
    }

    setLoading(false);
  };

  const isNormal = result.toLowerCase().includes("normal");

  return (
    <div style={styles.app}>
      {/* Header */}
      <header style={styles.appBar}>
        <div>
          <h1 style={styles.appTitle}>AI Radiology Assistant</h1>
          <p style={styles.appSubtitle}>Pneumonia Detection System</p>
        </div>
      </header>

      {/* Main */}
      <div style={styles.main}>
        {/* Upload Panel */}
        <div style={styles.leftPanel}>
          <div style={styles.uploadSection}>
            <h2 style={styles.sectionTitle}>Upload X-ray Image</h2>

            <p style={styles.helperText}>
              Upload a frontal chest X-ray image (JPG / PNG) for analysis.
            </p>

            <label style={styles.uploadBox}>
              <input
                type="file"
                accept="image/*"
                hidden
                onChange={handleImageUpload}
              />
              <span style={styles.uploadText}>Select Chest X-ray</span>
            </label>

            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.95 }}
              style={styles.button}
              onClick={handlePredict}
              disabled={loading || !image}
            >
              {loading ? "Analyzing Image..." : "Run Diagnosis"}
            </motion.button>
          </div>
        </div>

        {/* Results Panel */}
        <div style={styles.rightPanel}>
          {preview ? (
            <motion.img
              src={preview}
              alt="X-ray Preview"
              style={styles.image}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            />
          ) : (
            <div style={styles.placeholder}>
              Uploaded X-ray will appear here
            </div>
          )}

          {result && (
            <>
              <div
                style={{
                  ...styles.resultBox,
                  backgroundColor: isNormal ? "#ecfdf5" : "#fef2f2",
                  color: isNormal ? "#065f46" : "#991b1b",
                }}
              >
                Diagnosis: {result} ({confidence}% confidence)
              </div>

              <div style={styles.confidenceBarBackground}>
                <motion.div
                  style={{
                    ...styles.confidenceBar,
                    backgroundColor: isNormal ? "#10b981" : "#dc2626",
                  }}
                  animate={{ width: `${confidence}%` }}
                />
              </div>

              <div style={styles.explainBox}>
                <h3 style={styles.explainTitle}>
                  How the AI made this decision
                </h3>
                <ul style={styles.explainList}>
                  <li>The model analyzes lung opacity and texture.</li>
                  <li>Abnormal white patches increase pneumonia probability.</li>
                  <li>Clear lung fields indicate normal condition.</li>
                  <li>Confidence shows model certainty.</li>
                </ul>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/* ================= STYLES ================= */
const styles = {
  app: {
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    background: "#f9fafb",
    fontFamily: "'Segoe UI', sans-serif",
  },

  appBar: {
    padding: "20px 30px",
    background: "linear-gradient(135deg, #1e3a8a, #2563eb)",
    color: "white",
  },

  appTitle: { margin: 0, fontSize: "1.8em", fontWeight: "700" },
  appSubtitle: { margin: 0, fontSize: "0.95em", opacity: 0.9 },

  main: {
    display: "flex",
    gap: "30px",
    padding: "30px",
    justifyContent: "center",
    flexWrap: "wrap",
  },

  leftPanel: {
    flex: "1 1 300px",
    minWidth: "280px",
    background: "white",
    borderRadius: "18px",
    padding: "30px",
    boxShadow: "0 10px 30px rgba(0,0,0,0.1)",
  },

  /* ✅ THIS FIXES THE OVERLAP */
  uploadSection: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },

  sectionTitle: {
    margin: 0,
    fontSize: "1.3em",
    fontWeight: "600",
  },

  helperText: {
    margin: 0,
    color: "#6b7280",
    fontSize: "0.95em",
  },

  uploadBox: {
    display: "block",          // 🔑 prevents overlap
    border: "2px dashed #93c5fd",
    padding: "25px",
    borderRadius: "14px",
    cursor: "pointer",
    textAlign: "center",
    background: "#eff6ff",
    fontWeight: "600",
  },

  uploadText: { color: "#1d4ed8" },

  button: {
    width: "100%",
    padding: "14px",
    borderRadius: "14px",
    border: "none",
    background: "#1d4ed8",
    color: "white",
    fontSize: "1.05em",
    fontWeight: "600",
    cursor: "pointer",
  },

  rightPanel: {
    flex: "2 1 420px",
    minWidth: "320px",
    background: "white",
    borderRadius: "18px",
    padding: "30px",
    boxShadow: "0 10px 30px rgba(0,0,0,0.1)",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
  },

  image: {
    width: "100%",
    maxWidth: "420px",
    borderRadius: "16px",
    marginBottom: "20px",
  },

  placeholder: {
    height: "300px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#9ca3af",
    border: "2px dashed #e5e7eb",
    borderRadius: "16px",
    marginBottom: "20px",
    width: "100%",
  },

  resultBox: {
    padding: "14px",
    borderRadius: "12px",
    fontWeight: "700",
    marginBottom: "10px",
    width: "100%",
    textAlign: "center",
  },

  confidenceBarBackground: {
    width: "100%",
    height: "10px",
    borderRadius: "6px",
    backgroundColor: "#e5e7eb",
    overflow: "hidden",
    marginBottom: "20px",
  },

  confidenceBar: { height: "100%" },

  explainBox: {
    background: "#f8fafc",
    padding: "20px",
    borderRadius: "14px",
    border: "1px solid #e5e7eb",
    width: "100%",
  },

  explainTitle: {
    marginBottom: "10px",
    fontSize: "1.1em",
    fontWeight: "600",
  },

  explainList: {
    paddingLeft: "18px",
    lineHeight: "1.6",
  },
};

export default PneumoniaDetection;

