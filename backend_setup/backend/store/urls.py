from django.urls import path

from . import views

urlpatterns = [
    path("health", views.health),
    path("health/", views.health),
    path("auth/login", views.login),
    path("auth/login/", views.login),
    path("products", views.products),
    path("products/", views.products),
    path("products/<int:product_id>", views.product_detail),
    path("products/<int:product_id>/", views.product_detail),
    path("orders", views.orders),
    path("orders/", views.orders),
    path("orders/<str:order_id>/status", views.order_status),
    path("orders/<str:order_id>/status/", views.order_status),
    path("metrics", views.metrics),
    path("metrics/", views.metrics),
]
