from pathlib import Path
from ultralytics import YOLO

_model = None


def load_model():
    """
    Charger le modèle YOLO entraîné pour FrigLab.
    """
    global _model

    if _model is None:
        weights_path = (
            Path(__file__).resolve().parent
            / "weights"
            / "best.pt"
        )

        if not weights_path.exists():
            raise FileNotFoundError(
                f"Modèle introuvable : {weights_path}"
            )

        _model = YOLO(str(weights_path))

        print("Modèle FrigLab chargé avec succès !")
        print("Classes disponibles :", _model.names)

    return _model


def detect_ingredients(image_path):
    """
    Détecter les ingrédients dans une image.
    Retourner le nom, le score de confiance
    et les coordonnées de chaque ingrédient.
    """

    model = load_model()

    results = model.predict(
        source=image_path,
        conf=0.25,       # Confiance minimale : 25 %
        iou=0.5,         # Réduction des boîtes qui se chevauchent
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

            x1, y1, x2, y2 = box.xyxy[0].tolist()

            detections.append({
                "name": ingredient_name,
                "confidence_score": round(confidence * 100, 2),
                "bounding_box": {
                    "x1": round(x1, 2),
                    "y1": round(y1, 2),
                    "x2": round(x2, 2),
                    "y2": round(y2, 2)
                }
            })

    return detections


