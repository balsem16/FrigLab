
from pathlib import Path
from collections import defaultdict
import csv
import yaml

DATASET_PATH = Path("ml_training/dataset_bbox")
OUTPUT_PATH = Path("ml_training/weak_classes_audit")
SPLITS = ["train", "valid", "test"]
IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}


def load_classes():
    with open(DATASET_PATH / "data.yaml", encoding="utf-8") as f:
        data = yaml.safe_load(f)

    names = data["names"]
    if isinstance(names, list):
        return {i: name for i, name in enumerate(names)}
    return {int(i): name for i, name in names.items()}


def audit_split(split, class_names):
    images_dir = DATASET_PATH / split / "images"
    labels_dir = DATASET_PATH / split / "labels"

    stats = defaultdict(int)
    issues = []

    image_files = {
        p.stem: p for p in images_dir.iterdir()
        if p.is_file() and p.suffix.lower() in IMAGE_EXTENSIONS
    }

    label_files = {
        p.stem: p for p in labels_dir.glob("*.txt")
    }

    stats["images"] = len(image_files)
    stats["label_files"] = len(label_files)

    for stem in image_files:
        if stem not in label_files:
            stats["images_without_label"] += 1
            issues.append([split, stem, "Image sans fichier label"])

    for stem, label_file in label_files.items():
        if stem not in image_files:
            stats["labels_without_image"] += 1
            issues.append([split, stem, "Label sans image"])
            continue

        lines = label_file.read_text(
            encoding="utf-8"
        ).splitlines()

        if not lines:
            stats["empty_labels"] += 1
            continue

        for line_number, line in enumerate(lines, start=1):
            parts = line.split()

            if len(parts) != 5:
                stats["invalid_lines"] += 1
                issues.append([
                    split, stem,
                    f"Ligne {line_number}: nombre de valeurs incorrect"
                ])
                continue

            try:
                class_id = int(parts[0])
                x, y, w, h = map(float, parts[1:])
            except ValueError:
                stats["invalid_lines"] += 1
                issues.append([
                    split, stem,
                    f"Ligne {line_number}: valeurs non numériques"
                ])
                continue

            if class_id not in class_names:
                stats["invalid_class_ids"] += 1
                issues.append([
                    split, stem,
                    f"Ligne {line_number}: class_id inconnu ({class_id})"
                ])
                continue

            if not all(map(lambda v: abs(v) < float("inf"), [x, y, w, h])):
                stats["invalid_boxes"] += 1
                issues.append([
                    split, stem,
                    f"Ligne {line_number}: valeur non finie"
                ])
                continue

            if w <= 0 or h <= 0:
                stats["invalid_boxes"] += 1
                issues.append([
                    split, stem,
                    f"Ligne {line_number}: largeur ou hauteur <= 0"
                ])
                continue

            if not (0 <= x <= 1 and 0 <= y <= 1
                    and 0 <= w <= 1 and 0 <= h <= 1):
                stats["invalid_boxes"] += 1
                issues.append([
                    split, stem,
                    f"Ligne {line_number}: coordonnées hors limites"
                ])
                continue

            stats["valid_annotations"] += 1

    return stats, issues


def main():
    OUTPUT_PATH.mkdir(parents=True, exist_ok=True)
    class_names = load_classes()

    all_issues = []
    report = []

    print("\n========== FRIGLAB DATASET AUDIT ==========")

    for split in SPLITS:
        stats, issues = audit_split(split, class_names)
        all_issues.extend(issues)

        report.append({
            "Split": split,
            "Images": stats["images"],
            "Fichiers labels": stats["label_files"],
            "Images sans label": stats["images_without_label"],
            "Labels sans image": stats["labels_without_image"],
            "Labels vides": stats["empty_labels"],
            "Annotations valides": stats["valid_annotations"],
            "Lignes invalides": stats["invalid_lines"],
            "Class IDs invalides": stats["invalid_class_ids"],
            "Bounding boxes invalides": stats["invalid_boxes"],
        })

        print(f"\n{split.upper()}")
        for key, value in stats.items():
            print(f"{key}: {value}")

    with open(
        OUTPUT_PATH / "dataset_audit_report.csv",
        "w", newline="", encoding="utf-8-sig"
    ) as f:
        writer = csv.DictWriter(f, fieldnames=report[0].keys())
        writer.writeheader()
        writer.writerows(report)

    with open(
        OUTPUT_PATH / "dataset_audit_issues.csv",
        "w", newline="", encoding="utf-8-sig"
    ) as f:
        writer = csv.writer(f)
        writer.writerow(["Split", "Fichier", "Problème"])
        writer.writerows(all_issues)

    print("\nRapports enregistrés dans :", OUTPUT_PATH)
    print("========== AUDIT TERMINÉ ==========")


if __name__ == "__main__":
    main()

