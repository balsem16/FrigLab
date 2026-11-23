
from ultralytics import YOLO
from pathlib import Path
import torch
from multiprocessing import freeze_support


def main():

    # Vérifier le GPU
    if not torch.cuda.is_available():
        raise RuntimeError("CUDA n'est pas disponible !")

    print("GPU :", torch.cuda.get_device_name(0))

    # Chemin du dataset
    BASE_DIR = Path(__file__).resolve().parent 
    DATA_YAML = BASE_DIR / "dataset" / "data.yaml"

    # Charger un modèle YOLO pré-entraîné
    model = YOLO("yolo11n.pt")

    # Entraîner le modèle
    model.train(
        data=str(DATA_YAML),
        epochs=50,
        imgsz=640,
        batch=8,
        device=0,
        workers=0,
        project=str(BASE_DIR / "runs"),
        name="friglab_food_detector",
        patience=10,
        save=True,
        plots=True
    )

if __name__ == "__main__":
    freeze_support()
    main()
