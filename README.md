# 🚗 Vehicle Detection AI

A modern AI-powered web application that performs **real-time vehicle detection, tracking, and counting** from uploaded videos. The application uses **TensorFlow.js** with the **COCO-SSD** object detection model and a custom **Centroid Tracking** algorithm to identify and count vehicles accurately while providing live analytics and downloadable reports.

---

## 📌 Project Overview

Vehicle Detection AI is a browser-based application that analyzes uploaded videos frame by frame to detect, track, and count vehicles in real time.

The system identifies **Cars**, **Trucks**, and **Bikers**, maintains unique object IDs to avoid duplicate counting, and generates a downloadable CSV report containing the final detection statistics.

---

## ✨ Features

* 🎥 Upload and analyze video files directly in the browser
* 🚗 Real-time detection of:

  * Cars
  * Trucks
  * Bikers
* 📦 Live bounding boxes with class labels and confidence scores
* 🧠 Intelligent vehicle classification

  * Bus → Truck mapping
  * Person + Bicycle/Motorcycle overlap → Biker detection
* 📍 Custom Centroid Tracking algorithm for unique object tracking
* 📊 Live statistics dashboard
* 📈 Automatic cumulative counting of unique vehicles
* 📄 Download detection results as a CSV report
* 💎 Modern Glassmorphism user interface

---

## 🛠️ Technology Stack

### Frontend

* React 19
* Vite

### Machine Learning

* TensorFlow.js
* COCO-SSD
* Lite MobileNet V2

### Styling

* CSS
* Glassmorphism Design

### Icons

* Lucide React

---

## 🏗️ Project Architecture

```
Vehicle-Detection-System/
│
├── demo/
│   └── demo.mp4
│
├── screenshots/
│   ├── home_page.png
│   ├── detection_and_dashboard.png
│   └── csv_report.png
│
├── src/
│   ├── assets/
│   ├── components/
│   ├── styles/
│   ├── utils/
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
│
├── public/
├── .gitignore
├── README.md
├── package.json
└── vite.config.js
```

---

## ⚙️ How It Works

1. Upload a video through the web interface.
2. The COCO-SSD model processes each frame.
3. Detected objects are classified into supported vehicle categories.
4. Bounding boxes and confidence scores are displayed in real time.
5. A custom Centroid Tracker assigns persistent IDs to detected vehicles.
6. The application continuously updates the live statistics dashboard.
7. After processing completes, users can download a CSV report containing the final vehicle counts.

---

## 🧠 Detection & Tracking Logic

### Vehicle Detection

The application uses the **COCO-SSD** object detection model to detect objects within each video frame.

Supported categories include:

* Car
* Truck
* Bus
* Person
* Bicycle
* Motorcycle

### Smart Class Mapping

To improve counting accuracy:

* **Bus** detections are treated as **Truck**.
* A **Person** whose bounding box significantly overlaps with a **Bicycle** or **Motorcycle** is classified as a **Biker** using an Intersection over Minimum Area (IoM) algorithm.

### Object Tracking

Instead of counting detections every frame, the application uses a custom **Centroid Tracker** that:

* Calculates object centroids
* Computes Euclidean distance between detections
* Assigns persistent object IDs
* Prevents duplicate counting
* Maintains accurate cumulative statistics

---

## 📊 Output

The application provides:

* Live vehicle counts
* Bounding boxes with confidence scores
* Real-time tracking
* Downloadable CSV report containing the final detection statistics

---

## 🚀 Installation

### Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/vehicle-detection-system.git
cd vehicle-detection-system
```

### Install dependencies

```bash
npm install
```

### Start the development server

```bash
npm run dev
```

Open your browser and visit:

```
http://localhost:5173
```


---

## 📸 Screenshots
  ### home_page
  <img width="1026" height="923" alt="image" src="https://github.com/user-attachments/assets/854c620a-04b5-4136-ab18-f1ea364f766c" />
  ---
  ### detection_page and dashboard
  <img width="1787" height="910" alt="image" src="https://github.com/user-attachments/assets/3a76d05d-76df-429c-980a-f342be44ea0b" />
  ---
  ### csv_report
  <img width="1355" height="557" alt="image" src="https://github.com/user-attachments/assets/53adf207-82e9-4439-9ce7-0bdbd0913649" />

---

## 📄 Future Improvements

* Support additional vehicle categories
* Multi-camera video analysis
* Vehicle speed estimation
* Traffic density analysis
* Object trajectory visualization
* GPU/WebGPU acceleration
* Dark and Light theme support

---

## 👨‍💻 Author

**Rattan Kumar**

Computer Science Student

Interested in Artificial Intelligence, Machine Learning, Web Development, and Software Engineering.

---

## 📜 License

This project is intended for educational and academic purposes.
