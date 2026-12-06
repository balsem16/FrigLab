
from datetime import date, timedelta

from rest_framework import generics
from rest_framework.permissions import IsAuthenticated

from .models import Ingredient, IngredientHistory
from .serializers import (
    IngredientSerializer,
    IngredientHistorySerializer
)


class IngredientListCreateView(generics.ListCreateAPIView):
    serializer_class = IngredientSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Ingredient.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        ingredient = serializer.save(user=self.request.user)

        IngredientHistory.objects.create(
            user=self.request.user,
            ingredient=ingredient,
            ingredient_name=ingredient.name,
            action="created",
            description=f"Added {ingredient.name}"
        )


class IngredientDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = IngredientSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Ingredient.objects.filter(user=self.request.user)

    def perform_update(self, serializer):
        ingredient = serializer.save()

        IngredientHistory.objects.create(
            user=self.request.user,
            ingredient=ingredient,
            ingredient_name=ingredient.name,
            action="updated",
            description=f"Updated {ingredient.name}"
        )

    def perform_destroy(self, instance):
        IngredientHistory.objects.create(
            user=self.request.user,
            ingredient_name=instance.name,
            action="deleted",
            description=f"Deleted {instance.name}"
        )

        instance.delete()


class ExpiringIngredientsView(generics.ListAPIView):
    serializer_class = IngredientSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        today = date.today()
        limit_date = today + timedelta(days=3)

        return Ingredient.objects.filter(
            user=self.request.user,
            expiration_date__gte=today,
            expiration_date__lte=limit_date
        ).order_by("expiration_date")


class IngredientHistoryView(generics.ListAPIView):
    serializer_class = IngredientHistorySerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return IngredientHistory.objects.filter(
            user=self.request.user
        )

