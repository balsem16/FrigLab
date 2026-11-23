from pathlib import Path
from collections import Counter, defaultdict
import csv
import yaml

# ==========================================
# CONFIGURATION
# ==========================================

DATASET_PATH = Path("ml_training/dataset_bbox")
OUTPUT_PATH = Path("ml_training/class_distribution_audit")

SPLITS = ["train", "valid", "test"]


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
# ANALYSER LA DISTRIBUTION
# ==========================================

def analyze_distribution(class_names):
    statistics = defaultdict(
        lambda: {
            "train_objects": 0,
            "valid_objects": 0,
            "test_objects": 0,
            "train_images": 0,
            "valid_images": 0,
            "test_images": 0,
        }
    )

    for split in SPLITS:
        labels_path = DATASET_PATH / split / "labels"

        print(f"\nAnalyse {split.upper()}...")

        for label_file in labels_path.glob("*.txt"):
            classes_in_image = set()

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

                statistics[class_name][f"{split}_objects"] += 1
                classes_in_image.add(class_name)

            for class_name in classes_in_image:
                statistics[class_name][f"{split}_images"] += 1

    return statistics


# ==========================================
# CLASSER LES CLASSES
# ==========================================

def classify_class(total):
    if total < 50:
        return "Très faible"
    elif total < 100:
        return "Faible"
    elif total < 300:
        return "Moyenne"
    elif total < 700:
        return "Bonne"
    else:
        return "Élevée"


# ==========================================
# EXPORTER LE RAPPORT
# ==========================================

def save_report(statistics, class_names):
    OUTPUT_PATH.mkdir(parents=True, exist_ok=True)

    report_path = OUTPUT_PATH / "class_distribution_report.csv"

    fieldnames = [
        "Classe",
        "Train objets",
        "Valid objets",
        "Test objets",
        "Total objets",
        "Train images",
        "Valid images",
        "Test images",
        "Total images",
        "Niveau de données",
    ]

    rows = []

    for class_id, class_name in class_names.items():
        stats = statistics[class_name]

        total_objects = sum(
            stats[f"{split}_objects"] for split in SPLITS
        )

        total_images = sum(
            stats[f"{split}_images"] for split in SPLITS
        )

        rows.append({
            "Classe": class_name,
            "Train objets": stats["train_objects"],
            "Valid objets": stats["valid_objects"],
            "Test objets": stats["test_objects"],
            "Total objets": total_objects,
            "Train images": stats["train_images"],
            "Valid images": stats["valid_images"],
            "Test images": stats["test_images"],
            "Total images": total_images,
            "Niveau de données": classify_class(total_objects),
        })

    rows.sort(key=lambda row: row["Total objets"])

    with open(report_path, "w", newline="", encoding="utf-8-sig") as file:
        writer = csv.DictWriter(file, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(rows)

    print(f"\nRapport enregistré : {report_path}")

    return rows


# ==========================================
# AFFICHER LES RESULTATS
# ==========================================

def display_results(rows):
    print("\n" + "=" * 100)
    print("DISTRIBUTION DES 84 CLASSES - FRIGLAB")
    print("=" * 100)

    for row in rows:
        print(
            f"{row['Classe']:<20} | "
            f"Train: {row['Train objets']:>4} | "
            f"Valid: {row['Valid objets']:>4} | "
            f"Test: {row['Test objets']:>4} | "
            f"Total: {row['Total objets']:>5} | "
            f"{row['Niveau de données']}"
        )

    print("\n" + "=" * 100)

    weak = [r for r in rows if r["Niveau de données"] == "Très faible"]
    low = [r for r in rows if r["Niveau de données"] == "Faible"]

    print(f"Classes avec très peu de données : {len(weak)}")
    print(f"Classes avec peu de données      : {len(low)}")


# ==========================================
# PROGRAMME PRINCIPAL
# ==========================================

def main():
    print("\n========== FRIGLAB - CLASS DISTRIBUTION ==========")

    class_names = load_classes()
    statistics = analyze_distribution(class_names)

    rows = save_report(statistics, class_names)
    display_results(rows)

    print("\n========== ANALYSE TERMINÉE ==========")


if __name__ == "__main__":
    main()