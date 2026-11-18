from ingredients.ai.detector import detect_ingredients

image_path = "test_fridge.jpg"

results = detect_ingredients(image_path)

for item in results:
    print(item)