
from pathlib import Path
import cv2
import yaml

# ==========================================
# CONFIGURATION
# ==========================================

DATASET = Path("ml_training/dataset_bbox")

IMAGES_DIR = DATASET / "train" / "images"
LABELS_DIR = DATASET / "train" / "labels"

OUTPUT_DIR = Path(
    "ml_training/weak_classes_audit/augmented_preview"
)

# ==========================================
# CHARGER LES CLASSES
# ==========================================

with open(DATASET / "data.yaml", encoding="utf-8") as file:
    data = yaml.safe_load(file)

names = data["names"]

if isinstance(names, list):
    CLASS_NAMES = {i: name for i, name in enumerate(names)}
else:
    CLASS_NAMES = {
        int(i): name for i, name in names.items()
    }

# ==========================================
# DESSINER LES BOUNDING BOXES
# ==========================================

def draw_boxes(image, label_path):
    height, width = image.shape[:2]

    lines = label_path.read_text(
        encoding="utf-8"
    ).splitlines()

    for line in lines:
        parts = line.split()

        if len(parts) != 5:
            continue

        try:
            class_id = int(parts[0])
            x, y, w, h = map(float, parts[1:])
        except ValueError:
            continue

        if class_id not in CLASS_NAMES:
            continue

        x1 = int((x - w / 2) * width)
        y1 = int((y - h / 2) * height)
        x2 = int((x + w / 2) * width)
        y2 = int((y + h / 2) * height)

        x1 = max(0, min(x1, width - 1))
        y1 = max(0, min(y1, height - 1))
        x2 = max(0, min(x2, width - 1))
        y2 = max(0, min(y2, height - 1))

        class_name = CLASS_NAMES[class_id]

        cv2.rectangle(
            image,
            (x1, y1),
            (x2, y2),
            (0, 255, 0),
            2
        )

        cv2.putText(
            image,
            class_name,
            (x1, max(y1 - 8, 20)),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.6,
            (0, 255, 0),
            2
        )

    return image


# ==========================================
# GENERER LES APERCUS
# ==========================================

def main():
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    augmented_images = sorted(
        IMAGES_DIR.glob("*_aug_*")
    )

    print("\n========== APERCU DES IMAGES AUGMENTEES ==========")

    generated = 0
    errors = 0

    for image_path in augmented_images:

        label_path = LABELS_DIR / f"{image_path.stem}.txt"

        if not label_path.exists():
            print(f"Label manquant : {image_path.name}")
            errors += 1
            continue

        image = cv2.imread(str(image_path))

        if image is None:
            print(f"Image illisible : {image_path.name}")
            errors += 1
            continue

        image = draw_boxes(image, label_path)

        output_path = OUTPUT_DIR / image_path.name

        if cv2.imwrite(str(output_path), image):
            generated += 1
        else:
            errors += 1

    print("\n---------- RESULTATS ----------")
    print(f"Images trouvees : {len(augmented_images)}")
    print(f"Apercus generes : {generated}")
    print(f"Erreurs : {errors}")
    print(f"Dossier : {OUTPUT_DIR}")
    print("\nGeneration terminee.")


if __name__ == "__main__":
    main()
