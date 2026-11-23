
from pathlib import Path
from collections import defaultdict
import cv2
import random
import shutil

# ==========================================
# CONFIGURATION
# ==========================================

DATASET = Path("ml_training/dataset_bbox")

TRAIN_IMAGES = DATASET / "train" / "images"
TRAIN_LABELS = DATASET / "train" / "labels"

TARGET_CLASSES = {
    "peanutbutter",
    "bakingsoda",
    "sweetpotato",
    "chocolate",
    "ketchup",
    "bakingpowder",
    "chickenbreast",
    "peach",
    "potato",
}

# Nombre maximum de nouvelles images par classe.
AUGMENTATIONS_PER_CLASS = 3

SEED = 42
random.seed(SEED)


# ==========================================
# CHARGER LES CLASSES
# ==========================================

import yaml

with open(DATASET / "data.yaml", encoding="utf-8") as file:
    data = yaml.safe_load(file)

names = data["names"]

if isinstance(names, list):
    CLASS_NAMES = {i: name for i, name in enumerate(names)}
else:
    CLASS_NAMES = {int(i): name for i, name in names.items()}

CLASS_IDS = {
    class_id
    for class_id, name in CLASS_NAMES.items()
    if name in TARGET_CLASSES
}


# ==========================================
# TRANSFORMER LES BOXES
# Format YOLO: class_id, x_center, y_center, width, height
# ==========================================

def horizontal_flip(image, boxes):
    flipped = cv2.flip(image, 1)
    new_boxes = []

    for class_id, x, y, w, h in boxes:
        new_boxes.append((class_id, 1 - x, y, w, h))

    return flipped, new_boxes


def adjust_brightness(image, boxes):
    factor = random.uniform(0.85, 1.15)

    adjusted = cv2.convertScaleAbs(
        image,
        alpha=factor,
        beta=random.randint(-15, 15)
    )

    return adjusted, boxes.copy()


def slight_zoom(image, boxes):
    height, width = image.shape[:2]

    scale = random.uniform(1.02, 1.08)

    new_width = int(width * scale)
    new_height = int(height * scale)

    resized = cv2.resize(
        image,
        (new_width, new_height)
    )

    x_offset = (new_width - width) // 2
    y_offset = (new_height - height) // 2

    cropped = resized[
        y_offset:y_offset + height,
        x_offset:x_offset + width
    ]

    new_boxes = []

    for class_id, x, y, w, h in boxes:
        new_x = x * scale - x_offset / width
        new_y = y * scale - y_offset / height
        new_w = w * scale
        new_h = h * scale

        # Calculer les limites de la box
        x1 = max(0, new_x - new_w / 2)
        y1 = max(0, new_y - new_h / 2)
        x2 = min(1, new_x + new_w / 2)
        y2 = min(1, new_y + new_h / 2)

        if x2 <= x1 or y2 <= y1:
            continue

        # Ne conserver que les boxes suffisamment visibles
        if (x2 - x1) * (y2 - y1) < 0.0001:
            continue

        new_boxes.append((
            class_id,
            (x1 + x2) / 2,
            (y1 + y2) / 2,
            x2 - x1,
            y2 - y1
        ))

    return cropped, new_boxes


# ==========================================
# CHARGER LES ANNOTATIONS
# ==========================================

def load_boxes(label_path):
    boxes = []

    if not label_path.exists():
        return boxes

    for line in label_path.read_text(encoding="utf-8").splitlines():
        parts = line.split()

        if len(parts) != 5:
            continue

        try:
            class_id = int(parts[0])
            x, y, w, h = map(float, parts[1:])
        except ValueError:
            continue

        boxes.append((class_id, x, y, w, h))

    return boxes


# ==========================================
# TROUVER LES IMAGES DES CLASSES CIBLES
# ==========================================

def find_target_images():
    selected = defaultdict(list)

    for label_path in TRAIN_LABELS.glob("*.txt"):
        boxes = load_boxes(label_path)

        image_path = None

        for extension in [".jpg", ".jpeg", ".png", ".webp"]:
            candidate = TRAIN_IMAGES / (label_path.stem + extension)

            if candidate.exists():
                image_path = candidate
                break

        if image_path is None:
            continue

        present_classes = {
            class_id for class_id, _, _, _, _ in boxes
            if class_id in CLASS_IDS
        }

        for class_id in present_classes:
            selected[CLASS_NAMES[class_id]].append(
                (image_path, label_path)
            )

    return selected


# ==========================================
# AUGMENTER LES IMAGES
# ==========================================

def main():
    output_images = TRAIN_IMAGES
    output_labels = TRAIN_LABELS

    selected = find_target_images()

    print("\n========== AUGMENTATION FRIGLAB ==========")

    total_created = 0

    for class_name in sorted(TARGET_CLASSES):
        samples = selected[class_name]

        print(f"\n{class_name}: {len(samples)} images originales")

        if not samples:
            print("Aucune image trouvée.")
            continue

        count = min(AUGMENTATIONS_PER_CLASS, len(samples))
        chosen = random.sample(samples, count)

        for index, (image_path, label_path) in enumerate(chosen, start=1):
            image = cv2.imread(str(image_path))

            if image is None:
                print(f"Image illisible: {image_path.name}")
                continue

            boxes = load_boxes(label_path)

            # Une seule classe cible est suffisante pour sélectionner
            # une image, mais toutes les annotations sont conservées.
            transformations = [
                horizontal_flip,
                adjust_brightness,
                slight_zoom
            ]

            transform = transformations[(index - 1) % len(transformations)]

            augmented_image, augmented_boxes = transform(
                image,
                boxes
            )

            if not augmented_boxes:
                print(f"Pas de boxes après transformation: {image_path.name}")
                continue

            new_stem = f"{image_path.stem}_aug_{class_name}_{index}"

            new_image_path = output_images / f"{new_stem}.jpg"
            new_label_path = output_labels / f"{new_stem}.txt"

            success = cv2.imwrite(
                str(new_image_path),
                augmented_image
            )

            if not success:
                print(f"Erreur sauvegarde: {new_image_path.name}")
                continue

            with open(new_label_path, "w", encoding="utf-8") as file:
                for class_id, x, y, w, h in augmented_boxes:
                    file.write(
                        f"{class_id} {x:.6f} {y:.6f} "
                        f"{w:.6f} {h:.6f}\n"
                    )

            total_created += 1

            print(f"Créée: {new_image_path.name}")

    print("\n==========================================")
    print(f"Total nouvelles images: {total_created}")
    print("Images originales conservées.")
    print("Valid et Test non modifiés.")
    print("==========================================")


if __name__ == "__main__":
    main()
