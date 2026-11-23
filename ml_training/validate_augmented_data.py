
from pathlib import Path
from collections import Counter
import cv2
import yaml

# ==========================================
# CONFIGURATION
# ==========================================

DATASET = Path("ml_training/dataset_bbox")

IMAGES_DIR = DATASET / "train" / "images"
LABELS_DIR = DATASET / "train" / "labels"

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

# ==========================================
# CHARGER LES CLASSES
# ==========================================

with open(DATASET / "data.yaml", encoding="utf-8") as file:
    data = yaml.safe_load(file)

names = data["names"]

if isinstance(names, list):
    CLASS_NAMES = {i: name for i, name in enumerate(names)}
else:
    CLASS_NAMES = {int(i): name for i, name in names.items()}

TARGET_IDS = {
    class_id
    for class_id, name in CLASS_NAMES.items()
    if name in TARGET_CLASSES
}

# ==========================================
# VALIDATION
# ==========================================

def main():
    augmented_images = list(IMAGES_DIR.glob("*_aug_*"))
    errors = []
    class_counts = Counter()

    valid_images = 0
    total_boxes = 0

    print("\n========== VALIDATION AUGMENTATION ==========")
    print(f"Images augmentées trouvées : {len(augmented_images)}")

    for image_path in augmented_images:

        label_path = LABELS_DIR / f"{image_path.stem}.txt"

        # Vérifier l'existence du label
        if not label_path.exists():
            errors.append(
                f"{image_path.name}: fichier label manquant"
            )
            continue

        # Vérifier que l'image est lisible
        image = cv2.imread(str(image_path))

        if image is None:
            errors.append(
                f"{image_path.name}: image illisible"
            )
            continue

        height, width = image.shape[:2]

        lines = label_path.read_text(
            encoding="utf-8"
        ).splitlines()

        if not lines:
            errors.append(
                f"{image_path.name}: annotation vide"
            )
            continue

        image_boxes = 0
        image_classes = set()

        for line_number, line in enumerate(lines, start=1):
            parts = line.split()

            if len(parts) != 5:
                errors.append(
                    f"{label_path.name}, ligne {line_number}: "
                    "format incorrect"
                )
                continue

            try:
                class_id = int(parts[0])
                x, y, w, h = map(float, parts[1:])
            except ValueError:
                errors.append(
                    f"{label_path.name}, ligne {line_number}: "
                    "valeurs non numériques"
                )
                continue

            if class_id not in CLASS_NAMES:
                errors.append(
                    f"{label_path.name}, ligne {line_number}: "
                    f"class_id invalide ({class_id})"
                )
                continue

            if not all(0 <= value <= 1 for value in [x, y, w, h]):
                errors.append(
                    f"{label_path.name}, ligne {line_number}: "
                    "coordonnées hors limites"
                )
                continue

            if w <= 0 or h <= 0:
                errors.append(
                    f"{label_path.name}, ligne {line_number}: "
                    "bounding box invalide"
                )
                continue

            # Vérifier que la box reste dans l'image
            x1 = x - w / 2
            y1 = y - h / 2
            x2 = x + w / 2
            y2 = y + h / 2

            if (
                x1 < -0.00001
                or y1 < -0.00001
                or x2 > 1.00001
                or y2 > 1.00001
            ):
                errors.append(
                    f"{label_path.name}, ligne {line_number}: "
                    "bounding box dépasse l'image"
                )
                continue

            image_boxes += 1
            total_boxes += 1
            image_classes.add(class_id)
            class_counts[CLASS_NAMES[class_id]] += 1

        if image_boxes == 0:
            errors.append(
                f"{image_path.name}: aucune annotation valide"
            )
            continue

        missing_targets = TARGET_IDS - image_classes

        if missing_targets:
            missing_names = [
                CLASS_NAMES[class_id]
                for class_id in sorted(missing_targets)
            ]

            # Une image peut contenir plusieurs classes cibles.
            # On vérifie uniquement la classe indiquée dans son nom.
            indicated_class = next(
                (
                    name for name in TARGET_CLASSES
                    if f"_aug_{name}_" in image_path.stem
                ),
                None
            )

            if indicated_class and indicated_class not in {
                CLASS_NAMES[class_id] for class_id in image_classes
            }:
                errors.append(
                    f"{image_path.name}: classe cible "
                    f"{indicated_class} absente des annotations"
                )

        valid_images += 1

    # ==========================================
    # RESULTATS
    # ==========================================

    print("\n---------- RÉSULTATS ----------")
    print(f"Images valides : {valid_images}")
    print(f"Total bounding boxes valides : {total_boxes}")

    print("\nAnnotations par classe :")

    for class_name in sorted(TARGET_CLASSES):
        print(
            f"{class_name:<18} : "
            f"{class_counts[class_name]} objets"
        )

    print("\n---------- ERREURS ----------")

    if errors:
        for error in errors:
            print("ERREUR:", error)

        print(f"\nNombre total d'erreurs : {len(errors)}")
    else:
        print("Aucune erreur détectée.")

    print("\nValidation terminée.")


if __name__ == "__main__":
    main()
