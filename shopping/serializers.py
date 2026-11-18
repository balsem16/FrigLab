
from rest_framework import serializers
from .models import ShoppingItem


class ShoppingItemSerializer(serializers.ModelSerializer):

    class Meta:
        model = ShoppingItem

        fields = [
            "id",
            "name",
            "quantity",
            "unit",
            "estimated_price",
            "is_purchased",
            "created_at",
        ]

        read_only_fields = [
            "id",
            "created_at"
        ]
