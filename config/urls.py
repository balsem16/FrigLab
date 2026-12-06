
from django.contrib import admin
from django.urls import path, include

from rest_framework_simplejwt.views import (
    TokenRefreshView,
)

from accounts.views import (
    RegisterView,
    LoginView,
    ProfileView,
    ChangePasswordView,
    DeleteAccountView,
    AdminDashboardView,
    AdminUsersView,
    AdminUserStatusView,
    AdminDeleteUserView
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
        LoginView.as_view(),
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

     path(
        'api/accounts/admin/dashboard/',
        AdminDashboardView.as_view(),
        name='admin-dashboard'
    ),

    path(
    'api/accounts/admin/users/',
    AdminUsersView.as_view(),
    name='admin-users'
),

    path(
        'api/accounts/admin/users/<int:user_id>/status/',
        AdminUserStatusView.as_view(),
        name='admin-user-status'
    ),

    path(
        'api/accounts/admin/users/<int:user_id>/delete/',
        AdminDeleteUserView.as_view(),
        name='admin-delete-user'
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




