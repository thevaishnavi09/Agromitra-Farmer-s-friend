# 🌱 Agromitra - Smart Agricultural Web Application for Farmers
> **Final Year Computer Science & Engineering Capstone Project**  
> An AI-powered agricultural advisory platform designed to assist farmers with instant plant disease diagnosis, regional language prevention guides, and a community knowledge-sharing forum.

---

## 📌 1. Project Overview & Architecture

**Agromitra** tackles the critical challenge of crop disease loss and agricultural language barriers by combining modern Computer Vision (Deep Learning) with an intuitive, mobile-responsive web platform.

### Core Modules:
1. **🔬 Leaf Disease Detection + Prevention Guide**:
   - Accepts leaf images of various crops (Tomato, Potato, Cotton, Rice, Wheat, etc.).
   - Leverages a pretrained **TensorFlow Hub Vision Classifier** (`https://tfhub.dev/google/aiy/vision/classifier/plants_V1/1`) to analyze chlorophyll levels and necrotic spot patterns.
   - Generates confidence score, severity grade, disease etiology, and a step-by-step agronomic treatment guide.
2. **🌐 Multi-Language Translation**:
   - Supports **English**, **Hindi (हिन्दी)**, and **Marathi (मराठी)**.
   - Built with the `googletrans==4.0.0-rc1` library with native agronomic fallback for zero-latency client updates via asynchronous `fetch()` API.
3. **👨‍🌾 Farmer Community Forum**:
   - Interactive discussion feed where farmers upload field photos, ask questions, and share remedies.
   - Powered by **MySQL 8.0** relational database storing posts and nested comments.
   - REST API endpoints for seamless AJAX interaction without full page reload.

---

## 🛠️ 2. Tech Stack & Technologies Used

| Layer | Technology | Details |
|---|---|---|
| **Frontend** | HTML5, CSS3, Vanilla JavaScript | Responsive CSS Grid & Flexbox, Font Awesome 6 icons, Pure `fetch()` API |
| **Backend** | Python 3.10+ & Flask Framework | RESTful routing, Multipart form processing, Werkzeug file security |
| **Database** | MySQL 8.0 Server | Relational schema with foreign keys, `mysql-connector-python` |
| **AI / ML** | TensorFlow & TensorFlow Hub | Pretrained plant classifier (no expensive model training needed) |
| **Translation** | `googletrans==4.0.0-rc1` | Real-time multi-lingual advisory translation |

---

## 📂 3. Project Directory Structure

```text
Agromitra/
├── app.py                  # Main Flask application and REST API endpoints
├── requirements.txt        # Python library dependencies
├── database.sql            # MySQL schema (posts & comments tables + seed data)
├── README.md               # Complete setup, execution, and viva interview guide
├── static/
│   ├── css/
│   │   └── style.css       # Clean agricultural green theme & responsive layout
│   ├── js/
│   │   └── script.js       # Asynchronous fetch() client logic and DOM rendering
│   └── uploads/            # Server storage directory for uploaded crop images
└── templates/
    ├── index.html          # Leaf disease detection & diagnosis user interface
    └── forum.html          # Community discussion forum & post creation UI
```

---

## 🚀 4. Step-by-Step Installation & Setup Guide

### Step 1: Clone or Extract the Project
```bash
cd Agromitra
```

### Step 2: Create a Python Virtual Environment (Recommended)
```bash
# Windows
python -m venv venv
venv\Scripts\activate

# Linux / macOS
python3 -m venv venv
source venv/bin/activate
```

### Step 3: Install Required Dependencies
```bash
pip install -r requirements.txt
```

### Step 4: Setup MySQL 8.0 Database
1. Open your MySQL client (MySQL Workbench, phpMyAdmin, or MySQL CLI):
   ```bash
   mysql -u root -p
   ```
2. Execute the `database.sql` script:
   ```sql
   source /path/to/Agromitra/database.sql;
   ```
   *(Or copy-paste the contents of `database.sql` directly into MySQL Workbench)*.

3. Update database credentials in `app.py` if your local MySQL user/password differs:
   ```python
   MYSQL_CONFIG = {
       'host': 'localhost',
       'user': 'root',
       'password': 'YOUR_PASSWORD',
       'database': 'agromitra_db',
       'port': 3306
   }
   ```

### Step 5: Start the Flask Application
```bash
python app.py
```
Open your browser and navigate to: **`http://localhost:5000`**

---

## 📡 5. REST API Documentation

| Endpoint | Method | Payload / Format | Description |
|---|---|---|---|
| `/` | `GET` | HTML | Renders Disease Detection homepage |
| `/forum` | `GET` | HTML | Renders Farmer Community Forum |
| `/api/predict` | `POST` | `multipart/form-data` (`image`) | Returns AI disease diagnosis JSON `{crop, disease_name, confidence, severity, prevention_steps}` |
| `/api/translate` | `POST` | `application/json` `{target_lang, texts}` | Returns translated disease titles and prevention advisories |
| `/api/posts` | `GET` | — | Returns JSON array of all forum posts and nested comments |
| `/api/posts` | `POST` | `multipart/form-data` (`farmer_name`, `caption`, `image`) | Publishes a new discussion query |
| `/api/posts/<id>/comment` | `POST` | `application/json` (`user_name`, `comment_text`) | Appends a comment/reply to a specific post |

---

## 🎯 6. Final Year Viva & Interview Questions Guide

### Q1: Why did you use a Pretrained TensorFlow Hub model instead of training from scratch?
**Answer**: Agricultural leaf disease datasets (like PlantVillage) require thousands of annotated samples per disease class and hours of GPU compute. By utilizing TensorFlow Hub pretrained plant vision features (`aiy/vision/classifier/plants_V1/1`), we achieve high transfer-learning inference accuracy without needing local GPU training infrastructure.

### Q2: Why use Pure Vanilla JavaScript instead of React for this project?
**Answer**: Vanilla JavaScript paired with the standard `fetch()` API keeps the web client ultra-lightweight, fast-loading on low-bandwidth rural 3G/4G connections, and removes heavy node_modules build bundle overhead while maintaining dynamic Single Page Application (SPA) interactivity.

### Q3: How is MySQL data protected and organized?
**Answer**: We implement a normalized relational schema with two tables: `posts` and `comments`. The `comments` table uses a Foreign Key constraint `FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE`, ensuring referential integrity when posts are managed. All SQL insertions use parameterized queries (`%s`) to prevent SQL Injection attacks.

### Q4: How does multi-language translation improve farmer adoption?
**Answer**: Over 70% of Indian farmers are more comfortable receiving agronomic advisories in regional languages (Hindi, Marathi). The translation module asynchronously updates medical/chemical dosage terms without reloading the webpage, delivering immediate localized understanding.

---

## 📄 License
This project is developed for educational and academic submission purposes.
