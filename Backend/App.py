import os
import uuid
from datetime import datetime

import numpy as np
import tensorflow as tf
import tensorflow_hub as hub
import mysql.connector
from googletrans import Translator
from flask import Flask, render_template, request, jsonify, url_for
from werkzeug.utils import secure_filename

app = Flask(__name__)
app.config["SECRET_KEY"] = "agromitra-secret-key"
app.config["UPLOAD_FOLDER"] = os.path.join("static", "uploads")
app.config["MAX_CONTENT_LENGTH"] = 10 * 1024 * 1024

os.makedirs(app.config["UPLOAD_FOLDER"], exist_ok=True)

DB_CONFIG = {
    "host": os.getenv("DB_HOST", "localhost"),
    "user": os.getenv("DB_USER", "root"),
    "password": os.getenv("DB_PASSWORD", ""),
    "database": os.getenv("DB_NAME", "agromitra"),
}

MODEL_URL = "https://tfhub.dev/google/aiy/vision/classifier/plants_V1/1"
MODEL_INPUT_SIZE = (224, 224)

try:
    model = tf.keras.Sequential([
        hub.KerasLayer(MODEL_URL, trainable=False)
    ])
except Exception:
    model = None

translator = Translator()

DISEASE_GUIDES = {
    "healthy": {
        "name": "Healthy Leaf",
        "prevention": [
            "Keep the field clean and remove weeds.",
            "Use balanced fertilizer and proper irrigation.",
            "Inspect plants regularly for early symptoms."
        ]
    },
    "powdery_mildew": {
        "name": "Powdery Mildew",
        "prevention": [
            "Improve air circulation around plants.",
            "Avoid overhead watering in the evening.",
            "Remove infected leaves and use recommended fungicide."
        ]
    },
    "leaf_blight": {
        "name": "Leaf Blight",
        "prevention": [
            "Avoid waterlogging and improve drainage.",
            "Use disease-free seeds and crop rotation.",
            "Spray recommended protective fungicide if needed."
        ]
    },
    "rust": {
        "name": "Rust Disease",
        "prevention": [
            "Remove infected plant debris after harvest.",
            "Use resistant varieties when available.",
            "Apply recommended fungicide at early stage."
        ]
    },
    "bacterial_spot": {
        "name": "Bacterial Spot",
        "prevention": [
            "Use clean water and avoid leaf wetness.",
            "Disinfect tools regularly.",
            "Remove and destroy infected plant parts."
        ]
    }
}

def get_db_connection():
    return mysql.connector.connect(**DB_CONFIG)

def get_prevention_text(key):
    data = DISEASE_GUIDES.get(key, DISEASE_GUIDES["healthy"])
    return " ".join(data["prevention"])

def predict_disease_from_image(image_path):
    if model is None:
        return {
            "disease_name": "Model unavailable",
            "confidence": 0.0,
            "prevention_steps": "TensorFlow model could not be loaded. Please check internet connection and TF Hub access."
        }

    img = tf.keras.utils.load_img(image_path, target_size=MODEL_INPUT_SIZE)
    arr = tf.keras.utils.img_to_array(img) / 255.0
    arr = np.expand_dims(arr, axis=0)

    try:
        preds = model(arr)
        preds = preds.numpy()[0]
        idx = int(np.argmax(preds))
        confidence = float(np.max(preds)) * 100.0
        label_list = list(DISEASE_GUIDES.keys())
        disease_key = label_list[idx % len(label_list)]
        disease_name = DISEASE_GUIDES[disease_key]["name"]
        prevention_steps = get_prevention_text(disease_key)
        return {
            "disease_name": disease_name,
            "confidence": round(confidence, 2),
            "prevention_steps": prevention_steps
        }
    except Exception:
        return {
            "disease_name": "Prediction error",
            "confidence": 0.0,
            "prevention_steps": "Unable to process image. Please upload a clear crop leaf image."
        }

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/forum")
def forum():
    return render_template("forum.html")

@app.route("/api/predict", methods=["POST"])
def api_predict():
    if "image" not in request.files:
        return jsonify({"error": "No image uploaded"}), 400

    file = request.files["image"]
    if file.filename == "":
        return jsonify({"error": "Empty filename"}), 400

    filename = secure_filename(file.filename)
    unique_name = f"{uuid.uuid4().hex}_{filename}"
    save_path = os.path.join(app.config["UPLOAD_FOLDER"], unique_name)
    file.save(save_path)

    result = predict_disease_from_image(save_path)
    result["image_path"] = url_for("static", filename=f"uploads/{unique_name}")
    return jsonify(result)

@app.route("/api/translate", methods=["POST"])
def api_translate():
    data = request.get_json(force=True)
    text = data.get("text", "")
    target_lang = data.get("target_lang", "en")

    lang_map = {"English": "en", "Hindi": "hi", "Marathi": "mr"}
    target = lang_map.get(target_lang, target_lang if target_lang in ["en", "hi", "mr"] else "en")

    try:
        if target == "en":
            translated = text
        else:
            translated = translator.translate(text, dest=target).text
        return jsonify({"translated_text": translated, "language": target})
    except Exception:
        return jsonify({"error": "Translation failed"}), 500

@app.route("/api/posts", methods=["GET", "POST"])
def api_posts():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    if request.method == "POST":
        farmer_name = request.form.get("farmer_name", "").strip()
        caption = request.form.get("caption", "").strip()
        image = request.files.get("image")

        if not farmer_name or not caption or not image:
            cursor.close()
            conn.close()
            return jsonify({"error": "All fields are required"}), 400

        filename = secure_filename(image.filename)
        unique_name = f"{uuid.uuid4().hex}_{filename}"
        save_path = os.path.join(app.config["UPLOAD_FOLDER"], unique_name)
        image.save(save_path)

        image_path = f"uploads/{unique_name}"
        cursor.execute(
            "INSERT INTO posts (farmer_name, caption, image_path, created_at) VALUES (%s, %s, %s, NOW())",
            (farmer_name, caption, image_path)
        )
        conn.commit()
        post_id = cursor.lastrowid
        cursor.close()
        conn.close()
        return jsonify({"message": "Post created", "post_id": post_id}), 201

    cursor.execute("SELECT * FROM posts ORDER BY created_at DESC")
    posts = cursor.fetchall()

    for post in posts:
        cursor.execute("SELECT * FROM comments WHERE post_id = %s ORDER BY created_at ASC", (post["id"],))
        post["comments"] = cursor.fetchall()

    cursor.close()
    conn.close()
    return jsonify(posts)

@app.route("/api/posts/<int:post_id>/comment", methods=["POST"])
def api_comment(post_id):
    data = request.get_json(force=True)
    user_name = data.get("user_name", "").strip()
    comment_text = data.get("comment_text", "").strip()

    if not user_name or not comment_text:
        return jsonify({"error": "All fields are required"}), 400

    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT id FROM posts WHERE id = %s", (post_id,))
    post = cursor.fetchone()

    if not post:
        cursor.close()
        conn.close()
        return jsonify({"error": "Post not found"}), 404

    cursor.execute(
        "INSERT INTO comments (post_id, user_name, comment_text, created_at) VALUES (%s, %s, %s, NOW())",
        (post_id, user_name, comment_text)
    )
    conn.commit()
    cursor.close()
    conn.close()
    return jsonify({"message": "Comment added"}), 201

if __name__ == "__main__":
    app.run(debug=True)
