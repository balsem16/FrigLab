
from pathlib import Path
from collections import Counter
import yaml

DATASET_PATH = Path("ml_training/dataset_bbox")

SPLITS = ["train", "valid", "test"]

def analyze_split(split, class_names):
    labels_path = DATASET_PATH / split / "labels"

    class_counts = Counter()
    image_count = 0
    empty_labels = 0

    for label_file in labels_path.glob("*.txt"):
        image_count += 1

        lines = label_file.read_text(
            encoding="utf-8"
        ).strip().splitlines()

        if not lines or lines == [""]:
            empty_labels += 1
            continue

        for line in lines:
            parts = line.split()

            if parts:
                class_id = int(parts[0])
                class_counts[class_id] += 1

    print(f"\n--- {split.upper()} ---")
    print(f"Images : {image_count}")
    print(f"Images sans objets : {empty_labels}")
    print(f"Total objets : {sum(class_counts.values())}")

    print("\nNombre d'objets par classe :")

    for class_id, name in class_names.items():
        count = class_counts[class_id]
        print(f"{name:20} : {count}")

def main():
    yaml_path = DATASET_PATH / "data.yaml"

    with open(yaml_path, "r", encoding="utf-8") as file:
        data = yaml.safe_load(file)

    names = data["names"]

    if isinstance(names, list):
        class_names = {
            i: name for i, name in enumerate(names)
        }
    else:
        class_names = {
            int(i): name for i, name in names.items()
        }

    print("\n========== FRIGLAB DATASET ANALYSIS ==========")

    for split in SPLITS:
        analyze_split(split, class_names)

    print("\n========== ANALYSIS TERMINÉE ==========")

if __name__ == "__main__":
    main()
