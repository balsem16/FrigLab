
from huggingface_hub import hf_hub_download
from ultralytics import YOLO

_model = None


def load_model():
    global _model

    if _model is None:
        weights_path = hf_hub_download(
            repo_id="arunapb/yolo11l-food-segmentation",
            filename="best.pt"
        )

        _model = YOLO(weights_path)

        # Afficher les classes disponibles
        print("Classes disponibles :", _model.names)

    return _model


def detect_ingredients(image_path):
    """
    Detecter les aliments dans une image.
    Retourner le nom et le score de confiance.
    """

    model = load_model()

    results = model.predict(
        source=image_path,
        conf=0.25,
        imgsz=640,
        verbose=False
    )

    detections = []

    for result in results:
        if result.boxes is None:
            continue

        for box in result.boxes:
            class_id = int(box.cls[0])
            confidence = float(box.conf[0])

            ingredient_name = model.names[class_id]

            detections.append({
                "name": ingredient_name,
                "confidence_score": round(confidence * 100, 2)
            })

    return detections
