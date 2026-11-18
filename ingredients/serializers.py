from rest_framework import serializers
from .models import Ingredient, IngredientHistory


class IngredientSerializer(serializers.ModelSerializer):

    class Meta:
        model = Ingredient
        fields = [
            "id",
            "name",
            "category",
            "quantity",
            "unit",
            "expiration_date",
            "freshness",
            "confidence_score",
        ]

    def validate_confidence_score(self, value):
        if value is not None and not 0 <= value <= 100:
            raise serializers.ValidationError(
                "Le score doit être compris entre 0 et 100."
            )
        return value


class IngredientHistorySerializer(serializers.ModelSerializer):

    class Meta:
        model = IngredientHistory
        fields = [
            "id",
            "ingredient_name",
            "action",
            "description",
            "created_at",
        ]
