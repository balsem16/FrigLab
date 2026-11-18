
from django.contrib import admin
from django.urls import path, include

from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)

from accounts.views import (
    RegisterView,
    ProfileView,
    ChangePasswordView,
    DeleteAccountView
)


urlpatterns = [
    path('admin/', admin.site.urls),

    # ACCOUNTS
    path(
        'api/accounts/register/',
        RegisterView.as_view(),
        name='register'
    ),

    path(
        'api/accounts/login/',
        TokenObtainPairView.as_view(),
        name='token_obtain_pair'
    ),

    path(
        'api/accounts/token/refresh/',
        TokenRefreshView.as_view(),
        name='token_refresh'
    ),

    # PROFILE
    path(
        'api/accounts/profile/',
        ProfileView.as_view(),
        name='profile'
    ),

    # CHANGE PASSWORD
    path(
        'api/accounts/change-password/',
        ChangePasswordView.as_view(),
        name='change-password'
    ),

    # DELETE ACCOUNT
    path(
        'api/accounts/delete-account/',
        DeleteAccountView.as_view(),
        name='delete-account'
    ),

    # INGREDIENTS
    path(
        'api/ingredients/',
        include('ingredients.urls')
    ),

    # RECIPES
    path(
        'api/recipes/',
        include('recipes.urls')
    ),

    # SHOPPING LIST
    path(
        'api/',
        include('shopping.urls')
    ),
]




