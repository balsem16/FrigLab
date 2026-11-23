
from pathlib import Path
from collections import defaultdict
import csv
import yaml

# ==========================================
# CONFIGURATION
# ==========================================

DATASET_PATH = Path("ml_training/dataset_bbox")
OUTPUT_PATH = Path("ml_training/weak_classes_audit")

TARGET_CLASSES = [
    "peanutbutter",
    "bakingsoda",
    "sweetpotato",
    "chocolate",
    "ketchup",
    "bakingpowder",
    "chickenbreast",
    "peach",
    "potato",
]

IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}


# ==========================================
# CHARGER LES CLASSES
# ==========================================

def load_classes():
    with open(DATASET_PATH / "data.yaml", encoding="utf-8") as file:
        data = yaml.safe_load(file)

    names = data["names"]

    if isinstance(names, list):
        return {i: name for i, name in enumerate(names)}

    return {int(i): name for i, name in names.items()}


# ==========================================
# ANALYSER LE TRAIN
# ==========================================

def analyze_train(class_names):
    labels_dir = DATASET_PATH / "train" / "labels"
    images_dir = DATASET_PATH / "train" / "images"

    statistics = defaultdict(
        lambda: {
            "objects": 0,
            "images": 0,
            "image_names": []
        }
    )

    for label_file in labels_dir.glob("*.txt"):
        image_path = next(
            (
                images_dir / (label_file.stem + ext)
                for ext in IMAGE_EXTENSIONS
                if (images_dir / (label_file.stem + ext)).exists()
            ),
            None
        )

        if image_path is None:
            continue

        objects_in_image = defaultdict(int)

        for line in label_file.read_text(encoding="utf-8").splitlines():
            parts = line.split()

            if len(parts) != 5:
                continue

            try:
                class_id = int(parts[0])
            except ValueError:
                continue

            if class_id not in class_names:
                continue

            class_name = class_names[class_id]

            if class_name in TARGET_CLASSES:
                objects_in_image[class_name] += 1

        for class_name, count in objects_in_image.items():
            statistics[class_name]["objects"] += count
            statistics[class_name]["images"] += 1
            statistics[class_name]["image_names"].append(
                image_path.name
            )

    return statistics


# ==========================================
# EXPORTER LES RAPPORTS
# ==========================================

def export_reports(statistics):
    OUTPUT_PATH.mkdir(parents=True, exist_ok=True)

    report_path = OUTPUT_PATH / "weak_classes_train_report.csv"

    with open(
        report_path,
        "w",
        newline="",
        encoding="utf-8-sig"
    ) as file:

        fieldnames = [
            "Classe",
            "Nombre objets",
            "Nombre images",
            "Images par objet"
        ]

        writer = csv.DictWriter(file, fieldnames=fieldnames)
        writer.writeheader()

        for class_name in TARGET_CLASSES:
            stats = statistics[class_name]

            objects = stats["objects"]
            images = stats["images"]

            writer.writerow({
                "Classe": class_name,
                "Nombre objets": objects,
                "Nombre images": images,
                "Images par objet": (
                    round(images / objects, 3) if objects else 0
                )
            })

    images_path = OUTPUT_PATH / "weak_classes_train_images.csv"

    with open(
        images_path,
        "w",
        newline="",
        encoding="utf-8-sig"
    ) as file:

        writer = csv.writer(file)
        writer.writerow(["Classe", "Image"])

        for class_name in TARGET_CLASSES:
            for image_name in statistics[class_name]["image_names"]:
                writer.writerow([class_name, image_name])

    print("\nRapports créés :")
    print(report_path)
    print(images_path)


# ==========================================
# AFFICHER LES RESULTATS
# ==========================================

def display_results(statistics):
    print("\n" + "=" * 75)
    print("ANALYSE DES CLASSES FAIBLES - TRAIN")
    print("=" * 75)

    for class_name in TARGET_CLASSES:
        stats = statistics[class_name]

        print(
            f"{class_name:<18} | "
            f"{stats['objects']:>4} objets | "
            f"{stats['images']:>4} images"
        )


# ==========================================
# PROGRAMME PRINCIPAL
# ==========================================

def main():
    print("\n========== FRIGLAB - WEAK CLASSES PREPARATION ==========")

    class_names = load_classes()
    statistics = analyze_train(class_names)

    display_results(statistics)
    export_reports(statistics)

    print("\nAnalyse terminée.")
    print("Aucune image ou annotation originale n'a été modifiée.")


if __name__ == "__main__":
    main()
