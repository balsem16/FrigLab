
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated

from .serializers import ManualIngredientSerializer


class ManualIngredientListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        # À connecter à ton modèle Ingredient
        return Response(
            {"detail": "GET must be implemented with your Ingredient model."},
            status=status.HTTP_501_NOT_IMPLEMENTED
        )

    def post(self, request):
        serializer = ManualIngredientSerializer(data=request.data)

        if serializer.is_valid():
            return Response(
                {
                    "message": "Ingredient received successfully!",
                    "ingredient": serializer.validated_data
                },
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    