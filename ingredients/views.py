
import os
import tempfile
from datetime import date, timedelta

from django.db import transaction

from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.parsers import MultiPartParser, FormParser

from .models import Ingredient, IngredientHistory
from .serializers import (
    IngredientSerializer,
    IngredientHistorySerializer
)
from .ai.detector import detect_ingredients


# ==========================================
# AI INGREDIENT DETECTION
# ==========================================

class IngredientDetectionView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        uploaded_image = request.FILES.get("image")

        if not uploaded_image:
            return Response(
                {"error": "Veuillez envoyer une image."},
                status=status.HTTP_400_BAD_REQUEST
            )

        temp_path = None

        try:
            with tempfile.NamedTemporaryFile(
                suffix=os.path.splitext(uploaded_image.name)[1] or ".jpg",
                delete=False
            ) as temp_file:
                temp_path = temp_file.name

                for chunk in uploaded_image.chunks():
                    temp_file.write(chunk)

            detections = detect_ingredients(temp_path)

            return Response(
                {
                    "message": "Détection terminée avec succès.",
                    "count": len(detections),
                    "detections": detections
                },
                status=status.HTTP_200_OK
            )

        except Exception as error:
            return Response(
                {
                    "error": f"Erreur pendant la détection : {str(error)}"
                },
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

        finally:
            if temp_path and os.path.exists(temp_path):
                os.remove(temp_path)


# ==========================================
# CONFIRM AND SAVE DETECTED INGREDIENTS
# ==========================================

class ConfirmIngredientDetectionsView(APIView):
    permission_classes = [IsAuthenticated]

    @transaction.atomic
    def post(self, request):
        ingredients_data = request.data.get("ingredients")

        if not isinstance(ingredients_data, list) or not ingredients_data:
            return Response(
                {
                    "error": "Veuillez fournir une liste d'ingrédients."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        serializer = IngredientSerializer(
            data=ingredients_data,
            many=True
        )

        serializer.is_valid(raise_exception=True)

        saved_ingredients = serializer.save(user=request.user)

        for ingredient in saved_ingredients:
            IngredientHistory.objects.create(
                user=request.user,
                ingredient=ingredient,
                ingredient_name=ingredient.name,
                action="created",
                description=(
                    f"Added {ingredient.name} after AI detection"
                )
            )

        return Response(
            {
                "message": (
                    "Ingrédients confirmés et enregistrés avec succès."
                ),
                "count": len(saved_ingredients),
                "ingredients": IngredientSerializer(
                    saved_ingredients,
                    many=True
                ).data
            },
            status=status.HTTP_201_CREATED
        )


# ==========================================
# INGREDIENT CRUD
# ==========================================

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


# ==========================================
# EXPIRING INGREDIENTS
# ==========================================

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


# ==========================================
# INGREDIENT HISTORY
# ==========================================

class IngredientHistoryView(generics.ListAPIView):
    serializer_class = IngredientHistorySerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return IngredientHistory.objects.filter(
            user=self.request.user
        )
