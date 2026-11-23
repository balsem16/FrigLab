
from ultralytics import YOLO
from pathlib import Path
from collections import Counter
import yaml


def get_class_counts():
    """Récupérer le nombre d'annotations par classe."""
    dataset_path = Path("ml_training/dataset_bbox")
    
    with open(dataset_path / "data.yaml", "r", encoding="utf-8") as file:
        data = yaml.safe_load(file)

    names = data["names"]
    class_names = (
        {i: name for i, name in enumerate(names)}
        if isinstance(names, list)
        else {int(i): name for i, name in names.items()}
    )

    counts = Counter()

    for split in ["train", "valid", "test"]:
        labels_path = dataset_path / split / "labels"

        for label_file in labels_path.glob("*.txt"):
            for line in label_file.read_text(encoding="utf-8").splitlines():
                parts = line.split()
                if parts:
                    counts[int(parts[0])] += 1

    return class_names, counts


def evaluate_model():
    print("\nChargement du modèle FrigLab...")
    model = YOLO("ingredients/ai/weights/best.pt")

    print("\nÉvaluation sur le dataset TEST...")

    metrics = model.val(
        data="ml_training/dataset_bbox/data.yaml",
        split="test",
        imgsz=640,
        batch=8,
        device=0,
        workers=0,
        plots=True
    )

    class_names, annotation_counts = get_class_counts()

    precision_values = metrics.box.p
    recall_values = metrics.box.r
    map50_values = metrics.box.ap50
    class_indices = metrics.box.ap_class_index

    print("\n" + "=" * 105)
    print("                 RAPPORT D'ANALYSE FRIGLAB")
    print("=" * 105)

    print(f"{'Classe':20} | {'Annotations':12} | {'Precision':10} | {'Recall':10} | {'mAP50':10} | {'Diagnostic'}")
    print("-" * 105)

    results = []

    for pos, class_id in enumerate(class_indices):
        class_id = int(class_id)
        name = class_names[class_id]

        precision = float(precision_values[pos])
        recall = float(recall_values[pos])
        map50 = float(map50_values[pos])
        count = annotation_counts[class_id]

        if map50 >= 0.75:
            diagnostic = "Bonne"
        elif map50 >= 0.50:
            diagnostic = "Moyenne"
        else:
            diagnostic = "Faible"

        results.append((name, count, precision, recall, map50, diagnostic))

    results.sort(key=lambda x: x[4])

    for name, count, precision, recall, map50, diagnostic in results:
        print(
            f"{name:20} | {count:<12} | "
            f"{precision:<10.3f} | {recall:<10.3f} | "
            f"{map50:<10.3f} | {diagnostic}"
        )

    print("\n" + "=" * 105)
    print("CLASSES SANS OBJETS DANS LE TEST")
    print("=" * 105)

    available_classes = set(int(i) for i in class_indices)

    for class_id, name in class_names.items():
        if class_id not in available_classes:
            print(
                f"{name:20} | "
                f"Train + Valid + Test annotations : "
                f"{annotation_counts[class_id]}"
            )

    print("\n" + "=" * 105)
    print("RÉSULTATS GLOBAUX")
    print("=" * 105)
    print(f"Precision : {metrics.box.mp:.3f}")
    print(f"Recall    : {metrics.box.mr:.3f}")
    print(f"mAP50     : {metrics.box.map50:.3f}")
    print(f"mAP50-95  : {metrics.box.map:.3f}")

    # Enregistrer le rapport dans un fichier
    report_path = Path("ml_training/class_performance_report.txt")
    report_path.parent.mkdir(parents=True, exist_ok=True)

    with open(report_path, "w", encoding="utf-8") as file:
        file.write("RAPPORT D'ANALYSE FRIGLAB\n\n")
        for row in results:
            file.write(
                f"{row[0]:20} | Annotations: {row[1]} | "
                f"Precision: {row[2]:.3f} | Recall: {row[3]:.3f} | "
                f"mAP50: {row[4]:.3f} | {row[5]}\n"
            )

    print(f"\nRapport enregistré : {report_path}")
    print("\nÉVALUATION TERMINÉE !")


if __name__ == "__main__":
    evaluate_model()


