from flask import Flask, request, jsonify
from flask_cors import CORS
import tensorflow as tf
import numpy as np
from PIL import Image

app = Flask(__name__)
CORS(app)

# Load trained model
model = tf.keras.models.load_model("model.h5")

def preprocess_image(image):
    image = image.resize((224, 224))
    image = np.array(image) / 255.0
    image = np.expand_dims(image, axis=0)
    return image

@app.route("/predict", methods=["POST"])
def predict():
    if "file" not in request.files:
        return jsonify({"error": "No file uploaded"}), 400

    file = request.files["file"]
    image = Image.open(file).convert("RGB")
    processed_image = preprocess_image(image)

    prediction = model.predict(processed_image)[0][0]

    if prediction > 0.5:
        result = "Pneumonia Detected"
        confidence = float(prediction * 100)
    else:
        result = "Normal"
        confidence = float((1 - prediction) * 100)

    return jsonify({
        "prediction": result,
        "confidence": round(confidence, 2)
    })

if __name__ == "__main__":
    app.run(debug=True)


